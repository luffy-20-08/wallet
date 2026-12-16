const express = require('express');
const router = express.Router();

const Transaction = require('../models/Transaction');
const { protect } = require('../middleware/authMiddleware');
const { isValidObjectId, cleanString } = require('../middleware/security');
const {
    generateCSV,
    generateExcel,
    generatePDF,
    getExportFileName,
    buildExportQuery
} = require('../utils/exportService');

/**
 * Common Export Handler for CSV, Excel, and PDF
 * Enforces authenticated user data isolation and query filtering
 */
async function handleExport(format, req, res) {
    try {
        const { query, sort } = buildExportQuery(req.user.id, req.query);
        const transactions = await Transaction.find(query).sort(sort);

        if (!transactions || transactions.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'No transactions found for the selected filters.',
                count: 0
            });
        }

        const fileName = getExportFileName(format, req.query);

        if (format === 'csv') {
            const csvData = generateCSV(transactions);
            res.setHeader('Content-Type', 'text/csv; charset=utf-8');
            res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
            res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');
            return res.status(200).send(csvData);
        } else if (format === 'excel' || format === 'xlsx') {
            const xlsxBuffer = await generateExcel(transactions, req.query);
            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
            res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');
            return res.status(200).send(xlsxBuffer);
        } else if (format === 'pdf') {
            const pdfBuffer = await generatePDF(transactions, req.query);
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
            res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');
            return res.status(200).send(pdfBuffer);
        } else {
            return res.status(400).json({
                success: false,
                error: 'Invalid export format. Supported formats: csv, excel, pdf.'
            });
        }
    } catch (err) {
        console.error(`Export ${format} error:`, err);
        return res.status(500).json({
            success: false,
            error: 'Unable to export transactions. Please try again.'
        });
    }
}

router.get('/export/csv', protect, (req, res) => handleExport('csv', req, res));
router.get('/export/excel', protect, (req, res) => handleExport('excel', req, res));
router.get('/export/pdf', protect, (req, res) => handleExport('pdf', req, res));
router.get('/export', protect, (req, res) => {
    const fmt = cleanString(req.query.format || 'csv', 10).toLowerCase();
    return handleExport(fmt, req, res);
});

// @desc    Get all transactions (active)
// @route   GET /api/transactions
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const query = { user: req.user.id, isDeleted: false };

        if (typeof req.query.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date)) {
            const parts = req.query.date.split('-');
            const y = parseInt(parts[0], 10);
            const m = parseInt(parts[1], 10) - 1;
            const d = parseInt(parts[2], 10);
            const start = new Date(y, m, d);
            const end = new Date(y, m, d, 23, 59, 59, 999);
            if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
                query.date = { $gte: start, $lte: end };
            }
        }

        const transactions = await Transaction.find(query);
        return res.status(200).json({
            success: true,
            count: transactions.length,
            data: transactions
        });
    } catch (err) {
        console.error('Error in GET /api/transactions:', err);
        return res.status(500).json({
            success: false,
            error: 'Server Error'
        });
    }
});

// @desc    Get deleted transactions
// @route   GET /api/transactions/bin
// @access  Private
router.get('/bin', protect, async (req, res) => {
    try {
        const transactions = await Transaction.find({ user: req.user.id, isDeleted: true });
        return res.status(200).json({
            success: true,
            count: transactions.length,
            data: transactions
        });
    } catch (err) {
        console.error('Error in GET /api/transactions/bin:', err);
        return res.status(500).json({
            success: false,
            error: 'Server Error'
        });
    }
});

// @desc    Check potential duplicate transaction
// @route   GET /api/transactions/check-duplicate
// @access  Private
router.get('/check-duplicate', protect, async (req, res) => {
    try {
        const referenceId = cleanString(req.query.referenceId, 100);
        const amount = req.query.amount;
        const date = typeof req.query.date === 'string' ? req.query.date : '';
        const text = cleanString(req.query.text, 200);
        let duplicate = null;

        if (referenceId) {
            duplicate = await Transaction.findOne({
                user: req.user.id,
                isDeleted: false,
                referenceId
            });
        }

        if (!duplicate && amount !== undefined && date) {
            const numAmount = Number(amount);
            const targetDate = new Date(date);
            if (Number.isFinite(numAmount) && !isNaN(targetDate.getTime())) {
                const startOfDay = new Date(targetDate);
                startOfDay.setHours(0, 0, 0, 0);
                const endOfDay = new Date(targetDate);
                endOfDay.setHours(23, 59, 59, 999);

                const candidates = await Transaction.find({
                    user: req.user.id,
                    isDeleted: false,
                    amount: { $in: [numAmount, -Math.abs(numAmount), Math.abs(numAmount)] },
                    date: { $gte: startOfDay, $lte: endOfDay }
                });

                if (candidates && candidates.length > 0) {
                    if (text) {
                        const cleanT = text.toLowerCase();
                        duplicate = candidates.find(c => c.text && c.text.toLowerCase().includes(cleanT.substring(0, 10))) || candidates[0];
                    } else {
                        duplicate = candidates[0];
                    }
                }
            }
        }

        return res.status(200).json({
            success: true,
            isDuplicate: !!duplicate,
            transaction: duplicate || null
        });
    } catch (err) {
        console.error('Error in GET /api/transactions/check-duplicate:', err);
        return res.status(500).json({
            success: false,
            error: 'Server Error'
        });
    }
});

// @desc    Add transaction
// @route   POST /api/transactions
// @access  Private
router.post('/', protect, async (req, res) => {
    try {
        const text = cleanString(req.body.text, 200);
        const rawAmount = Number(req.body.amount);
        const type = cleanString(req.body.type, 16).toLowerCase();
        const category = cleanString(req.body.category, 50) || 'General';
        const date = req.body.date;
        const referenceId = cleanString(req.body.referenceId, 100);
        const paymentScreenshot = typeof req.body.paymentScreenshot === 'string' ? req.body.paymentScreenshot : '';
        const attachmentFileName = typeof req.body.attachmentFileName === 'string' ? req.body.attachmentFileName : '';
        const paymentMethod = cleanString(req.body.paymentMethod, 40) || 'UPI';

        if (!text) {
            return res.status(400).json({ success: false, error: 'Please add a description' });
        }

        if (!Number.isFinite(rawAmount) || rawAmount === 0 || Math.abs(rawAmount) > 1e9) {
            return res.status(400).json({ success: false, error: 'Please provide a valid non-zero amount' });
        }

        if (type !== 'income' && type !== 'expense') {
            return res.status(400).json({ success: false, error: 'Transaction type must be income or expense' });
        }

        if (referenceId) {
            const existing = await Transaction.findOne({
                user: req.user.id,
                isDeleted: false,
                referenceId
            });
            if (existing) {
                return res.status(409).json({
                    success: false,
                    isDuplicate: true,
                    error: 'This payment reference is already recorded in your Wallet.'
                });
            }
        }

        const parsedDate = new Date(date);
        if (isNaN(parsedDate.getTime())) {
            return res.status(400).json({
                success: false,
                error: 'Invalid Date'
            });
        }

        let parsedMonth = parsedDate.getMonth();
        if (req.body.month !== undefined && req.body.month !== null) {
            const m = parseInt(req.body.month, 10);
            if (!Number.isInteger(m) || m < 0 || m > 11) {
                return res.status(400).json({ success: false, error: 'Invalid month' });
            }
            parsedMonth = m;
        }

        let parsedYear = parsedDate.getFullYear();
        if (req.body.year !== undefined && req.body.year !== null) {
            const y = parseInt(req.body.year, 10);
            if (!Number.isInteger(y) || y < 1970 || y > 2100) {
                return res.status(400).json({ success: false, error: 'Invalid year' });
            }
            parsedYear = y;
        }

        let safeScreenshot = null;
        let safeAttachmentName = null;
        if (paymentScreenshot) {
            if (!/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(paymentScreenshot) || paymentScreenshot.length > 5 * 1024 * 1024) {
                return res.status(400).json({ success: false, error: 'Invalid payment screenshot format or size' });
            }
            safeScreenshot = paymentScreenshot;

            const forbiddenCharsRegex = /[\/\\:\*\?"<>\|\r\n]/;
            if (attachmentFileName &&
                !forbiddenCharsRegex.test(attachmentFileName) &&
                !attachmentFileName.includes('..') &&
                /^wallet_payment_\d{8}_\d{6}_[a-zA-Z0-9]{4,8}\.[a-zA-Z0-9]+$/i.test(attachmentFileName.trim())) {
                safeAttachmentName = attachmentFileName.trim();
            } else {
                const now = new Date();
                const pad = (n) => String(n).padStart(2, '0');
                const ts = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
                const rand = Math.floor(Math.random() * 0xffff).toString(16).padStart(4, '0');
                safeAttachmentName = `wallet_payment_${ts}_${rand}.png`;
            }
        }

        const transaction = await Transaction.create({
            text,
            amount: rawAmount,
            type,
            category,
            date: parsedDate,
            month: parsedMonth,
            year: parsedYear,
            referenceId: referenceId || null,
            paymentScreenshot: safeScreenshot,
            attachmentFileName: safeAttachmentName,
            paymentMethod,
            user: req.user.id
        });

        return res.status(201).json({
            success: true,
            data: transaction
        });
    } catch (err) {
        console.error('Error in POST /api/transactions:', err);
        if (err.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                error: 'Invalid transaction data'
            });
        }
        return res.status(500).json({
            success: false,
            error: 'Server Error'
        });
    }
});

// @desc    Soft Delete ALL transactions (Move all active to bin)
// @route   DELETE /api/transactions/all
// @access  Private
router.delete('/all', protect, async (req, res) => {
    try {
        const result = await Transaction.updateMany({ user: req.user.id, isDeleted: false }, { isDeleted: true });

        return res.status(200).json({
            success: true,
            data: {
                count: result.modifiedCount
            }
        });
    } catch (err) {
        console.error('Error in DELETE /api/transactions/all:', err);
        return res.status(500).json({
            success: false,
            error: 'Server Error'
        });
    }
});

// @desc    Soft Delete transaction (Move to bin)
// @route   DELETE /api/transactions/:id
// @access  Private
router.delete('/:id', protect, async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({ success: false, error: 'Invalid transaction ID' });
        }

        const transaction = await Transaction.findOne({ _id: req.params.id, user: req.user.id });

        if (!transaction) {
            return res.status(404).json({
                success: false,
                error: 'No transaction found'
            });
        }

        transaction.isDeleted = true;
        await transaction.save();

        return res.status(200).json({
            success: true,
            data: {}
        });
    } catch (err) {
        console.error('Error in DELETE /api/transactions/:id:', err);
        return res.status(500).json({
            success: false,
            error: 'Server Error'
        });
    }
});

// @desc    Restore transaction
// @route   PUT /api/transactions/restore/:id
// @access  Private
router.put('/restore/:id', protect, async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({ success: false, error: 'Invalid transaction ID' });
        }

        const transaction = await Transaction.findOne({ _id: req.params.id, user: req.user.id });

        if (!transaction) {
            return res.status(404).json({
                success: false,
                error: 'No transaction found'
            });
        }

        transaction.isDeleted = false;
        await transaction.save();

        return res.status(200).json({
            success: true,
            data: transaction
        });
    } catch (err) {
        console.error('Error in PUT /api/transactions/restore/:id:', err);
        return res.status(500).json({
            success: false,
            error: 'Server Error'
        });
    }
});

// @desc    Hard Delete (Permanent)
// @route   DELETE /api/transactions/permanent/:id
// @access  Private
router.delete('/permanent/:id', protect, async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({ success: false, error: 'Invalid transaction ID' });
        }

        const transaction = await Transaction.findOne({ _id: req.params.id, user: req.user.id });

        if (!transaction) {
            return res.status(404).json({
                success: false,
                error: 'No transaction found'
            });
        }

        await transaction.deleteOne();

        return res.status(200).json({
            success: true,
            data: {}
        });
    } catch (err) {
        console.error('Error in DELETE /api/transactions/permanent/:id:', err);
        return res.status(500).json({
            success: false,
            error: 'Server Error'
        });
    }
});

// @desc    Download/view transaction screenshot attachment with neutral filename
// @route   GET /api/transactions/:id/attachment
// @access  Private
router.get('/:id/attachment', protect, async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({ success: false, error: 'Invalid transaction ID' });
        }

        const transaction = await Transaction.findOne({
            _id: req.params.id,
            user: req.user.id,
            isDeleted: false
        });

        if (!transaction || !transaction.paymentScreenshot) {
            return res.status(404).json({
                success: false,
                error: 'Attachment not found'
            });
        }

        const base64Data = transaction.paymentScreenshot;
        const matches = base64Data.match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/i);
        if (!matches) {
            return res.status(400).json({ success: false, error: 'Invalid attachment data' });
        }

        const mimeSub = matches[1].toLowerCase();
        const ext = mimeSub === 'jpeg' ? 'jpg' : mimeSub;
        const imgBuffer = Buffer.from(matches[2], 'base64');
        const downloadName = transaction.attachmentFileName || `wallet_payment_attachment.${ext}`;

        res.setHeader('Content-Type', `image/${mimeSub}`);
        res.setHeader('Content-Disposition', `attachment; filename="${downloadName}"`);
        res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');
        return res.status(200).send(imgBuffer);
    } catch (err) {
        console.error('Error in GET /api/transactions/:id/attachment:', err);
        return res.status(500).json({
            success: false,
            error: 'Server Error'
        });
    }
});

module.exports = router;

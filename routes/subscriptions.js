const express = require('express');
const router = express.Router();
const Subscription = require('../models/Subscription');
const Transaction = require('../models/Transaction');
const { protect } = require('../middleware/authMiddleware');
const { isValidObjectId, cleanString } = require('../middleware/security');

// Helper to compute next billing date given billingDay and current nextBillingDate
function calculateNextBillingDate(currentDate, billingDay) {
    const next = new Date(currentDate);
    next.setMonth(next.getMonth() + 1);
    const maxDays = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate();
    next.setDate(Math.min(billingDay, maxDays));
    return next;
}

// Process any active subscriptions that are due for automatic deduction
async function processDueSubscriptions(userId) {
    const now = new Date();
    const dueSubs = await Subscription.find({
        user: userId,
        status: 'active',
        autoDeduct: true,
        nextBillingDate: { $lte: now }
    });

    const generatedTransactions = [];
    const notifications = [];

    for (const sub of dueSubs) {
        while (sub.nextBillingDate <= now && sub.monthsPaid < sub.durationMonths) {
            const deductionDate = new Date(sub.nextBillingDate);

            const transaction = await Transaction.create({
                user: userId,
                text: `[Subscription] ${sub.name} (${sub.plan || 'Plan'})`,
                amount: -Math.abs(sub.amount),
                type: 'expense',
                category: sub.category || 'Entertainment',
                date: deductionDate,
                month: deductionDate.getMonth(),
                year: deductionDate.getFullYear()
            });

            generatedTransactions.push(transaction);
            sub.monthsPaid += 1;
            sub.lastDeductedDate = now;

            notifications.push({
                id: transaction._id,
                type: 'deduction',
                title: 'Subscription Auto-Deducted',
                subName: sub.name,
                plan: sub.plan,
                amount: sub.amount,
                monthsPaid: sub.monthsPaid,
                durationMonths: sub.durationMonths,
                icon: sub.icon || 'fa-solid fa-credit-card',
                color: sub.color || '#71717A',
                message: `₹${sub.amount} was auto-deducted for ${sub.name} (${sub.plan || 'Plan'}). Month ${sub.monthsPaid} of ${sub.durationMonths} paid.`,
                timestamp: deductionDate
            });

            if (sub.monthsPaid >= sub.durationMonths) {
                sub.status = 'completed';
                break;
            } else {
                sub.nextBillingDate = calculateNextBillingDate(sub.nextBillingDate, sub.billingDay);
            }
        }
        await sub.save();
    }

    return { generatedTransactions, notifications };
}

// @desc    Get all subscriptions for user (and auto-process due subscriptions)
// @route   GET /api/subscriptions
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const { generatedTransactions, notifications } = await processDueSubscriptions(req.user._id);

        const subscriptions = await Subscription.find({ user: req.user._id })
            .sort({ status: 1, nextBillingDate: 1 });

        const activeSubs = subscriptions.filter(s => s.status === 'active');
        const monthlyTotal = activeSubs.reduce((sum, s) => sum + s.amount, 0);

        let nextRenewal = null;
        if (activeSubs.length > 0) {
            const sortedByDate = [...activeSubs].sort((a, b) => new Date(a.nextBillingDate) - new Date(b.nextBillingDate));
            nextRenewal = sortedByDate[0];
        }

        return res.status(200).json({
            success: true,
            count: subscriptions.length,
            activeCount: activeSubs.length,
            monthlyTotal,
            nextRenewal,
            autoDeductedCount: generatedTransactions.length,
            notifications,
            data: subscriptions
        });
    } catch (err) {
        console.error('Error fetching subscriptions:', err);
        return res.status(500).json({ success: false, error: 'Server Error' });
    }
});

// @desc    Create a new subscription
// @route   POST /api/subscriptions
// @access  Private
router.post('/', protect, async (req, res) => {
    try {
        const name = cleanString(req.body.name, 80);
        const appId = cleanString(req.body.appId, 40) || 'custom';
        const rawIcon = cleanString(req.body.icon, 60);
        const icon = /^[a-zA-Z0-9\s-]+$/.test(rawIcon) ? rawIcon : 'fa-solid fa-credit-card';
        const rawColor = cleanString(req.body.color, 20);
        const color = /^#[0-9a-fA-F]{3,8}$/.test(rawColor) ? rawColor : '#71717A';
        const plan = cleanString(req.body.plan, 60) || 'Standard';
        const category = cleanString(req.body.category, 50) || 'Entertainment';
        const rawAmount = Number(req.body.amount);

        if (!name || !Number.isFinite(rawAmount) || rawAmount <= 0 || rawAmount > 1e8) {
            return res.status(400).json({ success: false, error: 'Please provide a valid app name and positive amount' });
        }

        const parsedAmount = Math.abs(rawAmount);
        const parsedDuration = Math.min(120, Math.max(1, parseInt(req.body.durationMonths, 10) || 1));
        const parsedDay = Math.min(31, Math.max(1, parseInt(req.body.billingDay, 10) || new Date().getDate()));
        const autoDeduct = req.body.autoDeduct !== false;
        const deductImmediately = req.body.deductImmediately !== false;

        const now = new Date();
        let monthsPaid = 0;
        let lastDeductedDate = null;
        let nextBillingDate;
        let firstTransaction = null;
        let status = 'active';

        if (deductImmediately) {
            firstTransaction = await Transaction.create({
                user: req.user._id,
                text: `[Subscription] ${name} (${plan})`,
                amount: -parsedAmount,
                type: 'expense',
                category,
                date: now,
                month: now.getMonth(),
                year: now.getFullYear()
            });

            monthsPaid = 1;
            lastDeductedDate = now;

            if (parsedDuration === 1) {
                status = 'completed';
                nextBillingDate = now;
            } else {
                nextBillingDate = calculateNextBillingDate(now, parsedDay);
            }
        } else {
            const targetDate = new Date(now.getFullYear(), now.getMonth(), parsedDay);
            if (targetDate <= now) {
                targetDate.setMonth(targetDate.getMonth() + 1);
            }
            nextBillingDate = targetDate;
        }

        const subscription = await Subscription.create({
            user: req.user._id,
            name,
            appId,
            icon,
            color,
            plan,
            amount: parsedAmount,
            category,
            durationMonths: parsedDuration,
            monthsPaid,
            billingDay: parsedDay,
            startDate: now,
            nextBillingDate,
            lastDeductedDate,
            autoDeduct,
            status
        });

        let notification = null;
        if (firstTransaction) {
            notification = {
                id: firstTransaction._id,
                type: 'deduction',
                title: 'Subscription Payment Deducted',
                subName: name,
                plan,
                amount: parsedAmount,
                monthsPaid: 1,
                durationMonths: parsedDuration,
                icon,
                color,
                message: `₹${parsedAmount} deducted for ${name} (${plan}). Month 1 of ${parsedDuration} paid.`,
                timestamp: now
            };
        }

        return res.status(201).json({
            success: true,
            data: subscription,
            firstTransaction,
            notification
        });
    } catch (err) {
        console.error('Error creating subscription:', err);
        return res.status(500).json({ success: false, error: 'Server Error' });
    }
});

// @desc    Update subscription status (pause, resume, cancel)
// @route   PUT /api/subscriptions/:id/status
// @access  Private
router.put('/:id/status', protect, async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({ success: false, error: 'Invalid subscription ID' });
        }

        const status = cleanString(req.body.status, 20).toLowerCase();
        if (!['active', 'paused', 'cancelled', 'completed'].includes(status)) {
            return res.status(400).json({ success: false, error: 'Invalid status' });
        }

        const subscription = await Subscription.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!subscription) {
            return res.status(404).json({ success: false, error: 'Subscription not found' });
        }

        subscription.status = status;
        await subscription.save();

        return res.status(200).json({
            success: true,
            data: subscription
        });
    } catch (err) {
        console.error('Error updating subscription status:', err);
        return res.status(500).json({ success: false, error: 'Server Error' });
    }
});

// @desc    Delete a subscription
// @route   DELETE /api/subscriptions/:id
// @access  Private
router.delete('/:id', protect, async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({ success: false, error: 'Invalid subscription ID' });
        }

        const subscription = await Subscription.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!subscription) {
            return res.status(404).json({ success: false, error: 'Subscription not found' });
        }

        await subscription.deleteOne();

        return res.status(200).json({
            success: true,
            message: 'Subscription removed successfully'
        });
    } catch (err) {
        console.error('Error deleting subscription:', err);
        return res.status(500).json({ success: false, error: 'Server Error' });
    }
});

// @desc    Trigger auto-deduction check for due subscriptions
// @route   POST /api/subscriptions/process-due
// @access  Private
router.post('/process-due', protect, async (req, res) => {
    try {
        const { generatedTransactions, notifications } = await processDueSubscriptions(req.user._id);
        return res.status(200).json({
            success: true,
            deductionsProcessed: generatedTransactions.length,
            transactions: generatedTransactions,
            notifications
        });
    } catch (err) {
        console.error('Error processing due subscriptions:', err);
        return res.status(500).json({ success: false, error: 'Server Error' });
    }
});

module.exports = router;

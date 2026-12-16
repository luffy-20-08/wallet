package com.wallet.tracker;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.ColorMatrix;
import android.graphics.ColorMatrixColorFilter;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.media.ExifInterface;
import android.net.Uri;
import android.util.Base64;
import android.util.Log;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.regex.Pattern;

/**
 * ImagePreprocessor handles high-fidelity image decoding, EXIF rotation correction,
 * and multi-pass OCR image variants (original normalized, high-contrast grayscale,
 * and central payment region crop).
 * Includes robust SecurityException handling, OOM downsampling protection, and neutral filename generation.
 */
public class ImagePreprocessor {
    private static final String TAG = "WalletImgPreproc";
    public static final int DEFAULT_MAX_DIMENSION = 2560; // Keep sharp resolution for OCR

    /**
     * Decodes an image from URI at maximum available resolution and corrects orientation.
     * Implements inSampleSize downsampling and catch-all OOM / SecurityException handling.
     */
    public static Bitmap decodeAndNormalizeBitmap(Context context, Uri uri, int maxDimension) {
        if (context == null || uri == null) return null;

        InputStream isForBounds = null;
        InputStream isForExif = null;
        InputStream isForDecode = null;

        try {
            // 1. Read EXIF Orientation (wrap in SecurityException / Throwable catch)
            int rotationAngle = 0;
            try {
                isForExif = context.getContentResolver().openInputStream(uri);
                if (isForExif != null) {
                    ExifInterface exif = new ExifInterface(isForExif);
                    int orientation = exif.getAttributeInt(ExifInterface.TAG_ORIENTATION, ExifInterface.ORIENTATION_NORMAL);
                    if (orientation == ExifInterface.ORIENTATION_ROTATE_90) {
                        rotationAngle = 90;
                    } else if (orientation == ExifInterface.ORIENTATION_ROTATE_180) {
                        rotationAngle = 180;
                    } else if (orientation == ExifInterface.ORIENTATION_ROTATE_270) {
                        rotationAngle = 270;
                    }
                }
            } catch (SecurityException se) {
                Log.w(TAG, "SecurityException reading EXIF: No permission to read URI: " + uri, se);
            } catch (Throwable t) {
                Log.w(TAG, "Could not determine EXIF orientation, proceeding with normal orientation", t);
            } finally {
                if (isForExif != null) {
                    try { isForExif.close(); } catch (Throwable ignored) {}
                }
            }

            // 2. Read dimensions safely using inJustDecodeBounds without allocating full pixel memory
            BitmapFactory.Options boundsOptions = new BitmapFactory.Options();
            boundsOptions.inJustDecodeBounds = true;
            try {
                isForBounds = context.getContentResolver().openInputStream(uri);
                if (isForBounds == null) {
                    Log.e(TAG, "ContentResolver returned null InputStream for bounds URI: " + uri);
                    return null;
                }
                BitmapFactory.decodeStream(isForBounds, null, boundsOptions);
            } catch (SecurityException se) {
                Log.e(TAG, "SecurityException reading bounds: No permission to read URI: " + uri, se);
                return null;
            } finally {
                if (isForBounds != null) {
                    try { isForBounds.close(); } catch (Throwable ignored) {}
                }
            }

            int rawWidth = boundsOptions.outWidth;
            int rawHeight = boundsOptions.outHeight;

            if (rawWidth <= 0 || rawHeight <= 0) {
                Log.e(TAG, "Invalid bitmap dimensions returned: " + rawWidth + "x" + rawHeight);
                return null;
            }

            // 3. Compute inSampleSize to avoid OOM by downsampling before decoding to full memory
            int inSampleSize = 1;
            int longestDim = Math.max(rawWidth, rawHeight);
            while ((longestDim / inSampleSize) > maxDimension) {
                inSampleSize *= 2;
            }

            BitmapFactory.Options decodeOptions = new BitmapFactory.Options();
            decodeOptions.inSampleSize = inSampleSize;
            decodeOptions.inPreferredConfig = Bitmap.Config.ARGB_8888;

            Bitmap decodedBitmap = null;
            try {
                isForDecode = context.getContentResolver().openInputStream(uri);
                if (isForDecode == null) {
                    Log.e(TAG, "ContentResolver returned null InputStream for decode URI: " + uri);
                    return null;
                }
                decodedBitmap = BitmapFactory.decodeStream(isForDecode, null, decodeOptions);
            } catch (SecurityException se) {
                Log.e(TAG, "SecurityException decoding bitmap: No permission to read URI: " + uri, se);
                return null;
            } catch (OutOfMemoryError oom) {
                Log.w(TAG, "OutOfMemoryError with inSampleSize=" + inSampleSize + ", retrying with higher downsampling", oom);
                try {
                    if (isForDecode != null) {
                        try { isForDecode.close(); } catch (Throwable ignored) {}
                    }
                    decodeOptions.inSampleSize = inSampleSize * 2;
                    decodeOptions.inPreferredConfig = Bitmap.Config.RGB_565;
                    isForDecode = context.getContentResolver().openInputStream(uri);
                    if (isForDecode != null) {
                        decodedBitmap = BitmapFactory.decodeStream(isForDecode, null, decodeOptions);
                    }
                } catch (Throwable retryErr) {
                    Log.e(TAG, "Fallback decode also failed with OOM/error", retryErr);
                    return null;
                }
            } finally {
                if (isForDecode != null) {
                    try { isForDecode.close(); } catch (Throwable ignored) {}
                }
            }

            if (decodedBitmap == null) {
                Log.e(TAG, "BitmapFactory.decodeStream failed to decode bitmap");
                return null;
            }

            // 4. Apply rotation if needed
            if (rotationAngle != 0) {
                try {
                    Matrix matrix = new Matrix();
                    matrix.postRotate(rotationAngle);
                    Bitmap rotated = Bitmap.createBitmap(
                            decodedBitmap, 0, 0,
                            decodedBitmap.getWidth(), decodedBitmap.getHeight(),
                            matrix, true
                    );
                    if (rotated != decodedBitmap) {
                        decodedBitmap.recycle();
                        decodedBitmap = rotated;
                    }
                } catch (OutOfMemoryError oom) {
                    Log.w(TAG, "OutOfMemoryError rotating bitmap, returning unrotated bitmap", oom);
                } catch (Throwable t) {
                    Log.w(TAG, "Error rotating bitmap, returning unrotated bitmap", t);
                }
            }

            Log.i(TAG, "Decoded normalized bitmap: " + decodedBitmap.getWidth() + "x" + decodedBitmap.getHeight() + ", inSampleSize=" + inSampleSize + ", rotation=" + rotationAngle);
            return decodedBitmap;

        } catch (SecurityException se) {
            Log.e(TAG, "SecurityException during decodeAndNormalizeBitmap for URI: " + uri, se);
            return null;
        } catch (OutOfMemoryError oom) {
            Log.e(TAG, "OutOfMemoryError in decodeAndNormalizeBitmap from URI: " + uri, oom);
            return null;
        } catch (Throwable t) {
            Log.e(TAG, "Failed to decode and normalize bitmap from URI: " + uri, t);
            return null;
        } finally {
            try { if (isForBounds != null) isForBounds.close(); } catch (Throwable ignored) {}
            try { if (isForDecode != null) isForDecode.close(); } catch (Throwable ignored) {}
        }
    }

    /**
     * PASS 2 Preprocessing: Converts to high-contrast grayscale.
     * Enhances faint numbers, removes color gradient distractions,
     * and boosts OCR edge definition for dark-mode and light-mode receipts.
     */
    public static Bitmap createHighContrastGrayscaleBitmap(Bitmap src) {
        if (src == null || src.isRecycled()) return null;

        try {
            int width = src.getWidth();
            int height = src.getHeight();

            Bitmap output = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888);
            Canvas canvas = new Canvas(output);
            Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);

            // Grayscale saturation 0
            ColorMatrix colorMatrix = new ColorMatrix();
            colorMatrix.setSaturation(0);

            // Contrast enhancement factor: 1.4x
            float contrast = 1.4f;
            float translate = (-0.5f * contrast + 0.5f) * 255f;
            ColorMatrix contrastMatrix = new ColorMatrix(new float[] {
                contrast, 0, 0, 0, translate,
                0, contrast, 0, 0, translate,
                0, 0, contrast, 0, translate,
                0, 0, 0, 1, 0
            });

            colorMatrix.postConcat(contrastMatrix);
            paint.setColorFilter(new ColorMatrixColorFilter(colorMatrix));
            canvas.drawBitmap(src, 0, 0, paint);

            return output;
        } catch (OutOfMemoryError oom) {
            Log.e(TAG, "OutOfMemoryError creating high-contrast grayscale bitmap", oom);
            return null;
        } catch (Throwable t) {
            Log.e(TAG, "Failed to create high-contrast grayscale bitmap", t);
            return null;
        }
    }

    /**
     * PASS 3 Preprocessing: Crops the central payment details region
     * Removes top notification bar (clock, battery, icons) and bottom navigation bar.
     */
    public static Bitmap createPaymentAreaCroppedBitmap(Bitmap src) {
        if (src == null || src.isRecycled()) return null;

        try {
            int width = src.getWidth();
            int height = src.getHeight();

            // Only crop if portrait screenshot
            if (height > width * 1.25) {
                int topCrop = (int) (height * 0.08); // Skip status bar
                int bottomCrop = (int) (height * 0.88); // Skip bottom navigation bar
                int croppedHeight = bottomCrop - topCrop;

                if (croppedHeight > 200 && topCrop < height) {
                    return Bitmap.createBitmap(src, 0, topCrop, width, croppedHeight);
                }
            }
            return null;
        } catch (OutOfMemoryError oom) {
            Log.e(TAG, "OutOfMemoryError creating cropped payment region bitmap", oom);
            return null;
        } catch (Throwable t) {
            Log.e(TAG, "Failed to create cropped payment region bitmap", t);
            return null;
        }
    }

    /**
     * Converts a bitmap to a base64 JPEG data URL for display and receipt storage.
     */
    public static String bitmapToBase64Jpeg(Bitmap bitmap, int quality) {
        if (bitmap == null || bitmap.isRecycled()) return "";
        try {
            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
            bitmap.compress(Bitmap.CompressFormat.JPEG, Math.max(50, Math.min(quality, 95)), outputStream);
            byte[] bytes = outputStream.toByteArray();
            return "data:image/jpeg;base64," + Base64.encodeToString(bytes, Base64.NO_WRAP);
        } catch (OutOfMemoryError oom) {
            Log.e(TAG, "OutOfMemoryError compressing bitmap to base64 JPEG", oom);
            return "";
        } catch (Throwable t) {
            Log.e(TAG, "Failed to compress bitmap to base64 JPEG", t);
            return "";
        }
    }

    /**
     * Generates a neutral Wallet-controlled filename for payment screenshot attachments.
     * Format: wallet_payment_YYYYMMDD_HHmmss.png
     * CRITICAL PRIVACY: NEVER contains merchant name, person's name, amount, UTR, phone,
     * account number or any text recognized by OCR.
     */
    public static String generateNeutralAttachmentFileName(String extension) {
        String ext = (extension != null && extension.equalsIgnoreCase("jpg")) ? "jpg" : "png";
        SimpleDateFormat sdf = new SimpleDateFormat("yyyyMMdd_HHmmss", Locale.US);
        String timestamp = sdf.format(new Date());
        String randomHex = java.util.UUID.randomUUID().toString().replace("-", "").substring(0, 4);
        String fileName = "wallet_payment_" + timestamp + "_" + randomHex + "." + ext;

        if (!isSafeStorageFileName(fileName)) {
            fileName = "wallet_payment_" + System.currentTimeMillis() + "_" + randomHex + ".png";
        }
        return fileName;
    }

    /**
     * Validates that the filename contains no dangerous characters for Android storage.
     * Must contain NO: / \ : * ? " < > | \r \n
     * Matches standard format: wallet_payment_YYYYMMDD_HHmmss.ext (with optional short suffix)
     */
    public static boolean isSafeStorageFileName(String fileName) {
        if (fileName == null || fileName.trim().isEmpty()) return false;
        String forbidden = "[/\\\\:*?\"<>|\\r\\n]";
        if (Pattern.compile(forbidden).matcher(fileName).find()) {
            return false;
        }
        return fileName.matches("^wallet_payment_\\d{8}_\\d{6}(?:_[a-zA-Z0-9]{1,8})?\\.[a-zA-Z0-9]+$");
    }

    /**
     * Saves a copy of the screenshot bitmap to private app storage with a neutral Wallet filename.
     * The user's original image in Gallery is NEVER modified or renamed.
     */
    public static File savePrivateAttachmentCopy(Context context, Bitmap bitmap, String neutralFileName) {
        if (context == null || bitmap == null || neutralFileName == null) return null;
        try {
            File attachmentsDir = new File(context.getFilesDir(), "attachments");
            if (!attachmentsDir.exists()) {
                attachmentsDir.mkdirs();
            }
            File destFile = new File(attachmentsDir, neutralFileName);
            FileOutputStream fos = new FileOutputStream(destFile);
            Bitmap.CompressFormat format = neutralFileName.toLowerCase().endsWith(".jpg")
                    ? Bitmap.CompressFormat.JPEG : Bitmap.CompressFormat.PNG;
            bitmap.compress(format, 90, fos);
            fos.flush();
            fos.close();
            Log.i(TAG, "Saved private attachment copy under neutral name: " + destFile.getName() + " (" + destFile.length() + " bytes)");
            return destFile;
        } catch (Throwable t) {
            Log.e(TAG, "Failed to save private attachment copy", t);
            return null;
        }
    }
}

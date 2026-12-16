package com.wallet.tracker;

import android.content.ClipData;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.util.Log;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebView;

import androidx.core.content.FileProvider;

import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;

import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.util.List;

public class MainActivity extends BridgeActivity {
    private static final String TAG = "WalletShare";
    private String pendingSharePayload = null;
    private OcrPipeline ocrPipeline;
    private boolean isWebViewLoaded = false;
    private int lastProcessedIntentHash = 0;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        try {
            super.onCreate(savedInstanceState);
        } catch (Throwable t) {
            Log.e(TAG, "Error in super.onCreate", t);
        }

        try {
            ocrPipeline = new OcrPipeline(this);

            if (getBridge() != null) {
                // Register WebViewListener to eliminate Bridge Initialization Race
                getBridge().addWebViewListener(new WebViewListener() {
                    @Override
                    public void onPageLoaded(WebView webView) {
                        isWebViewLoaded = true;
                        Log.i(TAG, "Capacitor WebView onPageLoaded event received. Delivering queued share payload if any.");
                        deliverPendingSharePayload();
                    }
                });

                boolean isDebuggable = (getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0;
                if (!isDebuggable) {
                    WebView.setWebContentsDebuggingEnabled(false);
                }

                WebView webView = getBridge().getWebView();
                if (webView != null) {
                    webView.clearCache(true);
                    webView.addJavascriptInterface(new AndroidNativeExportInterface(), "AndroidNativeExport");
                }
            }

            Intent intent = getIntent();
            if (intent != null) {
                handleIncomingIntent(intent);
            }
        } catch (Throwable t) {
            Log.e(TAG, "Top-level exception in MainActivity.onCreate", t);
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        try {
            super.onNewIntent(intent);
            setIntent(intent);
            if (intent != null) {
                handleIncomingIntent(intent);
            }
        } catch (Throwable t) {
            Log.e(TAG, "Top-level exception in MainActivity.onNewIntent", t);
        }
    }

    @Override
    public void onDestroy() {
        try {
            super.onDestroy();
            if (ocrPipeline != null) {
                ocrPipeline.shutdown();
            }
        } catch (Throwable t) {
            Log.e(TAG, "Error in MainActivity.onDestroy", t);
        }
    }

    /**
     * Inspect intent and extract shared text or shared payment screenshot.
     * Prevents duplicate intent processing and wraps in top-level exception handling.
     */
    private synchronized void handleIncomingIntent(Intent intent) {
        try {
            if (intent == null) return;
            String action = intent.getAction();
            String type = intent.getType();

            if (!Intent.ACTION_SEND.equals(action)) {
                return;
            }

            int intentHash = generateIntentHash(intent);
            if (intentHash != 0 && intentHash == lastProcessedIntentHash) {
                Log.d(TAG, "Skipping duplicate share intent processing (hash: " + intentHash + ")");
                return;
            }
            lastProcessedIntentHash = intentHash;

            Log.d(TAG, "Incoming Share Intent: action=" + action + ", type=" + type);

            // Safe ContentResolver & URI Permissions handling
            Uri imageUri = null;
            try {
                imageUri = intent.getParcelableExtra(Intent.EXTRA_STREAM);
            } catch (Throwable t) {
                Log.w(TAG, "Exception accessing EXTRA_STREAM parcelable from intent", t);
            }

            if (imageUri == null) {
                try {
                    ClipData clipData = intent.getClipData();
                    if (clipData != null && clipData.getItemCount() > 0) {
                        imageUri = clipData.getItemAt(0).getUri();
                    }
                } catch (Throwable t) {
                    Log.w(TAG, "Exception accessing ClipData from intent", t);
                }
            }

            if (imageUri != null) {
                try {
                    grantUriPermission(getPackageName(), imageUri, Intent.FLAG_GRANT_READ_URI_PERMISSION);
                } catch (Throwable t) {
                    Log.w(TAG, "Notice: Could not self-grant read URI permission for " + imageUri, t);
                }
                handleSharedImage(intent, imageUri);
            } else if (type != null && type.startsWith("text/")) {
                handleSharedText(intent);
            } else {
                String sharedText = null;
                try {
                    sharedText = intent.getStringExtra(Intent.EXTRA_TEXT);
                } catch (Throwable t) {
                    Log.w(TAG, "Exception reading EXTRA_TEXT from intent", t);
                }
                if (sharedText != null && !sharedText.trim().isEmpty()) {
                    handleSharedText(intent);
                }
            }
        } catch (Throwable t) {
            Log.e(TAG, "Top-level exception in handleIncomingIntent", t);
        }
    }

    private int generateIntentHash(Intent intent) {
        if (intent == null) return 0;
        int result = (intent.getAction() != null ? intent.getAction().hashCode() : 0);
        result = 31 * result + (intent.getType() != null ? intent.getType().hashCode() : 0);
        try {
            Uri stream = intent.getParcelableExtra(Intent.EXTRA_STREAM);
            if (stream != null) result = 31 * result + stream.hashCode();
            String text = intent.getStringExtra(Intent.EXTRA_TEXT);
            if (text != null) result = 31 * result + text.hashCode();
        } catch (Throwable ignored) {}
        return result;
    }

    /**
     * Handle incoming shared text (e.g. PhonePe transaction completion share)
     */
    private void handleSharedText(Intent intent) {
        try {
            String sharedText = null;
            String sharedSubject = null;
            try {
                sharedText = intent.getStringExtra(Intent.EXTRA_TEXT);
                sharedSubject = intent.getStringExtra(Intent.EXTRA_SUBJECT);
            } catch (Throwable t) {
                Log.w(TAG, "Error getting extras from text intent", t);
            }

            if (sharedText == null || sharedText.trim().isEmpty()) {
                try {
                    CharSequence textChars = intent.getCharSequenceExtra(Intent.EXTRA_TEXT);
                    if (textChars != null) sharedText = textChars.toString();
                } catch (Throwable ignored) {}
            }

            if (sharedText == null || sharedText.trim().isEmpty()) {
                try {
                    ClipData clipData = intent.getClipData();
                    if (clipData != null && clipData.getItemCount() > 0) {
                        CharSequence textChars = clipData.getItemAt(0).getText();
                        if (textChars != null) sharedText = textChars.toString();
                    }
                } catch (Throwable ignored) {}
            }

            if (sharedText == null) sharedText = "";

            Log.i(TAG, "=== RAW SHARED TEXT RECEIVED ===\n" + sharedText + "\n=== END RAW SHARED TEXT ===");

            JSONObject payload = new JSONObject();
            payload.put("type", "text");
            payload.put("text", sharedText);
            payload.put("subject", sharedSubject != null ? sharedSubject : "");
            payload.put("source", "android_share_intent");
            payload.put("timestamp", System.currentTimeMillis());

            sendSharePayloadToWeb(payload.toString());
        } catch (Throwable t) {
            Log.e(TAG, "Top-level error handling shared text", t);
        }
    }

    /**
     * Handle incoming payment screenshot/image using robust multi-pass ML Kit OCR pipeline
     */
    private void handleSharedImage(Intent intent, Uri imageUri) {
        try {
            String accompanyingText = null;
            try {
                accompanyingText = intent.getStringExtra(Intent.EXTRA_TEXT);
                if (accompanyingText == null || accompanyingText.trim().isEmpty()) {
                    CharSequence textChars = intent.getCharSequenceExtra(Intent.EXTRA_TEXT);
                    if (textChars != null) accompanyingText = textChars.toString();
                }
            } catch (Throwable t) {
                Log.w(TAG, "Error extracting accompanying text from intent", t);
            }

            final String finalAccompanyingText = accompanyingText != null ? accompanyingText.trim() : "";
            Log.i(TAG, "Processing shared image URI: " + imageUri + ", Accompanying Text: " + finalAccompanyingText);

            ocrPipeline.processScreenshot(imageUri, finalAccompanyingText, new OcrPipeline.OcrCallback() {
                @Override
                public void onCompleted(JSONObject richPayload) {
                    try {
                        sendSharePayloadToWeb(richPayload.toString());
                    } catch (Throwable t) {
                        Log.e(TAG, "Error sending OCR payload to web", t);
                    }
                }

                @Override
                public void onError(Exception error) {
                    Log.e(TAG, "OCR Pipeline error, falling back to minimal payload", error);
                    try {
                        JSONObject fallback = new JSONObject();
                        fallback.put("type", "image");
                        fallback.put("text", finalAccompanyingText);
                        fallback.put("source", "android_share_fallback");
                        fallback.put("timestamp", System.currentTimeMillis());
                        fallback.put("error", error != null ? error.getMessage() : "Unknown OCR error");
                        sendSharePayloadToWeb(fallback.toString());
                    } catch (Throwable ignored) {}
                }
            });
        } catch (Throwable t) {
            Log.e(TAG, "Top-level error handling shared image", t);
        }
    }

    /**
     * Deliver JSON payload to Wallet JavaScript application via evaluateJavascript.
     * Queues payload if the WebView is not yet ready, avoiding initialization race.
     */
    private void sendSharePayloadToWeb(final String jsonPayload) {
        if (jsonPayload == null) return;
        try {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        WebView webView = getBridge() != null ? getBridge().getWebView() : null;
                        if (!isWebViewLoaded || webView == null) {
                            Log.i(TAG, "WebView not yet loaded or bridge unready; queuing pending share payload.");
                            pendingSharePayload = jsonPayload;
                            return;
                        }

                        // Deliver directly to window.handleWalletShareIntent or queue in window.__pendingShareIntent
                        String script = "if (window.handleWalletShareIntent && document.getElementById('import-amount')) { " +
                                "    window.handleWalletShareIntent(" + jsonPayload + "); " +
                                "} else { " +
                                "    window.__pendingShareIntent = " + jsonPayload + "; " +
                                "}";
                        webView.evaluateJavascript(script, new ValueCallback<String>() {
                            @Override
                            public void onReceiveValue(String value) {
                                Log.d(TAG, "Share payload delivered to WebView: " + value);
                                pendingSharePayload = null;
                            }
                        });
                    } catch (Throwable t) {
                        Log.e(TAG, "Error evaluating JS in sendSharePayloadToWeb; queuing payload", t);
                        pendingSharePayload = jsonPayload;
                    }
                }
            });
        } catch (Throwable t) {
            Log.e(TAG, "Top-level error in sendSharePayloadToWeb", t);
            pendingSharePayload = jsonPayload;
        }
    }

    private void deliverPendingSharePayload() {
        try {
            if (pendingSharePayload != null) {
                final String payloadToDeliver = pendingSharePayload;
                sendSharePayloadToWeb(payloadToDeliver);
            }
        } catch (Throwable t) {
            Log.e(TAG, "Error in deliverPendingSharePayload", t);
        }
    }

    @Override
    public void onResume() {
        try {
            super.onResume();
            WebView webView = getBridge() != null ? getBridge().getWebView() : null;
            if (webView != null) {
                webView.addJavascriptInterface(new AndroidNativeExportInterface(), "AndroidNativeExport");
            }

            if (isWebViewLoaded && pendingSharePayload != null) {
                deliverPendingSharePayload();
            }
        } catch (Throwable t) {
            Log.e(TAG, "Top-level exception in onResume", t);
        }
    }

    /**
     * Native Android Export Interface
     * Directly saves generated export files to app cache and triggers Android Chooser
     * with granted read permissions and exact MIME type.
     */
    public class AndroidNativeExportInterface {
        @JavascriptInterface
        public String getPendingShareIntent() {
            try {
                if (pendingSharePayload != null) {
                    String payload = pendingSharePayload;
                    pendingSharePayload = null;
                    return payload;
                }
            } catch (Throwable t) {
                Log.e(TAG, "Error in getPendingShareIntent", t);
            }
            return null;
        }

        @JavascriptInterface
        public String saveAndShareFile(String fileName, String base64Data, String mimeType, String dialogTitle) {
            try {
                Log.d(TAG, "AndroidNativeExport: saveAndShareFile: " + fileName + ", mime: " + mimeType);
                if (base64Data == null || base64Data.trim().isEmpty()) {
                    return new JSONObject().put("success", false).put("error", "Empty base64 data received").toString();
                }

                String cleanBase64 = base64Data.trim();
                if (cleanBase64.contains(",")) {
                    cleanBase64 = cleanBase64.substring(cleanBase64.indexOf(",") + 1);
                }

                byte[] fileBytes = Base64.decode(cleanBase64, Base64.DEFAULT);
                if (fileBytes == null || fileBytes.length == 0) {
                    return new JSONObject().put("success", false).put("error", "Decoded file bytes is 0").toString();
                }

                File cacheDir = getCacheDir();
                File exportDir = new File(cacheDir, "exports");
                if (!exportDir.exists()) {
                    exportDir.mkdirs();
                }

                File outFile = new File(exportDir, fileName);
                FileOutputStream fos = new FileOutputStream(outFile);
                fos.write(fileBytes);
                fos.flush();
                fos.close();

                Log.i(TAG, "AndroidNativeExport: Saved " + outFile.length() + " bytes to " + outFile.getAbsolutePath());

                Uri contentUri = FileProvider.getUriForFile(
                    MainActivity.this,
                    getPackageName() + ".fileprovider",
                    outFile
                );

                Log.i(TAG, "AndroidNativeExport: FileProvider content URI: " + contentUri);

                Intent sendIntent = new Intent(Intent.ACTION_SEND);
                String resolvedMime = (mimeType != null && !mimeType.trim().isEmpty()) ? mimeType.trim() : "application/pdf";
                sendIntent.setType(resolvedMime);
                sendIntent.putExtra(Intent.EXTRA_STREAM, contentUri);
                sendIntent.putExtra(Intent.EXTRA_SUBJECT, fileName);
                sendIntent.setClipData(ClipData.newRawUri(fileName, contentUri));
                sendIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);

                Intent chooser = Intent.createChooser(sendIntent, dialogTitle != null ? dialogTitle : "Export: " + fileName);
                chooser.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);

                // Grant explicit URI read permissions to all apps matching the chooser
                List<ResolveInfo> resInfoList = getPackageManager().queryIntentActivities(chooser, PackageManager.MATCH_DEFAULT_ONLY);
                for (ResolveInfo resolveInfo : resInfoList) {
                    String targetPackage = resolveInfo.activityInfo.packageName;
                    grantUriPermission(targetPackage, contentUri, Intent.FLAG_GRANT_READ_URI_PERMISSION);
                }

                startActivity(chooser);

                JSONObject res = new JSONObject();
                res.put("success", true);
                res.put("uri", contentUri.toString());
                res.put("path", outFile.getAbsolutePath());
                res.put("size", outFile.length());
                return res.toString();
            } catch (Throwable t) {
                Log.e(TAG, "AndroidNativeExport exception", t);
                try {
                    return new JSONObject().put("success", false).put("error", t.getMessage() != null ? t.getMessage() : t.toString()).toString();
                } catch (Exception ignored) {
                    return "{\"success\":false,\"error\":\"" + t.getMessage() + "\"}";
                }
            }
        }
    }
}

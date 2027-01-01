package io.github.alaa1981qdroid.qasati;

import androidx.activity.ComponentActivity;
import androidx.activity.OnBackPressedCallback;
import androidx.webkit.WebViewAssetLoader;
import android.content.ContentValues;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/** «قاصتي»: كل ملفات التطبيق داخل الـ APK، يشتغل بلا إنترنت، والحسابات محفوظة على الموبايل. */
public class MainActivity extends ComponentActivity {
    static final String HOST = "appassets.androidplatform.net";
    static final String START = "https://" + HOST + "/assets/qasati/index.html";
    WebView web;
    ValueCallback<Uri[]> pick;
    Uri shot;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        if (Build.VERSION.SDK_INT >= 21) getWindow().setStatusBarColor(Color.parseColor("#14264d"));
        web = new WebView(this);
        android.widget.FrameLayout box = new android.widget.FrameLayout(this);
        box.setBackgroundColor(Color.parseColor("#14264d"));
        box.addView(web);
        setContentView(box);
        box.setOnApplyWindowInsetsListener((v, ins) -> {
            v.setPadding(ins.getSystemWindowInsetLeft(), ins.getSystemWindowInsetTop(),
                         ins.getSystemWindowInsetRight(), ins.getSystemWindowInsetBottom());
            return ins.consumeSystemWindowInsets();
        });
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setTextZoom(100);
        s.setAllowFileAccess(false);
        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return loader.shouldInterceptRequest(r.getUrl());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return outside(r.getUrl()); }
            @Override public boolean shouldOverrideUrlLoading(WebView v, String u) { return outside(Uri.parse(u)); }
        });
        // اختيار ملف النسخة الاحتياطية للاسترجاع
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (pick != null) pick.onReceiveValue(null);
                pick = cb; shot = null;
                boolean img = false;
                for (String m : p.getAcceptTypes()) if (m != null && m.startsWith("image/")) img = true;
                // صورة الوصل: الكاميرا مباشرة (أندرويد 10 وفوق)، وإذا ما نفعت يفتح الصور
                if (img && p.isCaptureEnabled() && Build.VERSION.SDK_INT >= 29) {
                    try {
                        ContentValues cv = new ContentValues();
                        cv.put(MediaStore.Images.Media.DISPLAY_NAME, "qasati-" + System.currentTimeMillis() + ".jpg");
                        cv.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
                        shot = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, cv);
                        Intent c = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
                        c.putExtra(MediaStore.EXTRA_OUTPUT, shot);
                        c.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        startActivityForResult(c, 8);
                        return true;
                    } catch (Exception e) { dropShot(); }
                }
                Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType(img ? "image/*" : "*/*");
                try { startActivityForResult(Intent.createChooser(i, img ? "اختر صورة الوصل" : "اختر ملف النسخة"), 7); }
                catch (Exception e) { pick = null; return false; }
                return true;
            }
        });
        web.addJavascriptInterface(new Object() {
            @JavascriptInterface public String ver() { return "2"; }
            /** يحفظ النسخة الاحتياطية بمجلد التنزيلات (Download). */
            @JavascriptInterface public boolean save(String name, String txt) {
                try {
                    byte[] data = txt.getBytes(StandardCharsets.UTF_8);
                    if (Build.VERSION.SDK_INT >= 29) {
                        ContentValues cv = new ContentValues();
                        cv.put(MediaStore.Downloads.DISPLAY_NAME, name);
                        cv.put(MediaStore.Downloads.MIME_TYPE, "application/json");
                        cv.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                        Uri u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);
                        if (u == null) return false;
                        try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(data); }
                    } else {
                        File d = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
                        if (d == null) return false;
                        d.mkdirs();
                        try (FileOutputStream o = new FileOutputStream(new File(d, name))) { o.write(data); }
                    }
                    return true;
                } catch (Exception e) { return false; }
            }
        }, "QasatiApp");
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override public void handleOnBackPressed() {
                web.evaluateJavascript("window.qsBack?String(qsBack()):'false'", v -> {
                    if (v != null && v.contains("true")) return;
                    finish();
                });
            }
        });
        if (b != null) web.restoreState(b); else web.loadUrl(START);
    }

    @Override protected void onActivityResult(int req, int res, Intent d) {
        super.onActivityResult(req, res, d);
        if (req == 8) { // رجع من الكاميرا
            if (res != RESULT_OK) dropShot();
            if (pick != null) pick.onReceiveValue(shot == null ? null : new Uri[]{shot});
            pick = null; shot = null;
        }
        if (req == 7 && pick != null) {
            Uri u = (res == RESULT_OK && d != null) ? d.getData() : null;
            pick.onReceiveValue(u == null ? null : new Uri[]{u});
            pick = null;
        }
    }

    void dropShot() {
        if (shot != null) try { getContentResolver().delete(shot, null, null); } catch (Exception ignored) {}
        shot = null;
    }

    boolean outside(Uri u) {
        if (HOST.equals(u.getHost())) return false;
        try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) {}
        return true;
    }

    @Override protected void onSaveInstanceState(Bundle o) { super.onSaveInstanceState(o); web.saveState(o); }
    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
}

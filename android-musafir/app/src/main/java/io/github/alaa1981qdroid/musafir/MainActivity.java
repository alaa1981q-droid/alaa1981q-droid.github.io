package io.github.alaa1981qdroid.musafir;

import androidx.activity.ComponentActivity;
import androidx.activity.OnBackPressedCallback;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.Window;
import android.content.ClipData;
import android.content.ContentValues;
import android.net.ConnectivityManager;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceResponse;
import androidx.core.content.FileProvider;
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** «أنا مسافر»: يفتح الموقع داخل التطبيق. وإذا لا يوجد إنترنت تُفتح النسخة الموجودة داخل التطبيق نفسه (بالعنوان نفسه، فتبقى بيانات المستخدم). */
public class MainActivity extends ComponentActivity {
    static final String SITE = "https://alaa1981q-droid.github.io/musafir/";
    static final String HOST = "alaa1981q-droid.github.io";
    static final boolean PLAY = false; // نسخة سوق بلاي: يغيّرها musafir-play.yml إلى true
    WebView web;
    ValueCallback<Uri[]> pick;
    Uri shot;
    volatile boolean local; // الموقع ما فتح: نستعمل الملفات الموجودة داخل التطبيق

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        Window w = getWindow();
        if (Build.VERSION.SDK_INT >= 21) w.setStatusBarColor(Color.parseColor("#074d6b"));
        web = new WebView(this);
        // أندرويد 15 وما بعده يرسم التطبيق تحت شريط الساعة وأزرار الهاتف: نترك مكانهما فارغًا
        android.widget.FrameLayout box = new android.widget.FrameLayout(this);
        box.setBackgroundColor(Color.parseColor("#074d6b"));
        box.addView(web);
        setContentView(box);
        box.setOnApplyWindowInsetsListener((v, ins) -> {
            int t = ins.getSystemWindowInsetTop(), bt = ins.getSystemWindowInsetBottom();
            int l = ins.getSystemWindowInsetLeft(), r = ins.getSystemWindowInsetRight();
            v.setPadding(l, t, r, bt);
            return ins.consumeSystemWindowInsets();
        });
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setSupportMultipleWindows(false);
        s.setTextZoom(100);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setGeolocationEnabled(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        if (Build.VERSION.SDK_INT >= 26) s.setSafeBrowsingEnabled(true);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return outside(r.getUrl()); }
            @Override public boolean shouldOverrideUrlLoading(WebView v, String u) { return outside(Uri.parse(u)); }
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return (local || offline()) ? bundled(r.getUrl()) : null;
            }
            @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (r.isForMainFrame() && !local) { local = true; v.post(() -> v.loadUrl(SITE)); }
            }
        });
        // اختيار صورة (المفكرة والأوراق) أو ملف النسخة الاحتياطية، والتصوير بكاميرا الهاتف
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (pick != null) pick.onReceiveValue(null);
                pick = cb; shot = null;
                String[] t = p.getAcceptTypes();
                boolean img = t != null && t.length > 0 && t[0] != null && t[0].startsWith("image");
                try {
                    if (img && p.isCaptureEnabled()) {
                        File d = new File(getCacheDir(), "shot");
                        d.mkdirs();
                        shot = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".files", new File(d, "shot.jpg"));
                        Intent c = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
                        c.putExtra(MediaStore.EXTRA_OUTPUT, shot);
                        c.setClipData(ClipData.newRawUri("", shot));
                        c.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        startActivityForResult(c, 8);
                        return true;
                    }
                } catch (Exception e) { shot = null; } // لا توجد كاميرا: نفتح الصور
                Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType(img ? "image/*" : "*/*");
                try { startActivityForResult(i, 7); } catch (Exception e) { pick = null; return false; }
                return true;
            }
        });
        // علامة للصفحة: إحنا داخل التطبيق، فزر الرجوع يمرّ من الصفحة نفسها
        web.addJavascriptInterface(new Object() {
            @JavascriptInterface public String ver() { return "5"; }
            @JavascriptInterface public boolean play() { return PLAY; }
            @JavascriptInterface public boolean save(String name, String mime, String b64) { return saveFile(name, mime, b64); }
            @JavascriptInterface public void share(String txt) {
                Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, txt);
                runOnUiThread(() -> { try { startActivity(Intent.createChooser(i, null)); } catch (Exception ignored) {} });
            }
        }, "MusafirApp");
        // زر الرجوع (الطريقة الرسمية الحديثة، تشتغل مع كل نسخ أندرويد ومع الرجوع بالسحب)
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override public void handleOnBackPressed() { goBack(); }
        });
        if (b != null) web.restoreState(b); else web.loadUrl(SITE);
    }

    /** يحفظ ملفًا (نسخة الرحلات أو بطاقة الذكرى) في مجلد التنزيلات. */
    boolean saveFile(String name, String mime, String b64) {
        if (!"application/json".equals(mime) && !"image/jpeg".equals(mime)) return false;
        try {
            byte[] data = Base64.decode(b64, Base64.DEFAULT);
            String n = name.replaceAll("[^A-Za-z0-9._-]", "").replace("..", ".");
            if (n.isEmpty()) return false;
            if (Build.VERSION.SDK_INT >= 29) {
                ContentValues cv = new ContentValues();
                cv.put(MediaStore.Downloads.DISPLAY_NAME, n);
                cv.put(MediaStore.Downloads.MIME_TYPE, mime);
                cv.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                Uri u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);
                if (u == null) return false;
                try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(data); }
            } else {
                File d = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
                if (d == null) return false;
                d.mkdirs();
                try (FileOutputStream o = new FileOutputStream(new File(d, n))) { o.write(data); }
            }
            return true;
        } catch (Exception e) { return false; }
    }

    @SuppressWarnings("deprecation")
    boolean offline() {
        ConnectivityManager c = (ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE);
        return c == null || c.getActiveNetworkInfo() == null;
    }

    /** ملف من داخل التطبيق بدل الموقع (بلا إنترنت). */
    WebResourceResponse bundled(Uri u) {
        String p = u.getPath();
        if (!HOST.equals(u.getHost()) || p == null || p.contains("..")) return null;
        if (p.endsWith("/")) p += "index.html";
        if (!p.startsWith("/musafir/") && !p.startsWith("/khatm/")) return null;
        String m = p.endsWith(".html") ? "text/html" : p.endsWith(".js") ? "application/javascript" : p.endsWith(".json") ? "application/json"
            : p.endsWith(".png") ? "image/png" : p.endsWith(".woff2") ? "font/woff2" : "application/octet-stream";
        try { return new WebResourceResponse(m, m.startsWith("image") || m.startsWith("font") ? null : "utf-8", getAssets().open("www" + p)); }
        catch (Exception e) { return null; }
    }

    @Override protected void onActivityResult(int req, int res, Intent d) {
        super.onActivityResult(req, res, d);
        if ((req != 7 && req != 8) || pick == null) return;
        Uri u = res != RESULT_OK ? null : req == 8 ? shot : d != null ? d.getData() : null;
        pick.onReceiveValue(u == null ? null : new Uri[]{u});
        pick = null;
    }

    /** أي رابط خارج التطبيق يفتح بتطبيقات الهاتف، والأنواع المعروفة فقط. */
    boolean outside(Uri u) {
        String sc = u.getScheme(), p = u.getPath();
        if ("https".equals(sc) && HOST.equals(u.getHost()) && p != null && p.startsWith("/musafir/")) return false;
        if (!"https".equals(sc) && !"tel".equals(sc) && !"mailto".equals(sc)) return true;
        try { startActivity(new Intent("tel".equals(sc) ? Intent.ACTION_DIAL : Intent.ACTION_VIEW, u)); } catch (Exception ignored) {}
        return true;
    }

    @Override protected void onSaveInstanceState(Bundle o) { super.onSaveInstanceState(o); web.saveState(o); }
    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    /** زر الرجوع بالهاتف: الصفحة ترجع خطوة وحدة (تسدّ النافذة أو ترجع للشاشة السابقة)، وبالواجهة يطلع من التطبيق. */
    void goBack() {
        web.evaluateJavascript("window.msBack?String(msBack()):'x'", v -> {
            if (v != null && v.contains("true")) return;
            if (v != null && v.contains("x") && web.canGoBack()) { web.goBack(); return; }
            finish();
        });
    }
}

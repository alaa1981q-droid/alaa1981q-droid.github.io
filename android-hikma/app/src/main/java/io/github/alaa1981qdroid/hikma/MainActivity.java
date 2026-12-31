package io.github.alaa1981qdroid.hikma;

import android.content.ClipData;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Base64;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import androidx.activity.ComponentActivity;
import androidx.activity.OnBackPressedCallback;
import androidx.core.content.FileProvider;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/** مكتبة سراج الألباب: تعرض الموقع نفسه، وكل كتاب يُفتح مرة يبقى في الهاتف ويُقرأ بلا إنترنت. القرآن وبعض الكتب داخل التطبيق من أول فتح. */
public class MainActivity extends ComponentActivity {
    static final String HOST = "alaa1981q-droid.github.io", SITE = "https://" + HOST + "/hikma/";
    static final int NAVY = Color.parseColor("#0b1730");
    WebView web;
    ValueCallback<Uri[]> pick;
    File store;
    String packed = ""; // رقم إصدار الملفات الموجودة داخل التطبيق

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        store = new File(getFilesDir(), "kutub");
        store.mkdirs();
        try (InputStream i = getAssets().open("www/v.txt")) { packed = new String(all(i), "UTF-8").trim(); } catch (Exception ignored) {}
        getWindow().setStatusBarColor(NAVY);
        web = new WebView(this);
        web.setBackgroundColor(NAVY);
        // أندرويد 15 وما بعده يرسم التطبيق تحت شريط الساعة وأزرار الهاتف: نترك مكانهما
        FrameLayout box = new FrameLayout(this);
        box.setBackgroundColor(NAVY);
        box.addView(web);
        setContentView(box);
        box.setOnApplyWindowInsetsListener((v, ins) -> {
            v.setPadding(ins.getSystemWindowInsetLeft(), ins.getSystemWindowInsetTop(), ins.getSystemWindowInsetRight(), ins.getSystemWindowInsetBottom());
            return ins.consumeSystemWindowInsets();
        });
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setSupportMultipleWindows(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setGeolocationEnabled(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return outside(r.getUrl()); }
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return "GET".equals(r.getMethod()) ? serve(r.getUrl()) : null;
            }
        });
        web.setDownloadListener((url, ua, cd, mime, len) -> { if (url.startsWith("https://")) open(Uri.parse(url)); });
        // اختيار ملف الكتاب في صفحة «ارفع كتابًا»
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (pick != null) pick.onReceiveValue(null);
                pick = cb;
                try { startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(text(p) ? "text/*" : "application/pdf"), 7); return true; }
                catch (Exception e) { pick = null; return false; }
            }
        });
        web.addJavascriptInterface(new Object() {
            @JavascriptInterface public String ver() { return "4"; }
            /** حال التلاوة من الصفحة: 1 تشغيل، 0 إيقاف، -1 إغلاق */
            @JavascriptInterface public void tilawa(int n, String title, String who) { runOnUiThread(() -> Tilawa.set(MainActivity.this, n, title, who)); }
            @JavascriptInterface public void text(String t) { send(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, t)); }
            /** وضع المنبر: الشاشة لا تنطفئ ما دام مفتوحًا */
            @JavascriptInterface public void awake(boolean on) {
                runOnUiThread(() -> { if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); });
            }
            /** نسخة «مجلسي» الاحتياطية: ملف نصي يُرسل من نافذة المشاركة */
            @JavascriptInterface public void file(String name, String t) {
                if (!name.matches("[A-Za-z0-9-]{1,40}\\.txt")) return;
                try {
                    File d = new File(getCacheDir(), "shot"), f = new File(d, name);
                    d.mkdirs();
                    try (FileOutputStream o = new FileOutputStream(f)) { o.write(t.getBytes("UTF-8")); }
                    Uri u = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".files", f);
                    Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    i.setClipData(ClipData.newRawUri("", u));
                    send(i);
                } catch (Exception ignored) {}
            }
            @JavascriptInterface public void image(String name, String mime, String b64) {
                if (!"image/png".equals(mime) && !"image/jpeg".equals(mime)) return;
                try {
                    File d = new File(getCacheDir(), "shot"), f = new File(d, mime.endsWith("png") ? "hikma.png" : "hikma.jpg");
                    d.mkdirs();
                    try (FileOutputStream o = new FileOutputStream(f)) { o.write(Base64.decode(b64, Base64.DEFAULT)); }
                    Uri u = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".files", f);
                    Intent i = new Intent(Intent.ACTION_SEND).setType(mime).putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    i.setClipData(ClipData.newRawUri("", u));
                    send(i);
                } catch (Exception ignored) {}
            }
        }, "HikmaApp");
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override public void handleOnBackPressed() { goBack(); }
        });
        if (b == null || web.restoreState(b) == null) web.loadUrl(SITE);
    }

    // «مجلسي» يطلب ملف نسخته النصي، وما عداه كتب PDF
    static boolean text(WebChromeClient.FileChooserParams p) {
        for (String a : p.getAcceptTypes()) if (a.startsWith("text/")) return true;
        return false;
    }

    void send(Intent i) { runOnUiThread(() -> { try { startActivity(Intent.createChooser(i, null)); } catch (Exception ignored) {} }); }

    static byte[] all(InputStream i) throws java.io.IOException {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        byte[] b = new byte[16384];
        for (int n; (n = i.read(b)) > 0; ) o.write(b, 0, n);
        return o.toByteArray();
    }

    static String mime(String p) {
        return p.endsWith(".html") ? "text/html" : p.endsWith(".js") ? "application/javascript" : p.endsWith(".css") ? "text/css" : p.endsWith(".json") ? "application/json"
            : p.endsWith(".jpg") ? "image/jpeg" : p.endsWith(".png") ? "image/png" : p.endsWith(".svg") ? "image/svg+xml" : p.endsWith(".woff2") ? "font/woff2" : "application/octet-stream";
    }

    static WebResourceResponse give(String p, InputStream i) {
        String m = mime(p);
        return new WebResourceResponse(m, m.startsWith("text") || m.startsWith("application/j") ? "utf-8" : null, i);
    }

    /**
     * ملفات المكتبة: المخزون بالإصدار نفسه، ثم الموجود داخل التطبيق بالإصدار نفسه، ثم الموقع (ويُخزَّن)،
     * وإذا لا يوجد إنترنت فأي نسخة سابقة. كل ملف محفوظ باسم مساره، وقبله سطر الإصدار، فلا تتراكم النسخ القديمة.
     */
    WebResourceResponse serve(Uri u) {
        String p = u.getPath(), q = u.getQuery() == null ? "" : u.getQuery().replaceAll("[^0-9]", "");
        if (!HOST.equals(u.getHost()) || p == null || p.contains("..") || p.endsWith(".pdf")) return null;
        if (p.endsWith("/")) p += "index.html";
        if (!p.startsWith("/hikma/") && !p.startsWith("/khatm/") && !p.equals("/favicon.ico")) return null;
        File f = new File(store, p.replaceAll("[^A-Za-z0-9._-]", "~"));
        String had = null;
        try (FileInputStream i = new FileInputStream(f)) { had = line(i); } catch (Exception ignored) {}
        if (!q.isEmpty() && q.equals(had)) try { return saved(p, f); } catch (Exception ignored) {}
        if (!q.isEmpty() && q.equals(packed)) try { return give(p, getAssets().open("www" + p)); } catch (Exception ignored) {}
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new URL("https://" + HOST + u.getEncodedPath() + (q.isEmpty() ? "" : "?v=" + q)).openConnection();
            c.setConnectTimeout(6000);
            c.setReadTimeout(20000);
            if (c.getResponseCode() == 200) {
                byte[] d;
                try (InputStream i = c.getInputStream()) { d = all(i); }
                keep(f, q, d);
                return give(p, new java.io.ByteArrayInputStream(d));
            }
        } catch (Exception e) { android.util.Log.w("hikma", "net " + p, e);
        } finally { if (c != null) c.disconnect(); }
        if (had != null) try { return saved(p, f); } catch (Exception ignored) {}
        try { return give(p, getAssets().open("www" + p)); } catch (Exception ignored) {}
        // لا يوجد في أي مكان: جواب «غير موجود» حتى تعرض الصفحة رسالتها
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, new java.io.ByteArrayInputStream(new byte[0]));
    }

    /** الخزن لا يمنع عرض الملف الجديد إذا فشل. 🛑 اسم الملف المؤقت 3 حروف فأكثر، وإلا يرفض أندرويد الخزن (علّة ٢٦-١٢-٢٠٢٦: لم يكن التطبيق يتحدّث أبدًا). */
    void keep(File f, String q, byte[] d) {
        File t = null;
        try {
            t = File.createTempFile("hikma", null, getFilesDir());
            try (FileOutputStream o = new FileOutputStream(t)) { o.write((q + "\n").getBytes("UTF-8")); o.write(d); }
            if (t.renameTo(f)) t = null;
        } catch (Exception e) { android.util.Log.w("hikma", "keep " + f.getName(), e); }
        if (t != null) t.delete();
    }

    static String line(InputStream i) throws java.io.IOException {
        StringBuilder s = new StringBuilder();
        for (int c; (c = i.read()) >= 0 && c != '\n'; ) s.append((char) c);
        return s.toString();
    }

    static WebResourceResponse saved(String p, File f) throws java.io.IOException {
        InputStream i = new java.io.BufferedInputStream(new FileInputStream(f));
        line(i);
        return give(p, i);
    }

    void open(Uri u) { try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) {} }

    /** صفحات المكتبة تبقى هنا، وملفات PDF والمواقع الأخرى تفتحها تطبيقات الهاتف. */
    boolean outside(Uri u) {
        String p = u.getPath();
        if ("https".equals(u.getScheme()) && HOST.equals(u.getHost()) && p != null && p.startsWith("/hikma/") && !p.endsWith(".pdf")) return false;
        if ("https".equals(u.getScheme())) open(u);
        return true;
    }

    /** زر الرجوع: يسدّ القائمة، ثم خطوة للخلف، ومن الواجهة يخرج. */
    // من المنبر يرجع إلى المجلس دائمًا، ولا يخرج من التطبيق والخطيب يقرأ
    void goBack() {
        web.evaluateJavascript("(function(){var b=document.body;if(b.classList.contains('mn')){document.getElementById('mnB').click();return 'm'}var e=b.dataset.at==='minbar'&&document.querySelector('#mb a');if(e){e.click();return 'm'}return b.dataset.at==='gate'?'g':'b'})()", v -> {
            if (v != null && v.contains("m")) return;
            if (v != null && v.contains("g") || !web.canGoBack()) { if (Tilawa.on()) moveTaskToBack(true); else finish(); } else web.goBack();
        });
    }

    @Override protected void onActivityResult(int req, int res, Intent d) {
        super.onActivityResult(req, res, d);
        if (req != 7 || pick == null) return;
        Uri u = res == RESULT_OK && d != null ? d.getData() : null;
        pick.onReceiveValue(u == null ? null : new Uri[]{u});
        pick = null;
    }
    @Override protected void onSaveInstanceState(Bundle o) { super.onSaveInstanceState(o); web.saveState(o); }
    @Override protected void onPause() { super.onPause(); if (!Tilawa.on()) web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onDestroy() { Tilawa.close(this); web.destroy(); super.onDestroy(); }
}

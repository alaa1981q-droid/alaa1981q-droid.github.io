package io.github.alaa1981qdroid.kashir;

import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.WindowManager;
import android.webkit.*;
import android.widget.FrameLayout;
import androidx.activity.ComponentActivity;
import androidx.activity.OnBackPressedCallback;
import androidx.core.content.FileProvider;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.google.zxing.integration.android.IntentIntegrator;
import com.google.zxing.integration.android.IntentResult;
import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** «الكاشير»: كل الملفات داخل التطبيق، يعمل بلا إنترنت، والبيانات على هذا الجهاز فقط. */
public class MainActivity extends ComponentActivity {
    // 🛑 هذا العنوان لا يتغيّر أبدًا: بيانات المحل محفوظة تحته.
    static final String HOST = "appassets.androidplatform.net", START = "https://" + HOST + "/kashir/index.html";
    static final String SITE = "https://alaa1981q-droid.github.io/kashir/";
    static final String[] LIVE = {"index.html", "style.css", "app.js", "mawad.js"};
    WebView web, prn;
    ValueCallback<Uri[]> pick;
    File neu;      // محتوى أحدث نُزّل من الموقع (أو null = الموجود داخل التطبيق)
    boolean busy;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        side(getPreferences(MODE_PRIVATE).getBoolean("tul", false));
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) getWindow().getAttributes().layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        choose();
        FrameLayout box = new FrameLayout(this);
        box.setBackgroundColor(Color.parseColor("#2c3e46"));
        ViewCompat.setOnApplyWindowInsetsListener(box, (v, in) -> {
            Insets i = in.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            v.setPadding(i.left, i.top, i.right, i.bottom);
            return WindowInsetsCompat.CONSUMED;
        });
        setContentView(box);
        make(box);
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override public void handleOnBackPressed() {
                web.evaluateJavascript("window.kBack?String(kBack()):'false'", v -> { if (v == null || !v.contains("true")) moveTaskToBack(true); });
            }
        });
    }

    /** أندرويد قد يعيد بناء الشاشة (تغيير ألوان الهاتف مثلًا): الصفحة القديمة تُغلق، وإلا بقيت تمسك البيانات والجديدة تنتظرها */
    @Override protected void onDestroy() {
        if (web != null) { ((FrameLayout) web.getParent()).removeAllViews(); web.destroy(); }
        super.onDestroy();
    }

    /** الشاشة بالطول أو بالعرض، كما اختار صاحب الجهاز */
    void side(boolean tul) { setRequestedOrientation(tul ? android.content.pm.ActivityInfo.SCREEN_ORIENTATION_PORTRAIT : android.content.pm.ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE); }

    void bars() {
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        c.hide(WindowInsetsCompat.Type.systemBars());
    }

    @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) { bars(); if (web != null) web.requestFocus(); } }

    void make(FrameLayout box) {
        web = new WebView(this);
        box.addView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setTextZoom(100);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.setFocusable(true);
        web.setFocusableInTouchMode(true);
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return serve(r.getUrl()); }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !HOST.equals(r.getUrl().getHost()); }
            // إذا أغلق النظام محرّك الصفحة (ذاكرة ضعيفة): نفتحها من جديد، والفاتورة محفوظة
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                box.removeAllViews(); v.destroy(); make(box); return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (pick != null) pick.onReceiveValue(null);
                pick = cb;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                try { startActivityForResult(Intent.createChooser(i, "اختر ملف النسخة"), 7); } catch (Exception e) { pick = null; return false; }
                return true;
            }
        });
        web.addJavascriptInterface(new Bridge(), "KashirApp");
        web.loadUrl(START);
        web.requestFocus();
    }

    /* ---------- الملفات: الأحدث المنزّل، وإلا الموجود داخل التطبيق ---------- */
    WebResourceResponse serve(Uri u) {
        String p = u.getPath();
        if (HOST.equals(u.getHost()) && p != null && p.startsWith("/kashir/")) {
            String n = p.substring(8);
            if (n.isEmpty()) n = "index.html";
            if (n.matches("[a-z0-9.-]+")) try {
                File f = neu == null ? null : new File(neu, n);
                InputStream in = f != null && f.exists() ? new FileInputStream(f) : getAssets().open("www/" + n);
                String m = n.endsWith(".html") ? "text/html" : n.endsWith(".js") ? "text/javascript" : n.endsWith(".css") ? "text/css" : n.endsWith(".json") ? "application/json" : n.endsWith(".woff2") ? "font/woff2" : "image/png";
                WebResourceResponse r = new WebResourceResponse(m, m.startsWith("text") || m.endsWith("json") ? "utf-8" : null, in);
                r.setResponseHeaders(java.util.Collections.singletonMap("Cache-Control", "no-store"));
                return r;
            } catch (IOException ignored) {}
        }
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0]));
    }

    static final Pattern VER = Pattern.compile("VER='([0-9.]+)'"), Q = Pattern.compile("\\?v=(\\d+)");
    static String find(Pattern p, String s) { Matcher m = p.matcher(s); return m.find() ? m.group(1) : ""; }
    static boolean newer(String a, String b) {
        String[] x = a.split("\\."), y = b.split("\\.");
        for (int i = 0; i < Math.max(x.length, y.length); i++) {
            int m = i < x.length && !x[i].isEmpty() ? Integer.parseInt(x[i]) : 0, n = i < y.length && !y[i].isEmpty() ? Integer.parseInt(y[i]) : 0;
            if (m != n) return m > n;
        }
        return false;
    }
    static byte[] read(InputStream in) throws IOException {
        try (InputStream i = in) { ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] k = new byte[16384]; int n; while ((n = i.read(k)) > 0) o.write(k, 0, n); return o.toByteArray(); }
    }
    static String text(InputStream in) throws IOException { return new String(read(in), StandardCharsets.UTF_8); }
    static void wipe(File d) { File[] l = d.listFiles(); if (l != null) for (File f : l) f.delete(); d.delete(); }
    String inside() { try { return find(VER, text(getAssets().open("www/app.js"))); } catch (IOException e) { return "0"; } }

    void choose() {
        neu = null; String best = inside();
        File[] l = getFilesDir().listFiles();
        if (l == null) return;
        for (File d : l) if (d.getName().startsWith("www-") && !d.getName().endsWith(".part")) try {
            String v = find(VER, text(new FileInputStream(new File(d, "app.js"))));
            if (newer(v, best)) { best = v; neu = d; }
        } catch (IOException ignored) {}
        for (File d : l) if (d.getName().startsWith("www-") && !d.equals(neu)) wipe(d);
    }

    static byte[] get(String n) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(SITE + n + "?chk=" + System.currentTimeMillis()).openConnection();
        c.setConnectTimeout(10000); c.setReadTimeout(20000); c.setUseCaches(false);
        try {
            if (c.getResponseCode() != 200) throw new IOException("http");
            int want = c.getContentEncoding() == null ? c.getContentLength() : -1;
            byte[] b = read(c.getInputStream());
            if (b.length < 500 || (want > 0 && want != b.length)) throw new IOException("short");
            return b;
        } finally { c.disconnect(); }
    }

    /** ينزّل النسخة الأحدث كاملة، ثم تعمل عند فتح التطبيق مرة ثانية: new / same / no */
    String update() {
        try {
            byte[][] b = new byte[LIVE.length][];
            b[2] = get("app.js");
            String v = find(VER, new String(b[2], StandardCharsets.UTF_8)), cur = neu == null ? inside() : find(VER, text(new FileInputStream(new File(neu, "app.js"))));
            if (v.isEmpty()) return "no";
            File d = new File(getFilesDir(), "www-" + v);
            if (d.exists()) return "new";
            if (!newer(v, cur)) return "same";
            for (int i = 0; i < LIVE.length; i++) if (b[i] == null) b[i] = get(LIVE[i]);
            // الموقع قد يكون في منتصف النشر: كل الملفات يجب أن تكون من نسخة واحدة
            String h = new String(b[0], StandardCharsets.UTF_8), w = new String(get("sw.js"), StandardCharsets.UTF_8);
            if (!h.contains("</html>") || find(Q, h).isEmpty() || !find(Q, h).equals(find(Q, w)) || !find(VER, new String(get("app.js"), StandardCharsets.UTF_8)).equals(v)) return "no";
            File t = new File(getFilesDir(), "www-" + v + ".part");
            wipe(t); t.mkdirs();
            for (int i = 0; i < LIVE.length; i++) try (FileOutputStream o = new FileOutputStream(new File(t, LIVE[i]))) { o.write(b[i]); o.getFD().sync(); }
            return t.renameTo(d) ? "new" : "no";
        } catch (Exception e) { return "no"; }
    }

    void js(String s) { runOnUiThread(() -> web.evaluateJavascript(s, null)); }

    class Bridge {
        @JavascriptInterface public String ver() { return BuildInfo.V; }
        @JavascriptInterface public void update(boolean loud) {
            if (busy) return; busy = true;
            new Thread(() -> { String r = MainActivity.this.update(); busy = false; js("window.kUpd&&kUpd('" + r + "'," + loud + ")"); }).start();
        }
        @JavascriptInterface public void turn(boolean tul) { getPreferences(MODE_PRIVATE).edit().putBoolean("tul", tul).apply(); runOnUiThread(() -> side(tul)); }
        @JavascriptInterface public void reload() { runOnUiThread(() -> { choose(); web.loadUrl(START); }); }
        /** النسخة الاحتياطية في مجلد التنزيلات */
        @JavascriptInterface public boolean save(String name, String txt) {
            if (Build.VERSION.SDK_INT < 29) return false;
            Uri u = null;
            try {
                ContentValues cv = new ContentValues();
                cv.put(MediaStore.Downloads.DISPLAY_NAME, name);
                cv.put(MediaStore.Downloads.MIME_TYPE, "application/json");
                cv.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);
                if (u == null) return false;
                try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(txt.getBytes(StandardCharsets.UTF_8)); }
                return true;
            } catch (Exception e) { if (u != null) try { getContentResolver().delete(u, null, null); } catch (Exception ignored) {} return false; }
        }
        /** إرسال ملف (نسخة أو صورة فاتورة) بأي برنامج */
        @JavascriptInterface public boolean share(String name, String mime, String b64) {
            try {
                File d = new File(getCacheDir(), "shot"); d.mkdirs();
                File f = new File(d, name.replaceAll("[^A-Za-z0-9.-]", "_"));
                try (FileOutputStream o = new FileOutputStream(f)) { o.write(Base64.decode(b64, Base64.DEFAULT)); }
                Uri u = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".files", f);
                Intent i = new Intent(Intent.ACTION_SEND).setType(mime).putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                i.setClipData(android.content.ClipData.newRawUri("", u));
                startActivity(Intent.createChooser(i, null));
                return true;
            } catch (Exception e) { return false; }
        }
        /** ورقة بعرض الطابعة وبطول الفاتورة */
        @JavascriptInterface public void print(String png, int wmm, int hmm) {
            runOnUiThread(() -> {
                prn = new WebView(MainActivity.this);
                prn.setWebViewClient(new WebViewClient() {
                    @Override public void onPageFinished(WebView v, String u) {
                        try {
                            PrintAttributes a = new PrintAttributes.Builder().setMediaSize(new PrintAttributes.MediaSize("fatura", "fatura", (int) (wmm / 25.4 * 1000), (int) (hmm / 25.4 * 1000)))
                                .setResolution(new PrintAttributes.Resolution("r", "r", 203, 203)).setMinMargins(PrintAttributes.Margins.NO_MARGINS).setColorMode(PrintAttributes.COLOR_MODE_MONOCHROME).build();
                            ((PrintManager) getSystemService(Context.PRINT_SERVICE)).print("fatura", v.createPrintDocumentAdapter("fatura"), a);
                        } catch (Exception e) { js("window.kPrintBad&&kPrintBad()"); }
                    }
                });
                prn.loadDataWithBaseURL(null, "<style>@page{margin:0}body{margin:0;text-align:center}img{width:94%}</style><img src='" + png + "'>", "text/html", "utf-8", null);
            });
        }
        @JavascriptInterface public void scan() { shoot("وجّه الكاميرا إلى الباركود", "EAN_13", "EAN_8", "UPC_A", "UPC_E", "CODE_128", "CODE_39"); }
        /** مربّع التفعيل وحده: مربّعات الإعلان على البضاعة لا تُقرأ أثناء البيع */
        @JavascriptInterface public void scanQr() { shoot("وجّه الكاميرا إلى مربّع التفعيل", "QR_CODE"); }
        void shoot(String say, String... kinds) {
            runOnUiThread(() -> new IntentIntegrator(MainActivity.this).setPrompt(say).setBeepEnabled(false).setOrientationLocked(false).setCaptureActivity(ScanActivity.class).addExtra("tul", getPreferences(MODE_PRIVATE).getBoolean("tul", false)).setDesiredBarcodeFormats(kinds).initiateScan());
        }
        /** رقم ثابت لهذا الجهاز، يبقى نفسه إذا حُذف التطبيق وثُبّت من جديد */
        @JavascriptInterface public String id() { String s = android.provider.Settings.Secure.getString(getContentResolver(), android.provider.Settings.Secure.ANDROID_ID); return s == null ? "" : s; }
        @JavascriptInterface public String paste() {
            String[] o = {""}; java.util.concurrent.CountDownLatch l = new java.util.concurrent.CountDownLatch(1);
            runOnUiThread(() -> { try { android.content.ClipData c = ((android.content.ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE)).getPrimaryClip(); if (c != null && c.getItemCount() > 0) o[0] = String.valueOf(c.getItemAt(0).coerceToText(MainActivity.this)); } catch (Exception ignored) {} l.countDown(); });
            try { l.await(2, java.util.concurrent.TimeUnit.SECONDS); } catch (InterruptedException ignored) {}
            return o[0];
        }
    }

    @Override protected void onActivityResult(int req, int res, Intent d) {
        if (req == 7) {
            if (pick != null) { Uri u = res == RESULT_OK && d != null ? d.getData() : null; pick.onReceiveValue(u == null ? null : new Uri[]{u}); pick = null; }
            return;
        }
        IntentResult r = IntentIntegrator.parseActivityResult(req, res, d);
        if (r != null) { if (r.getContents() != null) js("window.kScan&&kScan(" + org.json.JSONObject.quote(r.getContents()) + ")"); return; }
        super.onActivityResult(req, res, d);
    }

    static class BuildInfo { static final String V = "1"; }
}

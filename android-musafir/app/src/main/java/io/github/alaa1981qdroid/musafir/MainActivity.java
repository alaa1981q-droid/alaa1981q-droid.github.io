package io.github.alaa1981qdroid.musafir;

import androidx.activity.ComponentActivity;
import androidx.activity.OnBackPressedCallback;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.Window;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** «أنا مسافر»: يفتح الموقع داخل التطبيق، ويعمل بلا إنترنت بعد أول فتح (ذاكرة الموقع). */
public class MainActivity extends ComponentActivity {
    static final String SITE = "https://alaa1981q-droid.github.io/musafir/";
    WebView web;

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
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return outside(r.getUrl()); }
            @Override public boolean shouldOverrideUrlLoading(WebView v, String u) { return outside(Uri.parse(u)); }
            @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (r.isForMainFrame()) v.loadDataWithBaseURL(null,
                    "<html dir=rtl><body style='font-family:sans-serif;text-align:center;padding:60px 20px;background:#eef6fa;color:#17242c'>"
                    + "<div style='font-size:70px'>📶</div><h2>اتصل بالإنترنت أول مرة</h2>"
                    + "<p>يحتاج التطبيق الإنترنت عند أول فتح فقط، وبعدها يعمل حتى بلا إنترنت.</p>"
                    + "<p><a href='" + SITE + "' style='display:inline-block;background:#0b6e99;color:#fff;padding:12px 22px;border-radius:14px;text-decoration:none;font-weight:bold'>🔄 حاول مرة ثانية</a></p></body></html>",
                    "text/html", "utf-8", null);
            }
        });
        // علامة للصفحة: إحنا داخل التطبيق، فزر الرجوع يمرّ من الصفحة نفسها
        web.addJavascriptInterface(new Object() {
            @JavascriptInterface public String ver() { return "4"; }
        }, "MusafirApp");
        // زر الرجوع (الطريقة الرسمية الحديثة، تشتغل مع كل نسخ أندرويد ومع الرجوع بالسحب)
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override public void handleOnBackPressed() { goBack(); }
        });
        if (b != null) web.restoreState(b); else web.loadUrl(SITE);
    }

    boolean outside(Uri u) {
        String h = u.getHost();
        if (h != null && h.equals("alaa1981q-droid.github.io") && u.getPath() != null && u.getPath().startsWith("/musafir")) return false;
        try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) {}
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

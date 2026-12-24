package io.github.alaa1981qdroid.kharita;

import android.content.ClipData;
import android.content.ContentValues;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Rect;
import android.graphics.pdf.PdfDocument;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.ParcelFileDescriptor;
import android.print.PageRange;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintDocumentInfo;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.util.Base64;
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
import androidx.webkit.WebViewAssetLoader;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.OutputStream;
import org.json.JSONArray;

/** «ارسم خارطة بيتك» لسوق بلاي: يفتح الملفات الموجودة داخل التطبيق بعنوان الموقع نفسه (يعمل بلا إنترنت من أول مرة)، وsw.js يجيب التعديلات بعدها. */
public class MainActivity extends ComponentActivity {
    static final String HOST = "alaa1981q-droid.github.io", DIR = "/kharita/", SITE = "https://" + HOST + DIR;
    WebView web;
    ValueCallback<Uri[]> pick;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        int blue = Color.parseColor("#1d56b3");
        getWindow().setStatusBarColor(blue);
        web = new WebView(this);
        FrameLayout box = new FrameLayout(this);
        box.setBackgroundColor(blue);
        box.addView(web);
        setContentView(box);
        box.setOnApplyWindowInsetsListener((v, i) -> {
            v.setPadding(i.getSystemWindowInsetLeft(), i.getSystemWindowInsetTop(), i.getSystemWindowInsetRight(), i.getSystemWindowInsetBottom());
            return i.consumeSystemWindowInsets();
        });
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setTextZoom(100);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setGeolocationEnabled(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        WebViewAssetLoader.AssetsPathHandler in = new WebViewAssetLoader.AssetsPathHandler(this);
        WebViewAssetLoader files = new WebViewAssetLoader.Builder().setDomain(HOST).addPathHandler(DIR, p -> {
            if (p.isEmpty()) p = "index.html";
            // هذي لازم من الموقع نفسه حتى يعرف التطبيق إذا أكو جديد
            if (p.equals("version.json") || p.equals("prices.json") || p.equals("sw.js")) return null;
            return in.handle("app/" + p);
        }).build();
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (pick != null) pick.onReceiveValue(null);
                pick = cb;
                try { startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), 7); }
                catch (Exception e) { pick = null; return false; }
                return true;
            }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return files.shouldInterceptRequest(r.getUrl()); }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                String p = u.getPath();
                if (!"https".equals(u.getScheme())) return true;
                if (HOST.equals(u.getHost()) && p != null && p.startsWith(DIR)) return p.endsWith(".apk"); // نسخة المتجر ما تنزّل ملف تطبيق
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) {}
                return true;
            }
        });
        web.addJavascriptInterface(new Bridge(), "BaytiApp");
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override public void handleOnBackPressed() {
                web.evaluateJavascript("window.baytiBack?String(baytiBack()):'x'", v -> {
                    if (v != null && v.contains("true")) return;
                    if (v != null && v.contains("x") && web.canGoBack()) { web.goBack(); return; }
                    finish();
                });
            }
        });
        web.loadUrl(SITE);
    }

    class Bridge {
        @JavascriptInterface public boolean play() { return true; }
        @JavascriptInterface public int version() {
            try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionCode; } catch (Exception e) { return 0; }
        }
        /** 1 = انحفظت بالصور، 2 = انفتحت المشاركة (أندرويد قديم)، 0 = ما صار */
        @JavascriptInterface public int save(String name, String b64) {
            try {
                byte[] d = Base64.decode(b64, Base64.DEFAULT);
                if (Build.VERSION.SDK_INT < 29) { send(put(name, d), "image/jpeg"); return 2; }
                ContentValues c = new ContentValues();
                c.put(MediaStore.Images.Media.DISPLAY_NAME, new File(name).getName());
                c.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
                c.put(MediaStore.Images.Media.RELATIVE_PATH, "Pictures/خارطة بيتك");
                Uri u = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, c);
                if (u == null) return 0;
                try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(d); }
                return 1;
            } catch (Exception e) { return 0; }
        }
        @JavascriptInterface public boolean share(String name, String mime, String b64) {
            try { send(put(name, Base64.decode(b64, Base64.DEFAULT)), mime); return true; } catch (Exception e) { return false; }
        }
        @JavascriptInterface public boolean pdf(String name, String pages) {
            try { send(makePdf(name, pages), "application/pdf"); return true; } catch (Exception e) { return false; }
        }
        @JavascriptInterface public boolean print(String name, String pages) {
            try {
                File f = makePdf(name, pages);
                int n = new JSONArray(pages).length();
                runOnUiThread(() -> ((PrintManager) getSystemService(PRINT_SERVICE)).print(name, new PrintDocumentAdapter() {
                    @Override public void onLayout(PrintAttributes a, PrintAttributes z, CancellationSignal cs, LayoutResultCallback cb, Bundle x) {
                        cb.onLayoutFinished(new PrintDocumentInfo.Builder(name).setContentType(PrintDocumentInfo.CONTENT_TYPE_DOCUMENT).setPageCount(n).build(), !z.equals(a));
                    }
                    @Override public void onWrite(PageRange[] r, ParcelFileDescriptor to, CancellationSignal cs, WriteResultCallback cb) {
                        try (FileInputStream i = new FileInputStream(f); FileOutputStream o = new FileOutputStream(to.getFileDescriptor())) {
                            byte[] buf = new byte[65536];
                            for (int k; (k = i.read(buf)) > 0; ) o.write(buf, 0, k);
                            cb.onWriteFinished(new PageRange[]{PageRange.ALL_PAGES});
                        } catch (Exception e) { cb.onWriteFailed(null); }
                    }
                }, new PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_A4).setColorMode(PrintAttributes.COLOR_MODE_COLOR).build()));
                return true;
            } catch (Exception e) { return false; }
        }
    }

    File makePdf(String name, String pages) throws Exception {
        PdfDocument d = new PdfDocument();
        try {
            JSONArray a = new JSONArray(pages);
            for (int i = 0; i < a.length(); i++) {
                byte[] j = Base64.decode(a.getString(i), Base64.DEFAULT);
                Bitmap m = BitmapFactory.decodeByteArray(j, 0, j.length);
                PdfDocument.Page p = d.startPage(new PdfDocument.PageInfo.Builder(595, 842, i + 1).create());
                p.getCanvas().drawBitmap(m, null, new Rect(0, 0, 595, 842), new Paint(Paint.FILTER_BITMAP_FLAG));
                d.finishPage(p);
                m.recycle();
            }
            File f = target(name);
            try (FileOutputStream o = new FileOutputStream(f)) { d.writeTo(o); }
            return f;
        } finally { d.close(); }
    }

    File target(String name) { File d = new File(getCacheDir(), "share"); d.mkdirs(); return new File(d, new File(name).getName()); }
    File put(String name, byte[] b) throws Exception { File f = target(name); try (FileOutputStream o = new FileOutputStream(f)) { o.write(b); } return f; }

    void send(File f, String mime) {
        Uri u = FileProvider.getUriForFile(this, getPackageName() + ".files", f);
        Intent i = new Intent(Intent.ACTION_SEND).setType(mime).putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        i.setClipData(ClipData.newRawUri(f.getName(), u));
        runOnUiThread(() -> startActivity(Intent.createChooser(i, "شارك الخارطة")));
    }

    @Override protected void onActivityResult(int q, int r, Intent d) {
        super.onActivityResult(q, r, d);
        if (q != 7 || pick == null) return;
        Uri u = r == RESULT_OK && d != null ? d.getData() : null;
        pick.onReceiveValue(u == null ? null : new Uri[]{u});
        pick = null;
    }
    @Override protected void onStop() { super.onStop(); web.onPause(); }
    @Override protected void onStart() { super.onStart(); web.onResume(); }
}

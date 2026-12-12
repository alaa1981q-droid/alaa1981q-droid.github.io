package io.github.alaa1981qdroid.muqawalat;

import android.app.Activity;
import android.content.ComponentName;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.widget.Toast;
import androidx.browser.customtabs.CustomTabColorSchemeParams;
import androidx.browser.customtabs.CustomTabsClient;
import androidx.browser.customtabs.CustomTabsServiceConnection;
import androidx.browser.customtabs.CustomTabsSession;
import androidx.browser.trusted.TrustedWebActivityDisplayMode;
import androidx.browser.trusted.TrustedWebActivityIntentBuilder;

/**
 * The game as an app (Trusted Web Activity), full screen (sticky immersive, drawn under the
 * camera cutout). Owner 2026-12-12: «المهم تطبيق، ما أريد متصفح» + the game must fill the whole
 * screen. Samsung Internet ignored the display mode, so Chrome is used whenever it is installed;
 * otherwise any browser that can host the app, else a plain link.
 * The old library launcher name is kept as an <activity-alias> to this class, so home-screen icons
 * made by older versions of the app also come here (they used to open Samsung Internet).
 */
public class ChromeLauncher extends Activity {
    static final String URL = "https://alaa1981q-droid.github.io/muqawalat/";
    static final String[] CHROMES = {"com.android.chrome", "com.chrome.beta", "com.chrome.dev"};
    private CustomTabsServiceConnection conn;
    private boolean done;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        String pkg = null;
        PackageManager pm = getPackageManager();
        for (String p : CHROMES) {
            try { if (pm.getApplicationInfo(p, 0).enabled) { pkg = p; break; } } catch (Exception e) { }
        }
        if (pkg == null) {
            Toast.makeText(this, "لتعمل اللعبة بملء الشاشة نزّل Google Chrome من متجر Play", Toast.LENGTH_LONG).show();
            try { pkg = CustomTabsClient.getPackageName(this, null); } catch (Exception e) { pkg = null; }
        }
        if (pkg == null || !launch(pkg)) plain();
    }

    private boolean launch(final String pkg) {
        conn = new CustomTabsServiceConnection() {
            @Override public void onCustomTabsServiceConnected(ComponentName n, CustomTabsClient client) {
                if (done) return;
                done = true;
                try {
                    client.warmup(0);
                    CustomTabsSession s = client.newSession(null);
                    int brand = getResources().getColor(R.color.brand);
                    int dark = getResources().getColor(R.color.dark);
                    CustomTabColorSchemeParams cp = new CustomTabColorSchemeParams.Builder()
                            .setToolbarColor(brand).setNavigationBarColor(dark).build();
                    new TrustedWebActivityIntentBuilder(Uri.parse(URL))
                            .setDefaultColorSchemeParams(cp)
                            .setDisplayMode(new TrustedWebActivityDisplayMode.ImmersiveMode(true, 1))
                            .build(s).launchTrustedWebActivity(ChromeLauncher.this);
                    finish();
                } catch (Exception e) { plain(); }
            }
            @Override public void onServiceDisconnected(ComponentName n) { }
        };
        boolean ok = false;
        try { ok = CustomTabsClient.bindCustomTabsService(this, pkg, conn); } catch (Exception e) { }
        if (!ok) conn = null;
        return ok;
    }

    private void plain() {
        done = true;
        try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(URL))); } catch (Exception e) { }
        finish();
    }

    @Override protected void onDestroy() {
        if (conn != null) { try { unbindService(conn); } catch (Exception e) { } }
        super.onDestroy();
    }
}

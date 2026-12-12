package io.github.alaa1981qdroid.muqawalat;

import android.app.Activity;
import android.content.ComponentName;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import androidx.browser.customtabs.CustomTabColorSchemeParams;
import androidx.browser.customtabs.CustomTabsClient;
import androidx.browser.customtabs.CustomTabsServiceConnection;
import androidx.browser.customtabs.CustomTabsSession;
import androidx.browser.trusted.TrustedWebActivityIntentBuilder;
import androidx.browser.trusted.TrustedWebActivityDisplayMode;
import com.google.androidbrowserhelper.trusted.LauncherActivity;

/**
 * Opens the game as a Trusted Web Activity in Chrome when Chrome is installed.
 * (Owner 2026-12-12: Samsung Internet forced its own dark colours on the game, so the
 * in-game day theme stayed black. Chrome respects the game's own day/night theme.)
 * Without Chrome it falls back to the library launcher (default browser).
 * Same day: full screen (sticky immersive, drawn under the camera cutout = 1 SHORT_EDGES);
 * Samsung Internet ignored the DISPLAY_MODE meta, Chrome applies it.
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
        if (pkg == null) { fallback(); return; }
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
                } catch (Exception e) { fallback(); }
            }
            @Override public void onServiceDisconnected(ComponentName n) { }
        };
        boolean ok = false;
        try { ok = CustomTabsClient.bindCustomTabsService(this, pkg, conn); } catch (Exception e) { }
        if (!ok) { conn = null; fallback(); }
    }

    private void fallback() {
        done = true;
        startActivity(new Intent(this, LauncherActivity.class));
        finish();
    }

    @Override protected void onDestroy() {
        if (conn != null) { try { unbindService(conn); } catch (Exception e) { } }
        super.onDestroy();
    }
}

package io.github.alaa1981qdroid.hikma;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.graphics.drawable.Icon;
import android.media.AudioManager;
import android.media.MediaMetadata;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;

/** تُبقي التلاوة مستمرة والشاشة مطفأة، ومعها أزرار شاشة القفل والسماعة. الصوت نفسه في الصفحة (quran.js). كل شيء هنا على الخيط الرئيسي. */
public class Tilawa extends Service {
    static Tilawa me;
    static MainActivity act;
    static int state = -1; // 1 تشغيل، 0 إيقاف، -1 لا تلاوة
    static String title = "", who = "";
    MediaSession ses;
    PowerManager.WakeLock cpu;
    WifiManager.WifiLock net;
    // نُزعت السماعة: لا يُسمع الصوت من الهاتف فجأة
    final BroadcastReceiver noisy = new BroadcastReceiver() { @Override public void onReceive(Context c, Intent i) { tap(0); } };

    static boolean on() { return state == 1; }

    static void set(MainActivity a, int n, String t, String w) {
        act = a; state = n; title = t; who = w;
        if (n < 0) { if (me != null) me.stopSelf(); }
        else if (me != null) me.show();
        else if (n == 1) try { a.startService(new Intent(a, Tilawa.class)); } catch (Exception e) { android.util.Log.w("hikma", "tilawa", e); }
    }

    static void close(MainActivity a) {
        if (act != a) return;
        act = null; state = -1;
        if (me != null) me.stopSelf();
    }

    static void tap(int n) { if (act != null) act.web.evaluateJavascript("window.TILAWA&&TILAWA(" + n + ")", null); }

    @Override public IBinder onBind(Intent i) { return null; }

    @Override public void onCreate() {
        me = this;
        cpu = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "hikma:tilawa");
        net = ((WifiManager) getApplicationContext().getSystemService(WIFI_SERVICE)).createWifiLock(WifiManager.WIFI_MODE_FULL_HIGH_PERF, "hikma:tilawa");
        cpu.setReferenceCounted(false);
        net.setReferenceCounted(false);
        ses = new MediaSession(this, "tilawa");
        ses.setCallback(new MediaSession.Callback() {
            @Override public void onPlay() { tap(1); }
            @Override public void onPause() { tap(0); }
            @Override public void onStop() { tap(-1); }
        });
        ses.setActive(true);
        registerReceiver(noisy, new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY));
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel c = new NotificationChannel("tilawa", "التلاوة", NotificationManager.IMPORTANCE_LOW);
            c.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            getSystemService(NotificationManager.class).createNotificationChannel(c);
        }
        show();
    }

    @Override public int onStartCommand(Intent i, int f, int id) {
        String a = i == null ? null : i.getAction();
        if (a != null) tap(Integer.parseInt(a));
        if (state < 0) stopSelf();
        return START_NOT_STICKY;
    }

    Notification.Action btn(int icon, String t, int n) {
        PendingIntent p = PendingIntent.getService(this, 0, new Intent(this, Tilawa.class).setAction("" + n), PendingIntent.FLAG_IMMUTABLE);
        return new Notification.Action.Builder(Icon.createWithResource(this, icon), t, p).build();
    }

    void show() {
        boolean on = on();
        if (on) { cpu.acquire(); net.acquire(); } else free();
        ses.setMetadata(new MediaMetadata.Builder().putString(MediaMetadata.METADATA_KEY_TITLE, title).putString(MediaMetadata.METADATA_KEY_ARTIST, who).build());
        ses.setPlaybackState(new PlaybackState.Builder()
            .setActions(PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE | PlaybackState.ACTION_PLAY_PAUSE | PlaybackState.ACTION_STOP)
            .setState(on ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_PAUSED, PlaybackState.PLAYBACK_POSITION_UNKNOWN, on ? 1 : 0).build());
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, "tilawa") : new Notification.Builder(this);
        // اللمس يرجع إلى التطبيق المفتوح نفسه، لا نسخة ثانية
        Intent home = new Intent(this, MainActivity.class).setAction(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        b.setSmallIcon(android.R.drawable.ic_media_play).setContentTitle(title).setContentText(who).setShowWhen(false).setOngoing(on)
            .setVisibility(Notification.VISIBILITY_PUBLIC).setContentIntent(PendingIntent.getActivity(this, 0, home, PendingIntent.FLAG_IMMUTABLE))
            .addAction(on ? btn(android.R.drawable.ic_media_pause, "إيقاف", 0) : btn(android.R.drawable.ic_media_play, "تشغيل", 1))
            .addAction(btn(android.R.drawable.ic_menu_close_clear_cancel, "إغلاق", -1))
            .setStyle(new Notification.MediaStyle().setMediaSession(ses.getSessionToken()).setShowActionsInCompactView(0, 1));
        try { startForeground(1, b.build()); } catch (Exception e) { android.util.Log.w("hikma", "tilawa", e); }
    }

    void free() { cpu.release(); net.release(); }

    @Override public void onTaskRemoved(Intent i) { tap(-1); stopSelf(); }

    @Override public void onDestroy() {
        me = null;
        free();
        unregisterReceiver(noisy);
        ses.release();
        if (Build.VERSION.SDK_INT >= 24) stopForeground(STOP_FOREGROUND_REMOVE); else stopForeground(true);
    }
}

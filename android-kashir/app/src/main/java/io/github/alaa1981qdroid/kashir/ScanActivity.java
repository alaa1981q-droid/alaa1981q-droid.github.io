package io.github.alaa1981qdroid.kashir;

import android.content.pm.ActivityInfo;
import android.os.Bundle;
import com.journeyapps.barcodescanner.CaptureActivity;

/** كاميرا القارئ: بالطول أو بالعرض مثل شاشة البيع (الأصل في المكتبة بالعرض دائمًا) */
public class ScanActivity extends CaptureActivity {
    @Override protected void onCreate(Bundle b) {
        setRequestedOrientation(getIntent().getBooleanExtra("tul", false) ? ActivityInfo.SCREEN_ORIENTATION_PORTRAIT : ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
        super.onCreate(b);
    }
}

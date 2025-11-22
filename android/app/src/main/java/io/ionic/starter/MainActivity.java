package io.ionic.starter;
import android.os.Bundle;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import android.view.WindowInsets;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  @Override
  protected void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);

    // Allow content to extend into system areas
    WindowCompat.setDecorFitsSystemWindows(getWindow(), false);

    // Create insets controller
    WindowInsetsControllerCompat controller = new WindowInsetsControllerCompat(
      getWindow(),
      getWindow().getDecorView()
    );

    // Hide status bar and navigation bar
    controller.hide(
      WindowInsets.Type.statusBars() |
        WindowInsets.Type.navigationBars()
    );

    // Stick immersive mode: bars appear temporarily on swipe
    controller.setSystemBarsBehavior(
      WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
    );
  }
}

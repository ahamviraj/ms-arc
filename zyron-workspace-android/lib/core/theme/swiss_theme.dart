import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'swiss_colors.dart';

const String _kThemeStorageKey = 'zyron-theme';

final sharedPreferencesProvider = Provider<SharedPreferences?>((ref) => null);

class SwissMotion {
  const SwissMotion._();
  static const Curve ease = Cubic(0.22, 1.0, 0.36, 1.0);
  static const Duration fast = Duration(milliseconds: 160);
  static const Duration medium = Duration(milliseconds: 220);
}

ThemeData buildSwissTheme(Brightness brightness) {
  final isDark = brightness == Brightness.dark;
  final c = isDark ? SwissColors.dark : SwissColors.light;
  final baseText = GoogleFonts.ibmPlexSansTextTheme(
    ThemeData(brightness: brightness).textTheme,
  ).apply(
    bodyColor: c.ink,
    displayColor: c.ink,
  );

  final displayStyle = GoogleFonts.bricolageGrotesque(
    fontWeight: FontWeight.w800,
    color: c.ink,
  );

  return ThemeData(
    useMaterial3: true,
    brightness: brightness,
    scaffoldBackgroundColor: c.bg,
    colorScheme: ColorScheme(
      brightness: brightness,
      primary: c.purple,
      onPrimary: c.onPurple,
      secondary: c.emerald,
      onSecondary: c.onEmerald,
      tertiary: c.orange,
      onTertiary: c.onOrange,
      error: isDark ? const Color(0xFFF87171) : const Color(0xFFDC2626),
      onError: isDark ? const Color(0xFF090B10) : Colors.white,
      surface: c.panel,
      onSurface: c.ink,
    ),
    textTheme: baseText.copyWith(
      displayLarge: displayStyle.copyWith(fontSize: 40, height: 0.92, letterSpacing: 40 * -0.03),
      headlineMedium: displayStyle.copyWith(fontSize: 26, height: 1.05, letterSpacing: 26 * -0.03),
      titleLarge: displayStyle.copyWith(fontSize: 20, height: 1.15, letterSpacing: 20 * -0.03),
      titleMedium: displayStyle.copyWith(fontSize: 16, fontWeight: FontWeight.w700, letterSpacing: 16 * -0.03),
      bodyMedium: baseText.bodyMedium?.copyWith(fontFeatures: const [FontFeature.tabularFigures()]),
      bodySmall: baseText.bodySmall?.copyWith(fontFeatures: const [FontFeature.tabularFigures()]),
    ),
    pageTransitionsTheme: const PageTransitionsTheme(
      builders: {
        TargetPlatform.android: PredictiveBackPageTransitionsBuilder(),
      },
    ),
    extensions: [c],
  );
}

class ThemeController extends Notifier<ThemeMode> {
  @override
  ThemeMode build() {
    final prefs = ref.watch(sharedPreferencesProvider);
    final saved = prefs?.getString(_kThemeStorageKey);
    return saved == 'dark' ? ThemeMode.dark : ThemeMode.light;
  }

  Future<void> toggle() async {
    final next = state == ThemeMode.dark ? ThemeMode.light : ThemeMode.dark;
    state = next;
    final prefs = ref.read(sharedPreferencesProvider) ?? await SharedPreferences.getInstance();
    await prefs.setString(_kThemeStorageKey, next == ThemeMode.dark ? 'dark' : 'light');
  }
}

final themeControllerProvider = NotifierProvider<ThemeController, ThemeMode>(
  ThemeController.new,
);

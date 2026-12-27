import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'core/config/app_env.dart';
import 'core/theme/swiss_colors.dart';
import 'core/theme/swiss_theme.dart';
import 'features/auth/presentation/auth_controller.dart';
import 'features/auth/presentation/login_screen.dart';
import 'features/submissions/presentation/submissions_feed_screen.dart';

class ZyronWorkspaceApp extends ConsumerWidget {
  const ZyronWorkspaceApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final themeMode = ref.watch(themeControllerProvider);
    final authState = ref.watch(authControllerProvider);
    final isDark = themeMode == ThemeMode.dark;
    final activeColors = isDark ? SwissColors.dark : SwissColors.light;

    final overlayStyle = SystemUiOverlayStyle(
      statusBarColor: AppEnv.isModernFlavor ? Colors.transparent : activeColors.bg,
      statusBarIconBrightness: isDark ? Brightness.light : Brightness.dark,
      systemNavigationBarColor: AppEnv.isModernFlavor ? Colors.transparent : activeColors.bg,
      systemNavigationBarIconBrightness: isDark ? Brightness.light : Brightness.dark,
      systemNavigationBarContrastEnforced: false,
    );

    return AnnotatedRegion<SystemUiOverlayStyle>(
      value: overlayStyle,
      child: MaterialApp(
        title: 'Zyron Workspace',
        debugShowCheckedModeBanner: false,
        theme: buildSwissTheme(Brightness.light),
        darkTheme: buildSwissTheme(Brightness.dark),
        themeMode: themeMode,
        home: switch (authState) {
          AuthAuthenticated() => const SubmissionsFeedScreen(),
          AuthUnauthenticated() => const LoginScreen(),
        },
      ),
    );
  }
}

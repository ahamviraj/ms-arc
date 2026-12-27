import 'package:flutter/services.dart' show appFlavor;

/// Build-time environment and flavor configuration.
class AppEnv {
  const AppEnv._();

  static const String supabaseUrl = String.fromEnvironment('SUPABASE_URL');
  static const String supabasePublishableKey = String.fromEnvironment(
    'SUPABASE_PUBLISHABLE_KEY',
  );

  static String get flavor => appFlavor ?? 'modern';
  static bool get isLegacyFlavor => flavor == 'legacy';
  static bool get isModernFlavor => flavor != 'legacy';

  static String? validate() {
    if (supabaseUrl.isEmpty || supabasePublishableKey.isEmpty) {
      return 'Missing SUPABASE_URL or SUPABASE_PUBLISHABLE_KEY. '
          'Pass --dart-define-from-file=dart_defines.json when running or building.';
    }
    final uri = Uri.tryParse(supabaseUrl);
    if (uri == null || uri.scheme != 'https' || uri.host.isEmpty) {
      return 'SUPABASE_URL must be a valid https:// URL.';
    }
    if (supabasePublishableKey.startsWith('sb_secret_') ||
        supabasePublishableKey.contains('service_role')) {
      return 'Refusing to run with a server secret key. Use the publishable/anon key only.';
    }
    return null;
  }
}

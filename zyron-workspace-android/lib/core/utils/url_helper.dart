import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:url_launcher/url_launcher.dart';

/// Opens external portfolio/GitHub URLs only after strict https scheme & userInfo checks.
Future<void> openExternalHttpsUrl(BuildContext context, String rawUrl) async {
  final uri = Uri.tryParse(rawUrl.trim());
  final valid = uri != null &&
      uri.scheme.toLowerCase() == 'https' &&
      uri.host.isNotEmpty &&
      uri.userInfo.isEmpty;

  if (!valid) {
    _showSnack(context, 'Invalid or unsafe portfolio URL.');
    return;
  }

  try {
    final ok = await launchUrl(uri, mode: LaunchMode.externalApplication);
    if (!ok && context.mounted) {
      _showSnack(context, 'No browser app available to open link.');
    }
  } on PlatformException {
    if (context.mounted) {
      _showSnack(context, 'Could not open external link.');
    }
  }
}

Future<void> copyWithFeedback(
  BuildContext context,
  String value,
  String label,
) async {
  await Clipboard.setData(ClipboardData(text: value));
  if (!context.mounted) return;
  _showSnack(context, '$label copied to clipboard');
}

void _showSnack(BuildContext context, String message) {
  ScaffoldMessenger.of(context)
    ..hideCurrentSnackBar()
    ..showSnackBar(
      SnackBar(
        content: Text(message),
        duration: const Duration(seconds: 2),
      ),
    );
}

/// Formats UTC ISO timestamps into concise IST display strings.
String formatIstDateTime(DateTime utc) {
  final ist = utc.toUtc().add(const Duration(hours: 5, minutes: 30));
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  final hour12 = ist.hour % 12 == 0 ? 12 : ist.hour % 12;
  final amPm = ist.hour >= 12 ? 'PM' : 'AM';
  final min = ist.minute.toString().padLeft(2, '0');
  return '${ist.day} ${months[ist.month - 1]} · $hour12:$min $amPm IST';
}

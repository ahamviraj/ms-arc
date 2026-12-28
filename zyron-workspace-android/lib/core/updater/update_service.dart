import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import '../config/app_env.dart';

const String kUpdateManifestUrl =
    'https://raw.githubusercontent.com/ahamviraj/ms-arc/main/zyron-workspace-android/update.json';

@immutable
class AppUpdateInfo {
  final int versionCode;
  final String versionName;
  final String releaseNotes;
  final bool mandatory;
  final String apkUrl;

  const AppUpdateInfo({
    required this.versionCode,
    required this.versionName,
    required this.releaseNotes,
    required this.mandatory,
    required this.apkUrl,
  });
}

@immutable
class InstalledAppInfo {
  final int versionCode;
  final String versionName;
  final String flavor;

  const InstalledAppInfo({
    required this.versionCode,
    required this.versionName,
    required this.flavor,
  });
}

class UpdateService {
  static const MethodChannel _channel = MethodChannel('com.zyron.workspace/updater');

  static Future<InstalledAppInfo> getInstalledInfo() async {
    final map = await _channel.invokeMapMethod<String, dynamic>('getAppInfo');
    return InstalledAppInfo(
      versionCode: (map?['versionCode'] as num?)?.toInt() ?? 1,
      versionName: map?['versionName']?.toString() ?? '1.0.0',
      flavor: map?['flavor']?.toString() ?? AppEnv.flavor,
    );
  }

  static Future<bool> canRequestPackageInstalls() async {
    final result = await _channel.invokeMethod<bool>('canRequestPackageInstalls');
    return result ?? false;
  }

  static Future<void> openInstallPermissionSettings() async {
    await _channel.invokeMethod<void>('openInstallPermissionSettings');
  }

  static Future<String> _getUpdateCachePath() async {
    final dir = await _channel.invokeMethod<String>('getUpdateDir');
    if (dir == null || dir.isEmpty) {
      throw Exception('Could not access update directory.');
    }
    return '$dir/zyron-update.apk';
  }

  /// Fetches the remote manifest and returns [AppUpdateInfo] if a newer
  /// versionCode is available for the current flavor, otherwise null.
  static Future<AppUpdateInfo?> checkForUpdate({
    String manifestUrl = kUpdateManifestUrl,
  }) async {
    final client = HttpClient()..connectionTimeout = const Duration(seconds: 10);
    try {
      final uri = Uri.parse('$manifestUrl?t=${DateTime.now().millisecondsSinceEpoch}');
      final req = await client.getUrl(uri);
      req.headers.set(HttpHeaders.cacheControlHeader, 'no-cache');
      final res = await req.close().timeout(const Duration(seconds: 12));
      if (res.statusCode != 200) return null;

      final body = await res.transform(utf8.decoder).join();
      final json = jsonDecode(body) as Map<String, dynamic>;
      final remoteCode = (json['versionCode'] as num?)?.toInt() ?? 0;
      final remoteName = json['versionName']?.toString() ?? '';
      final notes = json['releaseNotes']?.toString() ?? 'Bug fixes and improvements.';
      final mandatory = json['mandatory'] == true;
      final apks = json['apks'] as Map<String, dynamic>?;

      final installed = await getInstalledInfo();
      if (remoteCode <= installed.versionCode) return null;

      final apkUrl = apks?[installed.flavor]?.toString().trim() ?? '';
      if (!apkUrl.startsWith('https://')) return null;

      return AppUpdateInfo(
        versionCode: remoteCode,
        versionName: remoteName,
        releaseNotes: notes,
        mandatory: mandatory,
        apkUrl: apkUrl,
      );
    } catch (_) {
      return null;
    } finally {
      client.close(force: true);
    }
  }

  /// Streams the APK download to cacheDir/updates/zyron-update.apk and reports
  /// progress from 0.0 to 1.0.
  static Future<String> downloadApk(
    String url, {
    void Function(double progress)? onProgress,
  }) async {
    final targetPath = await _getUpdateCachePath();
    final file = File(targetPath);
    if (await file.exists()) {
      await file.delete();
    }

    final client = HttpClient()..connectionTimeout = const Duration(seconds: 15);
    try {
      final req = await client.getUrl(Uri.parse(url));
      req.followRedirects = true;
      req.maxRedirects = 6;
      final res = await req.close().timeout(const Duration(minutes: 5));
      if (res.statusCode != 200) {
        throw Exception('Download failed (HTTP ${res.statusCode}).');
      }

      final total = res.contentLength;
      var received = 0;
      final sink = file.openWrite();
      try {
        await for (final chunk in res) {
          sink.add(chunk);
          received += chunk.length;
          if (total > 0 && onProgress != null) {
            onProgress((received / total).clamp(0.0, 1.0));
          }
        }
      } finally {
        await sink.close();
      }
      onProgress?.call(1.0);
      return targetPath;
    } finally {
      client.close(force: true);
    }
  }

  static Future<void> installApk(String filePath) async {
    await _channel.invokeMethod<void>('installApk', {'path': filePath});
  }
}

import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

/// Encrypted session storage backed by Android Keystore (EncryptedSharedPreferences).
class SecureSessionStorage extends LocalStorage {
  static const _storage = FlutterSecureStorage(
    aOptions: AndroidOptions(
      encryptedSharedPreferences: true,
      resetOnError: true,
    ),
  );

  @override
  Future<void> initialize() async {}

  @override
  Future<bool> hasAccessToken() async =>
      (await _storage.read(key: supabasePersistSessionKey)) != null;

  @override
  Future<String?> accessToken() async =>
      _storage.read(key: supabasePersistSessionKey);

  @override
  Future<void> persistSession(String persistSessionString) async =>
      _storage.write(key: supabasePersistSessionKey, value: persistSessionString);

  @override
  Future<void> removePersistedSession() async =>
      _storage.delete(key: supabasePersistSessionKey);
}

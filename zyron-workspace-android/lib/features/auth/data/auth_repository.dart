import 'dart:async';
import 'dart:io';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../../../core/errors/app_failure.dart';

final supabaseClientProvider = Provider<SupabaseClient>((ref) {
  return Supabase.instance.client;
});

abstract class AuthRepository {
  User? get currentUser;
  Stream<AuthState> get onAuthStateChange;
  Future<User> signInWithPassword({required String email, required String password});
  Future<void> signOut();
}

class SupabaseAuthRepository implements AuthRepository {
  final SupabaseClient _client;
  const SupabaseAuthRepository(this._client);

  @override
  User? get currentUser => _client.auth.currentUser;

  @override
  Stream<AuthState> get onAuthStateChange => _client.auth.onAuthStateChange;

  @override
  Future<User> signInWithPassword({
    required String email,
    required String password,
  }) async {
    try {
      final res = await _client.auth
          .signInWithPassword(email: email.trim(), password: password)
          .timeout(const Duration(seconds: 15));
      final user = res.user;
      if (user == null) {
        throw const AuthFailure('Invalid email or password.');
      }
      return user;
    } on AuthException catch (e) {
      if (e.statusCode == '429') {
        throw const AuthFailure('Too many attempts. Please wait a moment and try again.', code: '429');
      }
      throw AuthFailure('Invalid email or password.', code: e.statusCode);
    } on TimeoutException {
      throw const NetworkFailure('Sign-in timed out. Check your connection.');
    } on SocketException {
      throw const NetworkFailure('No internet connection.');
    } on AppFailure {
      rethrow;
    }
  }

  @override
  Future<void> signOut() async {
    await _client.auth.signOut(scope: SignOutScope.local);
  }
}

final authRepositoryProvider = Provider<AuthRepository>((ref) {
  return SupabaseAuthRepository(ref.watch(supabaseClientProvider));
});

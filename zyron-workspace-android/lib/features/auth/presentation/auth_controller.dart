import 'dart:async';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../../../core/errors/app_failure.dart';
import '../data/auth_repository.dart';

sealed class AuthSessionState {
  const AuthSessionState();
}

final class AuthUnauthenticated extends AuthSessionState {
  const AuthUnauthenticated();
}

final class AuthAuthenticated extends AuthSessionState {
  final User user;
  const AuthAuthenticated(this.user);

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is AuthAuthenticated && other.user.id == user.id;

  @override
  int get hashCode => user.id.hashCode;
}

class AuthController extends Notifier<AuthSessionState> {
  StreamSubscription<AuthState>? _sub;

  @override
  AuthSessionState build() {
    final repo = ref.watch(authRepositoryProvider);
    _sub?.cancel();
    _sub = repo.onAuthStateChange.listen((authState) {
      final u = authState.session?.user;
      if (u != null && _isAllowedAdmin(u)) {
        state = AuthAuthenticated(u);
      } else {
        state = const AuthUnauthenticated();
      }
    });
    ref.onDispose(() => _sub?.cancel());

    final current = repo.currentUser;
    if (current != null && _isAllowedAdmin(current)) {
      return AuthAuthenticated(current);
    }
    return const AuthUnauthenticated();
  }

  bool _isAllowedAdmin(User user) {
    final role = user.appMetadata['role']?.toString();
    return role == null || role == 'admin';
  }

  Future<void> signIn({required String email, required String password}) async {
    final repo = ref.read(authRepositoryProvider);
    final user = await repo.signInWithPassword(email: email, password: password);
    if (!_isAllowedAdmin(user)) {
      await repo.signOut();
      throw const ForbiddenRlsFailure('Account is not authorized for ZYRON Workspace.');
    }
    state = AuthAuthenticated(user);
  }

  Future<void> signOut() async {
    try {
      await ref.read(authRepositoryProvider).signOut();
    } catch (_) {
      // Clear local auth state even if remote sign-out fails offline.
    } finally {
      state = const AuthUnauthenticated();
    }
  }
}

final authControllerProvider = NotifierProvider<AuthController, AuthSessionState>(
  AuthController.new,
);

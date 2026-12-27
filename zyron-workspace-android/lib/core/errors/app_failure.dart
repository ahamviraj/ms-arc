/// Typed domain failures mapped from Supabase Auth, PostgREST, and network errors.
sealed class AppFailure implements Exception {
  final String userMessage;
  final String? code;

  const AppFailure(this.userMessage, {this.code});
}

final class AuthFailure extends AppFailure {
  const AuthFailure(super.userMessage, {super.code});
}

final class UnauthorizedFailure extends AppFailure {
  const UnauthorizedFailure(super.userMessage, {super.code});
}

final class ForbiddenRlsFailure extends AppFailure {
  const ForbiddenRlsFailure(super.userMessage, {super.code});
}

final class NetworkFailure extends AppFailure {
  const NetworkFailure(super.userMessage, {super.code});
}

final class ValidationFailure extends AppFailure {
  const ValidationFailure(super.userMessage, {super.code});
}

final class UnknownFailure extends AppFailure {
  const UnknownFailure(super.userMessage, {super.code});
}

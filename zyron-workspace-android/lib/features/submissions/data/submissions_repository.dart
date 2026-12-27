import 'dart:async';
import 'dart:io';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../../../core/errors/app_failure.dart';
import '../../auth/data/auth_repository.dart';
import '../../auth/presentation/auth_controller.dart';
import '../domain/hackathon_registration.dart';
import '../domain/onboarding_application.dart';

class SubmissionsRepository {
  final SupabaseClient _client;
  const SubmissionsRepository(this._client);

  Future<List<HackathonRegistration>> fetchHackathonRegistrations() async {
    try {
      final rows = await _client
          .from('zyron_hackathon_registrations')
          .select()
          .order('created_at', ascending: false)
          .range(0, 499)
          .timeout(const Duration(seconds: 15));
      return (rows as List<dynamic>)
          .map((e) => HackathonRegistration.fromJson(e as Map<String, dynamic>))
          .toList(growable: false);
    } on PostgrestException catch (e) {
      if (e.code == '42501') {
        throw const ForbiddenRlsFailure('Your account lacks permission to read submissions.');
      }
      if (e.code == 'PGRST301') {
        throw const UnauthorizedFailure('Session expired. Please sign in again.');
      }
      throw UnknownFailure('Could not load submissions right now.', code: e.code);
    } on TimeoutException {
      throw const NetworkFailure('Request timed out. Pull down to retry.');
    } on SocketException {
      throw const NetworkFailure('No internet connection. Pull down to retry.');
    } on FormatException {
      throw const UnknownFailure('Received unexpected submission format.');
    } on TypeError {
      throw const UnknownFailure('Received unexpected submission format.');
    }
  }

  Future<void> updateFeePaid({required String id, required bool feePaid}) async {
    try {
      await _client
          .from('zyron_hackathon_registrations')
          .update({'fee_paid': feePaid})
          .eq('id', id)
          .timeout(const Duration(seconds: 15));
    } on PostgrestException catch (e) {
      if (e.code == '42501') {
        throw const ForbiddenRlsFailure('Your account lacks permission to update payment status.');
      }
      if (e.code == 'PGRST301') {
        throw const UnauthorizedFailure('Session expired. Please sign in again.');
      }
      throw UnknownFailure('Could not update payment status.', code: e.code);
    } on TimeoutException {
      throw const NetworkFailure('Request timed out. Please try again.');
    } on SocketException {
      throw const NetworkFailure('No internet connection. Please try again.');
    }
  }

  Future<List<OnboardingApplication>> fetchOnboardingApplications() async {
    try {
      final rows = await _client
          .from('zyron_onboarding_applications')
          .select()
          .order('created_at', ascending: false)
          .range(0, 499)
          .timeout(const Duration(seconds: 15));
      return (rows as List<dynamic>)
          .map((e) => OnboardingApplication.fromJson(e as Map<String, dynamic>))
          .toList(growable: false);
    } on PostgrestException catch (e) {
      if (e.code == '42501') {
        throw const ForbiddenRlsFailure('Your account lacks permission to read applications.');
      }
      if (e.code == 'PGRST301') {
        throw const UnauthorizedFailure('Session expired. Please sign in again.');
      }
      throw UnknownFailure('Could not load applications right now.', code: e.code);
    } on TimeoutException {
      throw const NetworkFailure('Request timed out. Pull down to retry.');
    } on SocketException {
      throw const NetworkFailure('No internet connection. Pull down to retry.');
    } on FormatException {
      throw const UnknownFailure('Received unexpected application format.');
    } on TypeError {
      throw const UnknownFailure('Received unexpected application format.');
    }
  }
}

final submissionsRepositoryProvider = Provider<SubmissionsRepository>((ref) {
  return SubmissionsRepository(ref.watch(supabaseClientProvider));
});

final hackathonFeedProvider = FutureProvider.autoDispose<List<HackathonRegistration>>((ref) async {
  final auth = ref.watch(authControllerProvider);
  if (auth is! AuthAuthenticated) return const [];
  try {
    return await ref.watch(submissionsRepositoryProvider).fetchHackathonRegistrations();
  } on UnauthorizedFailure {
    await ref.read(authControllerProvider.notifier).signOut();
    rethrow;
  }
});

final onboardingFeedProvider = FutureProvider.autoDispose<List<OnboardingApplication>>((ref) async {
  final auth = ref.watch(authControllerProvider);
  if (auth is! AuthAuthenticated) return const [];
  try {
    return await ref.watch(submissionsRepositoryProvider).fetchOnboardingApplications();
  } on UnauthorizedFailure {
    await ref.read(authControllerProvider.notifier).signOut();
    rethrow;
  }
});

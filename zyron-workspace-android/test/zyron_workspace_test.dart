import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:zyron_workspace/core/theme/swiss_colors.dart';
import 'package:zyron_workspace/core/theme/swiss_theme.dart';
import 'package:zyron_workspace/features/auth/presentation/login_screen.dart';
import 'package:zyron_workspace/features/submissions/domain/hackathon_registration.dart';
import 'package:zyron_workspace/features/submissions/domain/onboarding_application.dart';

void main() {
  test('SwissColors tokens match docs/COLORS.md light and dark values', () {
    expect(SwissColors.light.bg, const Color(0xFFFAF9F6));
    expect(SwissColors.light.ink, const Color(0xFF0F172A));
    expect(SwissColors.light.purple, const Color(0xFF6D28D9));
    expect(SwissColors.dark.bg, const Color(0xFF090B10));
    expect(SwissColors.dark.panel, const Color(0xFF111520));
    expect(SwissColors.dark.border, const Color(0xFF334155));
    expect(SwissColors.dark.shadowHover, const Color(0xFF7C3AED));
  });

  test('HackathonRegistration.fromJson handles nullable fields & PS categories', () {
    final reg = HackathonRegistration.fromJson({
      'id': 'uuid-1',
      'created_at': '2026-12-27T10:58:11.524447+00',
      'team_name': 'AKIHSNAV',
      'problem_statement': 'Custom PS: Neighborhood outage tracker',
      'member1_name': 'VIRAJ DAYAL',
      'member1_age': null,
      'member1_gender': null,
      'member1_email': 'viraj@example.com',
      'member1_phone': '9999999999',
      'member1_school': 'ABC School',
      'member1_grade': '11th Grade',
      'member1_portfolio': null,
      'member2_name': 'Agnivesh Sharma',
      'member2_age': 17,
      'member2_gender': 'Male',
      'member2_email': 'agni@example.com',
      'member2_phone': '8888888888',
      'member2_school': 'ABC School',
      'member2_grade': '11th Grade',
      'member2_portfolio': 'https://github.com/example',
      'idea': null,
      'fee_paid': true,
    });

    expect(reg.psCategory, ProblemStatementCategory.custom);
    expect(reg.psShortLabel, 'CUSTOM PS');
    expect(reg.member1.age, isNull);
    expect(reg.member2.age, 17);
    expect(reg.feePaid, isTrue);
  });

  test('OnboardingApplication.fromJson parses text age & nullable squad fields', () {
    final app = OnboardingApplication.fromJson({
      'id': 'uuid-2',
      'created_at': '2026-12-23T07:41:52+00',
      'discord': '',
      'name': 'Shiv kumar',
      'age': '19',
      'city': 'Ghaziabad',
      'email': 'shiv@example.com',
      'mobile': '',
      'college': 'SDGI Global University',
      'course': 'B.Tech',
      'stream': 'CSE',
      'hobbies': 'Coding',
      'note': 'Excited to join',
      'track': 'Tech',
      'team': 'Zyron Arc',
      'why_join': null,
      'team_job': null,
    });

    expect(app.age, '19');
    expect(app.discord, 'Not provided');
    expect(app.mobile, 'Not provided');
    expect(app.whyJoin, isNull);
  });

  testWidgets('LoginScreen validates empty form and displays ZYRON WORKSPACE', (tester) async {
    await tester.pumpWidget(
      ProviderScope(
        child: MaterialApp(
          theme: buildSwissTheme(Brightness.light),
          home: const LoginScreen(),
        ),
      ),
    );

    expect(find.text('STAFF WORKSPACE • AUTH REQUIRED'), findsOneWidget);
    expect(find.textContaining('WORKSPACE'), findsAtLeastNWidgets(1));
    await tester.tap(find.text('Sign In to Workspace →'));
    await tester.pump();
    expect(find.text('Enter a valid email address.'), findsOneWidget);
  });
}

import 'package:flutter/foundation.dart';

@immutable
class OnboardingApplication {
  final String id;
  final DateTime createdAt;
  final String discord;
  final String name;
  final String age;
  final String city;
  final String email;
  final String mobile;
  final String college;
  final String course;
  final String stream;
  final String hobbies;
  final String note;
  final String track;
  final String team;
  final String? whyJoin;
  final String? teamJob;

  const OnboardingApplication({
    required this.id,
    required this.createdAt,
    required this.discord,
    required this.name,
    required this.age,
    required this.city,
    required this.email,
    required this.mobile,
    required this.college,
    required this.course,
    required this.stream,
    required this.hobbies,
    required this.note,
    required this.track,
    required this.team,
    required this.whyJoin,
    required this.teamJob,
  });

  factory OnboardingApplication.fromJson(Map<String, dynamic> json) {
    String str(dynamic v, [String fallback = '']) {
      final s = v?.toString().trim();
      return (s == null || s.isEmpty) ? fallback : s;
    }
    String? optStr(dynamic v) {
      final s = v?.toString().trim();
      return (s == null || s.isEmpty) ? null : s;
    }

    final id = str(json['id']);
    if (id.isEmpty) {
      throw const FormatException('Missing application id');
    }

    return OnboardingApplication(
      id: id,
      createdAt: DateTime.tryParse(str(json['created_at'])) ?? DateTime.fromMillisecondsSinceEpoch(0, isUtc: true),
      discord: str(json['discord'], 'Not provided'),
      name: str(json['name']),
      age: str(json['age']),
      city: str(json['city']),
      email: str(json['email']),
      mobile: str(json['mobile'], 'Not provided'),
      college: str(json['college']),
      course: str(json['course']),
      stream: str(json['stream']),
      hobbies: str(json['hobbies']),
      note: str(json['note']),
      track: str(json['track']),
      team: str(json['team']),
      whyJoin: optStr(json['why_join']),
      teamJob: optStr(json['team_job']),
    );
  }
}

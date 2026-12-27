import 'package:flutter/foundation.dart';

enum ProblemStatementCategory { all, ps01, ps02, ps03, custom }

@immutable
class HackathonMember {
  final String name;
  final int? age;
  final String? gender;
  final String email;
  final String phone;
  final String school;
  final String grade;
  final String? portfolio;

  const HackathonMember({
    required this.name,
    required this.age,
    required this.gender,
    required this.email,
    required this.phone,
    required this.school,
    required this.grade,
    required this.portfolio,
  });
}

@immutable
class HackathonRegistration {
  final String id;
  final DateTime createdAt;
  final String teamName;
  final String problemStatement;
  final HackathonMember member1;
  final HackathonMember member2;
  final String? idea;
  final bool feePaid;

  const HackathonRegistration({
    required this.id,
    required this.createdAt,
    required this.teamName,
    required this.problemStatement,
    required this.member1,
    required this.member2,
    required this.idea,
    this.feePaid = false,
  });

  HackathonRegistration copyWith({bool? feePaid}) {
    return HackathonRegistration(
      id: id,
      createdAt: createdAt,
      teamName: teamName,
      problemStatement: problemStatement,
      member1: member1,
      member2: member2,
      idea: idea,
      feePaid: feePaid ?? this.feePaid,
    );
  }

  ProblemStatementCategory get psCategory {
    final v = problemStatement.trim();
    if (v == '1') return ProblemStatementCategory.ps01;
    if (v == '2') return ProblemStatementCategory.ps02;
    if (v == '3') return ProblemStatementCategory.ps03;
    return ProblemStatementCategory.custom;
  }

  String get psShortLabel {
    switch (psCategory) {
      case ProblemStatementCategory.ps01:
        return 'PS 01';
      case ProblemStatementCategory.ps02:
        return 'PS 02';
      case ProblemStatementCategory.ps03:
        return 'PS 03';
      case ProblemStatementCategory.custom:
      case ProblemStatementCategory.all:
        return 'CUSTOM PS';
    }
  }

  factory HackathonRegistration.fromJson(Map<String, dynamic> json) {
    int? parseInt(dynamic v) => v is int ? v : int.tryParse(v?.toString() ?? '');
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
      throw const FormatException('Missing registration id');
    }

    return HackathonRegistration(
      id: id,
      createdAt: DateTime.tryParse(str(json['created_at'])) ?? DateTime.fromMillisecondsSinceEpoch(0, isUtc: true),
      teamName: str(json['team_name'], 'Unnamed Team'),
      problemStatement: str(json['problem_statement']),
      member1: HackathonMember(
        name: str(json['member1_name']),
        age: parseInt(json['member1_age']),
        gender: optStr(json['member1_gender']),
        email: str(json['member1_email']),
        phone: str(json['member1_phone']),
        school: str(json['member1_school']),
        grade: str(json['member1_grade']),
        portfolio: optStr(json['member1_portfolio']),
      ),
      member2: HackathonMember(
        name: str(json['member2_name']),
        age: parseInt(json['member2_age']),
        gender: optStr(json['member2_gender']),
        email: str(json['member2_email']),
        phone: str(json['member2_phone']),
        school: str(json['member2_school']),
        grade: str(json['member2_grade']),
        portfolio: optStr(json['member2_portfolio']),
      ),
      idea: optStr(json['idea']),
      feePaid: json['fee_paid'] == true,
    );
  }
}

import 'package:flutter/material.dart';
import '../../../core/theme/badge_colors.dart';
import '../../../core/theme/swiss_colors.dart';
import '../../../core/utils/url_helper.dart';
import '../../../widgets/swiss_badge.dart';
import '../../../widgets/swiss_button.dart';
import '../domain/hackathon_registration.dart';
import '../domain/onboarding_application.dart';

void showHackathonDetailSheet(BuildContext context, HackathonRegistration item) {
  showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    useSafeArea: true,
    backgroundColor: Colors.transparent,
    builder: (_) => _DetailSheetContainer(
      child: _HackathonDetailBody(item: item),
    ),
  );
}

void showOnboardingDetailSheet(BuildContext context, OnboardingApplication item) {
  showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    useSafeArea: true,
    backgroundColor: Colors.transparent,
    builder: (_) => _DetailSheetContainer(
      child: _OnboardingDetailBody(item: item),
    ),
  );
}

class _DetailSheetContainer extends StatelessWidget {
  final Widget child;
  const _DetailSheetContainer({required this.child});

  @override
  Widget build(BuildContext context) {
    final c = context.swiss;
    return DraggableScrollableSheet(
      initialChildSize: 0.82,
      minChildSize: 0.5,
      maxChildSize: 0.96,
      expand: false,
      builder: (ctx, scrollCtrl) {
        return Container(
          decoration: BoxDecoration(
            color: c.panel,
            borderRadius: const BorderRadius.vertical(top: Radius.circular(20)),
            border: Border(
              top: BorderSide(color: c.border, width: 2.5),
              left: BorderSide(color: c.border, width: 2),
              right: BorderSide(color: c.border, width: 2),
            ),
          ),
          child: Column(
            children: [
              const SizedBox(height: 10),
              Container(
                width: 44,
                height: 5,
                decoration: BoxDecoration(
                  color: c.muted,
                  borderRadius: BorderRadius.circular(3),
                ),
              ),
              Expanded(
                child: SingleChildScrollView(
                  controller: scrollCtrl,
                  padding: EdgeInsets.fromLTRB(
                    18,
                    16,
                    18,
                    28 + MediaQuery.paddingOf(context).bottom,
                  ),
                  child: child,
                ),
              ),
            ],
          ),
        );
      },
    );
  }
}

class _HackathonDetailBody extends StatelessWidget {
  final HackathonRegistration item;
  const _HackathonDetailBody({required this.item});

  @override
  Widget build(BuildContext context) {
    final c = context.swiss;
    final (psBg, psFg) = psBadgeColors(c, item.psCategory);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Wrap(
          spacing: 8,
          runSpacing: 6,
          crossAxisAlignment: WrapCrossAlignment.center,
          children: [
            SwissBadge(
              label: item.psShortLabel,
              backgroundColor: psBg,
              foregroundColor: psFg,
            ),
            Text(
              formatIstDateTime(item.createdAt),
              style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: c.muted),
            ),
          ],
        ),
        const SizedBox(height: 10),
        Text(item.teamName, style: Theme.of(context).textTheme.headlineMedium),
        const SizedBox(height: 12),
        _InfoBlock(
          title: 'Problem Statement',
          lines: [item.problemStatement],
        ),
        const SizedBox(height: 12),
        _MemberBlock(title: 'Member 1 (Team Lead)', member: item.member1),
        const SizedBox(height: 12),
        _MemberBlock(title: 'Member 2 (Partner)', member: item.member2),
        if (item.idea != null) ...[
          const SizedBox(height: 12),
          _InfoBlock(title: 'Initial Idea / Note', lines: [item.idea!]),
        ],
      ],
    );
  }
}

class _MemberBlock extends StatelessWidget {
  final String title;
  final HackathonMember member;
  const _MemberBlock({required this.title, required this.member});

  @override
  Widget build(BuildContext context) {
    final c = context.swiss;
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: c.panelAlt,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: c.border, width: 2),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            title.toUpperCase(),
            style: TextStyle(fontSize: 10, fontWeight: FontWeight.w800, color: c.purple),
          ),
          const SizedBox(height: 6),
          Text(
            '${member.name}${member.age != null ? ' · Age ${member.age}' : ''}${member.gender != null ? ' · ${member.gender}' : ''}',
            style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w800),
          ),
          const SizedBox(height: 4),
          Text(
            '${member.school} (${member.grade})',
            style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: c.muted),
          ),
          const SizedBox(height: 4),
          Text(
            '${member.email} · ${member.phone}',
            style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600),
          ),
          const SizedBox(height: 10),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              SwissButton(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 7),
                backgroundColor: c.panel,
                foregroundColor: c.ink,
                onPressed: () => copyWithFeedback(context, member.email, 'Email'),
                child: const Text('Copy Email'),
              ),
              SwissButton(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 7),
                backgroundColor: c.panel,
                foregroundColor: c.ink,
                onPressed: () => copyWithFeedback(context, member.phone, 'Phone'),
                child: const Text('Copy Phone'),
              ),
              if (member.portfolio != null)
                SwissButton(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 7),
                  backgroundColor: c.emerald,
                  foregroundColor: c.onEmerald,
                  onPressed: () => openExternalHttpsUrl(context, member.portfolio!),
                  child: const Text('Portfolio ↗'),
                ),
            ],
          ),
        ],
      ),
    );
  }
}

class _OnboardingDetailBody extends StatelessWidget {
  final OnboardingApplication item;
  const _OnboardingDetailBody({required this.item});

  @override
  Widget build(BuildContext context) {
    final c = context.swiss;
    final (sqBg, sqFg) = squadBadgeColors(c, item.team);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Wrap(
          spacing: 8,
          runSpacing: 6,
          crossAxisAlignment: WrapCrossAlignment.center,
          children: [
            SwissBadge(
              label: item.team,
              backgroundColor: sqBg,
              foregroundColor: sqFg,
            ),
            SwissBadge(
              label: item.track,
              backgroundColor: c.panelAlt,
              foregroundColor: c.ink,
            ),
            Text(
              formatIstDateTime(item.createdAt),
              style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: c.muted),
            ),
          ],
        ),
        const SizedBox(height: 10),
        Text(item.name, style: Theme.of(context).textTheme.headlineMedium),
        const SizedBox(height: 12),
        _InfoBlock(
          title: 'Basic Info',
          lines: [
            'Age / City: ${item.age} · ${item.city}',
            'Discord: ${item.discord}',
          ],
        ),
        const SizedBox(height: 12),
        _InfoBlock(
          title: 'Academics & Hobbies',
          lines: [
            'Institution: ${item.college}',
            'Course / Stream: ${item.course} · ${item.stream}',
            'Hobbies: ${item.hobbies}',
          ],
        ),
        if (item.whyJoin != null || item.teamJob != null) ...[
          const SizedBox(height: 12),
          _InfoBlock(
            title: 'Squad Application',
            lines: [
              if (item.teamJob != null) 'Role Offered: ${item.teamJob}',
              if (item.whyJoin != null) 'Why Join: ${item.whyJoin}',
            ],
          ),
        ],
        const SizedBox(height: 12),
        _InfoBlock(title: 'Short Note', lines: [item.note]),
        const SizedBox(height: 14),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            SwissButton(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 9),
              backgroundColor: c.ink,
              foregroundColor: c.bg,
              onPressed: () => copyWithFeedback(context, item.email, 'Email'),
              child: const Text('Copy Email'),
            ),
            if (item.mobile.isNotEmpty && item.mobile != 'Not provided')
              SwissButton(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 9),
                backgroundColor: c.panel,
                foregroundColor: c.ink,
                onPressed: () => copyWithFeedback(context, item.mobile, 'Phone'),
                child: const Text('Copy Phone'),
              ),
          ],
        ),
      ],
    );
  }
}

class _InfoBlock extends StatelessWidget {
  final String title;
  final List<String> lines;
  const _InfoBlock({required this.title, required this.lines});

  @override
  Widget build(BuildContext context) {
    final c = context.swiss;
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: c.panelAlt,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: c.border, width: 2),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            title.toUpperCase(),
            style: TextStyle(fontSize: 10, fontWeight: FontWeight.w800, color: c.purple),
          ),
          const SizedBox(height: 6),
          for (final line in lines)
            Padding(
              padding: const EdgeInsets.only(bottom: 3),
              child: Text(
                line,
                style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600, height: 1.4),
              ),
            ),
        ],
      ),
    );
  }
}

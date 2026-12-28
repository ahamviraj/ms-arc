import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/config/app_env.dart';
import '../../../core/errors/app_failure.dart';
import '../../../core/theme/badge_colors.dart';
import '../../../core/theme/swiss_colors.dart';
import '../../../core/updater/update_dialog.dart';
import '../../../core/updater/update_service.dart';
import '../../../core/utils/url_helper.dart';
import '../../../widgets/swiss_badge.dart';
import '../../../widgets/swiss_button.dart';
import '../../../widgets/swiss_card.dart';
import '../../../widgets/swiss_text_field.dart';
import '../../../widgets/zyron_wordmark.dart';
import '../../auth/presentation/auth_controller.dart';
import '../../profile/presentation/profile_sheet.dart';
import '../data/submissions_repository.dart';
import '../domain/hackathon_registration.dart';
import '../domain/onboarding_application.dart';
import 'submission_detail_sheet.dart';

class SubmissionsFeedScreen extends ConsumerStatefulWidget {
  const SubmissionsFeedScreen({super.key});

  @override
  ConsumerState<SubmissionsFeedScreen> createState() => _SubmissionsFeedScreenState();
}

class _SubmissionsFeedScreenState extends ConsumerState<SubmissionsFeedScreen> {
  int _tabIndex = 0;
  final _searchCtrl = TextEditingController();
  String _query = '';
  Timer? _debounce;
  ProblemStatementCategory _psFilter = ProblemStatementCategory.all;
  String _squadFilter = 'All';

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _checkForUpdates());
  }

  Future<void> _checkForUpdates() async {
    final update = await UpdateService.checkForUpdate();
    if (!mounted || update == null) return;
    await showUpdateDialog(context, update);
  }

  @override
  void dispose() {
    _debounce?.cancel();
    _searchCtrl.dispose();
    super.dispose();
  }

  void _onSearchChanged(String val) {
    _debounce?.cancel();
    _debounce = Timer(const Duration(milliseconds: 250), () {
      if (mounted) setState(() => _query = val.trim().toLowerCase());
    });
  }

  Future<void> _signOut() async {
    await ref.read(authControllerProvider.notifier).signOut();
  }

  @override
  Widget build(BuildContext context) {
    final c = context.swiss;
    final hackathonAsync = ref.watch(hackathonFeedProvider);
    final onboardingAsync = ref.watch(onboardingFeedProvider);
    final duoCount = hackathonAsync.valueOrNull?.length ?? 0;
    final onboardCount = onboardingAsync.valueOrNull?.length ?? 0;

    return Scaffold(
      appBar: ZyronTopBar(
        flavorBadge: AppEnv.flavor,
        onProfileTap: () => showProfileSheet(context),
        onSignOut: _signOut,
      ),
      body: SafeArea(
        top: false,
        child: Column(
          children: [
            // Inverted Ticker Strip matching zyron-web
            Container(
              width: double.infinity,
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
              decoration: BoxDecoration(
                color: c.ink,
                border: Border(
                  top: BorderSide(color: c.ink, width: 2),
                  bottom: BorderSide(color: c.ink, width: 2),
                ),
              ),
              child: Text(
                '$duoCount FORGE DUOS  ✦  $onboardCount ONBOARDING APPS  ✦  ${AppEnv.flavor.toUpperCase()}',
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  color: c.bg,
                  fontSize: 11,
                  fontWeight: FontWeight.w800,
                  letterSpacing: 1.1,
                ),
              ),
            ),

            // Tabs + Search + Filter Bar
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 14, 16, 8),
              child: Column(
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: SwissButton(
                          fullWidth: true,
                          backgroundColor: _tabIndex == 0 ? c.ink : c.panel,
                          foregroundColor: _tabIndex == 0 ? c.bg : c.ink,
                          onPressed: () => setState(() => _tabIndex = 0),
                          child: Text('Forge Duos ($duoCount)'),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: SwissButton(
                          fullWidth: true,
                          backgroundColor: _tabIndex == 1 ? c.ink : c.panel,
                          foregroundColor: _tabIndex == 1 ? c.bg : c.ink,
                          onPressed: () => setState(() => _tabIndex = 1),
                          child: Text('Onboarding ($onboardCount)'),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  SwissTextField(
                    controller: _searchCtrl,
                    label: '',
                    hint: 'Search team, name, email, school, city...',
                    prefixIcon: Icon(Icons.search, color: c.muted, size: 18),
                    suffixIcon: _query.isNotEmpty
                        ? IconButton(
                            tooltip: 'Clear search',
                            onPressed: () {
                              _debounce?.cancel();
                              _searchCtrl.clear();
                              setState(() => _query = '');
                            },
                            icon: Icon(Icons.close, color: c.muted, size: 18),
                          )
                        : null,
                    onChanged: _onSearchChanged,
                  ),
                  const SizedBox(height: 10),
                  SizedBox(
                    height: 46,
                    child: _tabIndex == 0 ? _buildPsChips(c) : _buildSquadChips(c),
                  ),
                ],
              ),
            ),

            // Feed List
            Expanded(
              child: IndexedStack(
                index: _tabIndex,
                children: [
                  _buildHackathonList(hackathonAsync),
                  _buildOnboardingList(onboardingAsync),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildPsChips(SwissColors c) {
    const items = [
      (ProblemStatementCategory.all, 'All'),
      (ProblemStatementCategory.ps01, 'PS 01'),
      (ProblemStatementCategory.ps02, 'PS 02'),
      (ProblemStatementCategory.ps03, 'PS 03'),
      (ProblemStatementCategory.custom, 'Custom PS'),
    ];
    return ListView.separated(
      scrollDirection: Axis.horizontal,
      itemCount: items.length,
      separatorBuilder: (_, __) => const SizedBox(width: 8),
      itemBuilder: (_, idx) {
        final (cat, label) = items[idx];
        final active = _psFilter == cat;
        return ChoiceChip(
          label: Text(label),
          selected: active,
          onSelected: (_) => setState(() => _psFilter = cat),
          selectedColor: c.ink,
          backgroundColor: c.panel,
          labelStyle: TextStyle(
            color: active ? c.bg : c.ink,
            fontSize: 12,
            fontWeight: FontWeight.w800,
          ),
          side: BorderSide(color: c.ink, width: 2),
          showCheckmark: false,
        );
      },
    );
  }

  Widget _buildSquadChips(SwissColors c) {
    const squads = [
      'All',
      'Tech',
      'Non-Tech',
      'Zyron Arc',
      'Zyron Astra',
      'Zyron X',
      'Zyron Nexus',
      'Just here to chill & socialize',
    ];
    return ListView.separated(
      scrollDirection: Axis.horizontal,
      itemCount: squads.length,
      separatorBuilder: (_, __) => const SizedBox(width: 8),
      itemBuilder: (_, idx) {
        final sq = squads[idx];
        final active = _squadFilter == sq;
        return ChoiceChip(
          label: Text(sq == 'Just here to chill & socialize' ? 'Chill' : sq),
          selected: active,
          onSelected: (_) => setState(() => _squadFilter = sq),
          selectedColor: c.ink,
          backgroundColor: c.panel,
          labelStyle: TextStyle(
            color: active ? c.bg : c.ink,
            fontSize: 12,
            fontWeight: FontWeight.w800,
          ),
          side: BorderSide(color: c.ink, width: 2),
          showCheckmark: false,
        );
      },
    );
  }

  Widget _buildHackathonList(AsyncValue<List<HackathonRegistration>> asyncVal) {
    final c = context.swiss;
    return asyncVal.when(
      loading: () => const Center(child: CircularProgressIndicator()),
      error: (err, _) => _ErrorState(
        message: err is AppFailure ? err.userMessage : 'Could not load submissions.',
        onRetry: () => ref.invalidate(hackathonFeedProvider),
      ),
      data: (rows) {
        final filtered = rows.where((r) {
          if (_psFilter != ProblemStatementCategory.all && r.psCategory != _psFilter) {
            return false;
          }
          if (_query.isEmpty) return true;
          final hay = '${r.teamName} ${r.member1.name} ${r.member1.email} ${r.member1.school} '
                  '${r.member2.name} ${r.member2.email} ${r.member2.school} ${r.problemStatement}'
              .toLowerCase();
          return hay.contains(_query);
        }).toList(growable: false);

        if (filtered.isEmpty) {
          return _EmptyState(
            onRefresh: () => ref.refresh(hackathonFeedProvider.future),
          );
        }

        return RefreshIndicator(
          onRefresh: () => ref.refresh(hackathonFeedProvider.future),
          child: ListView.separated(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 24),
            itemCount: filtered.length,
            separatorBuilder: (_, __) => const SizedBox(height: 14),
            itemBuilder: (_, idx) {
              final item = filtered[idx];
              final (psBg, psFg) = psBadgeColors(c, item.psCategory);
              return SwissCard(
                key: ValueKey(item.id),
                onTap: () => showHackathonDetailSheet(context, item),
                child: Column(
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
                        SwissBadge(
                          label: item.feePaid ? 'FEE PAID' : 'UNPAID',
                          backgroundColor: item.feePaid ? c.emerald : c.orange,
                          foregroundColor: item.feePaid ? c.onEmerald : c.onOrange,
                        ),
                        Text(
                          formatIstDateTime(item.createdAt),
                          style: TextStyle(
                            fontSize: 11,
                            fontWeight: FontWeight.w700,
                            color: c.muted,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    Text(item.teamName, style: Theme.of(context).textTheme.titleLarge),
                    const SizedBox(height: 6),
                    Text(
                      '1. ${item.member1.name} (${item.member1.grade}) · ${item.member1.school}',
                      style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      '2. ${item.member2.name} (${item.member2.grade}) · ${item.member2.school}',
                      style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600),
                    ),
                  ],
                ),
              );
            },
          ),
        );
      },
    );
  }

  Widget _buildOnboardingList(AsyncValue<List<OnboardingApplication>> asyncVal) {
    final c = context.swiss;
    return asyncVal.when(
      loading: () => const Center(child: CircularProgressIndicator()),
      error: (err, _) => _ErrorState(
        message: err is AppFailure ? err.userMessage : 'Could not load applications.',
        onRetry: () => ref.invalidate(onboardingFeedProvider),
      ),
      data: (rows) {
        final filtered = rows.where((r) {
          if (_squadFilter != 'All') {
            if (_squadFilter == 'Tech' || _squadFilter == 'Non-Tech') {
              if (r.track != _squadFilter) return false;
            } else if (r.team != _squadFilter) {
              return false;
            }
          }
          if (_query.isEmpty) return true;
          final hay = '${r.name} ${r.email} ${r.college} ${r.city} ${r.discord} ${r.team}'
              .toLowerCase();
          return hay.contains(_query);
        }).toList(growable: false);

        if (filtered.isEmpty) {
          return _EmptyState(
            onRefresh: () => ref.refresh(onboardingFeedProvider.future),
          );
        }

        return RefreshIndicator(
          onRefresh: () => ref.refresh(onboardingFeedProvider.future),
          child: ListView.separated(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 24),
            itemCount: filtered.length,
            separatorBuilder: (_, __) => const SizedBox(height: 14),
            itemBuilder: (_, idx) {
              final item = filtered[idx];
              final (sqBg, sqFg) = squadBadgeColors(c, item.team);
              return SwissCard(
                key: ValueKey(item.id),
                onTap: () => showOnboardingDetailSheet(context, item),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Wrap(
                      spacing: 6,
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
                          style: TextStyle(
                            fontSize: 10,
                            fontWeight: FontWeight.w700,
                            color: c.muted,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    Text(item.name, style: Theme.of(context).textTheme.titleLarge),
                    const SizedBox(height: 4),
                    Text(
                      '${item.college} · ${item.city}',
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                        color: c.muted,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      'Discord: ${item.discord}',
                      style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600),
                    ),
                  ],
                ),
              );
            },
          ),
        );
      },
    );
  }
}

class _EmptyState extends StatelessWidget {
  final Future<void> Function() onRefresh;
  const _EmptyState({required this.onRefresh});

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: SwissCard(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Text('No matching submissions found.', style: TextStyle(fontWeight: FontWeight.w800)),
              const SizedBox(height: 12),
              SwissButton(onPressed: onRefresh, child: const Text('Refresh')),
            ],
          ),
        ),
      ),
    );
  }
}

class _ErrorState extends StatelessWidget {
  final String message;
  final VoidCallback onRetry;
  const _ErrorState({required this.message, required this.onRetry});

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: SwissCard(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(message, textAlign: TextAlign.center, style: const TextStyle(fontWeight: FontWeight.w700)),
              const SizedBox(height: 12),
              SwissButton(onPressed: onRetry, child: const Text('Retry')),
            ],
          ),
        ),
      ),
    );
  }
}

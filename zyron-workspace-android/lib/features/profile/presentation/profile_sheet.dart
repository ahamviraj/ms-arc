import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../../../core/config/app_env.dart';
import '../../../core/theme/swiss_colors.dart';
import '../../../core/theme/swiss_theme.dart';
import '../../../core/updater/update_dialog.dart';
import '../../../core/updater/update_service.dart';
import '../../../widgets/swiss_badge.dart';
import '../../../widgets/swiss_button.dart';
import '../../../widgets/swiss_text_field.dart';
import '../../auth/data/auth_repository.dart';
import '../../auth/presentation/auth_controller.dart';

void showProfileSheet(BuildContext context) {
  showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    useSafeArea: true,
    backgroundColor: Colors.transparent,
    builder: (_) => const _ProfileSheet(),
  );
}

class _ProfileSheet extends ConsumerStatefulWidget {
  const _ProfileSheet();

  @override
  ConsumerState<_ProfileSheet> createState() => _ProfileSheetState();
}

class _ProfileSheetState extends ConsumerState<_ProfileSheet> {
  final _nameCtrl = TextEditingController();
  bool _saving = false;
  bool _checkingUpdate = false;
  String? _feedback;

  Future<void> _checkForUpdates() async {
    setState(() {
      _checkingUpdate = true;
      _feedback = null;
    });
    try {
      final info = await UpdateService.checkForUpdate();
      if (!mounted) return;
      if (info == null) {
        setState(() => _feedback = 'You are on the latest version ✓');
        return;
      }
      Navigator.of(context).pop();
      await showUpdateDialog(context, info);
    } finally {
      if (mounted) setState(() => _checkingUpdate = false);
    }
  }

  @override
  void initState() {
    super.initState();
    final auth = ref.read(authControllerProvider);
    if (auth is AuthAuthenticated) {
      _nameCtrl.text = auth.user.userMetadata?['full_name']?.toString() ??
          auth.user.userMetadata?['display_name']?.toString() ??
          '';
    }
  }

  @override
  void dispose() {
    _nameCtrl.dispose();
    super.dispose();
  }

  Future<void> _saveName() async {
    final trimmed = _nameCtrl.text.trim();
    if (trimmed.isEmpty) {
      setState(() => _feedback = 'Display name cannot be empty.');
      return;
    }
    setState(() {
      _saving = true;
      _feedback = null;
    });
    try {
      await ref.read(supabaseClientProvider).auth.updateUser(
            UserAttributes(data: {'full_name': trimmed, 'display_name': trimmed}),
          );
      if (mounted) setState(() => _feedback = 'Profile updated ✓');
    } on AuthException {
      if (mounted) setState(() => _feedback = 'Could not update profile right now.');
    } catch (_) {
      if (mounted) setState(() => _feedback = 'Network error while updating profile.');
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final c = context.swiss;
    final auth = ref.watch(authControllerProvider);
    final isDark = ref.watch(themeControllerProvider) == ThemeMode.dark;

    if (auth is! AuthAuthenticated) {
      return const SizedBox.shrink();
    }

    final user = auth.user;
    final role = (user.appMetadata['role']?.toString() ?? 'admin').toUpperCase();
    final displayName = user.userMetadata?['full_name']?.toString() ??
        user.userMetadata?['display_name']?.toString() ??
        user.email ??
        'ZYRON Staff';
    final initial = displayName.isNotEmpty ? displayName[0].toUpperCase() : 'Z';
    final bottomInset = MediaQuery.viewInsetsOf(context).bottom + MediaQuery.paddingOf(context).bottom;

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
      padding: EdgeInsets.fromLTRB(20, 14, 20, 24 + bottomInset),
      child: SingleChildScrollView(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Center(
              child: Container(
                width: 44,
                height: 5,
                decoration: BoxDecoration(
                  color: c.muted,
                  borderRadius: BorderRadius.circular(3),
                ),
              ),
            ),
            const SizedBox(height: 16),
            Row(
              children: [
                Container(
                  width: 52,
                  height: 52,
                  decoration: BoxDecoration(
                    color: c.purple,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: c.ink, width: 2),
                  ),
                  alignment: Alignment.center,
                  child: Text(
                    initial,
                    style: Theme.of(context).textTheme.headlineMedium?.copyWith(
                          color: c.onPurple,
                        ),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        displayName,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: Theme.of(context).textTheme.titleLarge,
                      ),
                      const SizedBox(height: 2),
                      Text(
                        user.email ?? '',
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w600,
                          color: c.muted,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 14),
            Wrap(
              spacing: 8,
              runSpacing: 6,
              children: [
                SwissBadge(
                  label: role,
                  backgroundColor: c.purple,
                  foregroundColor: c.onPurple,
                ),
                SwissBadge(
                  label: 'FLAVOR: ${AppEnv.flavor.toUpperCase()}',
                  backgroundColor: c.emerald,
                  foregroundColor: c.onEmerald,
                ),
              ],
            ),
            const SizedBox(height: 18),
            Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: c.panelAlt,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: c.border, width: 2),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  SwissTextField(
                    controller: _nameCtrl,
                    label: 'Display Name',
                    hint: 'Your name',
                  ),
                  if (_feedback != null) ...[
                    const SizedBox(height: 8),
                    Text(
                      _feedback!,
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w700,
                        color: _feedback!.contains('✓') ? c.emerald : Theme.of(context).colorScheme.error,
                      ),
                    ),
                  ],
                  const SizedBox(height: 12),
                  SwissButton(
                    fullWidth: true,
                    backgroundColor: c.ink,
                    foregroundColor: c.bg,
                    onPressed: _saving ? null : _saveName,
                    child: Text(_saving ? 'Saving...' : 'Save Profile'),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 14),
            SwissButton(
              fullWidth: true,
              backgroundColor: c.emerald,
              foregroundColor: c.onEmerald,
              onPressed: _checkingUpdate ? null : _checkForUpdates,
              child: Text(_checkingUpdate ? 'Checking for Updates...' : 'Check for Updates'),
            ),
            const SizedBox(height: 10),
            Row(
              children: [
                Expanded(
                  child: SwissButton(
                    fullWidth: true,
                    backgroundColor: c.panel,
                    foregroundColor: c.ink,
                    onPressed: () => ref.read(themeControllerProvider.notifier).toggle(),
                    child: Text(isDark ? 'Light Mode' : 'Dark Mode'),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: SwissButton(
                    fullWidth: true,
                    backgroundColor: c.purple,
                    foregroundColor: c.onPurple,
                    onPressed: () async {
                      Navigator.of(context).pop();
                      await ref.read(authControllerProvider.notifier).signOut();
                    },
                    child: const Text('Sign Out'),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

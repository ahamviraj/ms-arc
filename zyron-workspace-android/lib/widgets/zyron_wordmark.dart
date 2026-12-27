import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../core/theme/swiss_colors.dart';
import '../core/theme/swiss_theme.dart';
import 'swiss_button.dart';

/// Sticky header bar matching WorkspaceShell.tsx on zyron-web.
class ZyronTopBar extends ConsumerWidget implements PreferredSizeWidget {
  final VoidCallback? onSignOut;
  final String? flavorBadge;

  const ZyronTopBar({super.key, this.onSignOut, this.flavorBadge});

  @override
  Size get preferredSize => const Size.fromHeight(72);

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final c = context.swiss;
    final themeMode = ref.watch(themeControllerProvider);
    final isDark = themeMode == ThemeMode.dark;

    return Container(
      decoration: BoxDecoration(
        color: c.bg,
        border: Border(bottom: BorderSide(color: c.ink, width: 2)),
      ),
      child: SafeArea(
        bottom: false,
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
          child: Row(
            children: [
              Container(
                width: 30,
                height: 30,
                decoration: BoxDecoration(
                  color: c.purple,
                  borderRadius: BorderRadius.circular(6),
                  border: Border.all(color: c.ink, width: 2),
                ),
                alignment: Alignment.center,
                child: Text(
                  'Z',
                  style: Theme.of(context).textTheme.titleMedium?.copyWith(
                        color: Colors.white,
                        fontWeight: FontWeight.w900,
                      ),
                ),
              ),
              const SizedBox(width: 8),
              Text.rich(
                TextSpan(
                  style: Theme.of(context).textTheme.titleLarge?.copyWith(
                        fontWeight: FontWeight.w900,
                      ),
                  children: [
                    TextSpan(text: 'ZY', style: TextStyle(color: c.ink)),
                    TextSpan(text: 'RON', style: TextStyle(color: c.purple)),
                  ],
                ),
              ),
              if (flavorBadge != null) ...[
                const SizedBox(width: 8),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                  decoration: BoxDecoration(
                    color: c.panelAlt,
                    borderRadius: BorderRadius.circular(5),
                    border: Border.all(color: c.ink, width: 2),
                  ),
                  child: Text(
                    flavorBadge!.toUpperCase(),
                    style: TextStyle(
                      fontSize: 9,
                      fontWeight: FontWeight.w800,
                      color: c.muted,
                    ),
                  ),
                ),
              ],
              const Spacer(),
              Tooltip(
                message: isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode',
                child: SwissButton(
                  padding: const EdgeInsets.all(10),
                  backgroundColor: c.panel,
                  foregroundColor: c.ink,
                  onPressed: () => ref.read(themeControllerProvider.notifier).toggle(),
                  child: Icon(
                    isDark ? Icons.light_mode_rounded : Icons.dark_mode_rounded,
                    size: 18,
                    color: c.ink,
                  ),
                ),
              ),
              if (onSignOut != null) ...[
                const SizedBox(width: 8),
                SwissButton(
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                  backgroundColor: c.purple,
                  foregroundColor: c.onPurple,
                  onPressed: onSignOut,
                  child: const Text('Sign Out'),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}

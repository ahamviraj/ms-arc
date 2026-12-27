import 'package:flutter/material.dart';

/// Exact color tokens from docs/COLORS.md (Light: #FAF9F6, Dark: #090B10).
@immutable
class SwissColors extends ThemeExtension<SwissColors> {
  final Color bg;
  final Color panel;
  final Color panelAlt;
  final Color ink;
  final Color border;
  final Color shadow;
  final Color shadowHover;
  final Color muted;
  final Color purple;
  final Color emerald;
  final Color orange;
  final Color onPurple;
  final Color onEmerald;
  final Color onOrange;

  const SwissColors({
    required this.bg,
    required this.panel,
    required this.panelAlt,
    required this.ink,
    required this.border,
    required this.shadow,
    required this.shadowHover,
    required this.muted,
    required this.purple,
    required this.emerald,
    required this.orange,
    this.onPurple = const Color(0xFFFFFFFF),
    this.onEmerald = const Color(0xFF020617),
    this.onOrange = const Color(0xFF020617),
  });

  static const light = SwissColors(
    bg: Color(0xFFFAF9F6),
    panel: Color(0xFFFFFFFF),
    panelAlt: Color(0xFFF1EFE9),
    ink: Color(0xFF0F172A),
    border: Color(0xFF0F172A),
    shadow: Color(0xFF0F172A),
    shadowHover: Color(0xFF0F172A),
    muted: Color(0xFF475569),
    purple: Color(0xFF6D28D9),
    emerald: Color(0xFF10B981),
    orange: Color(0xFFF97316),
  );

  static const dark = SwissColors(
    bg: Color(0xFF090B10),
    panel: Color(0xFF111520),
    panelAlt: Color(0xFF181E2E),
    ink: Color(0xFFF4F4F5),
    border: Color(0xFF334155),
    shadow: Color(0xFF000000),
    shadowHover: Color(0xFF7C3AED),
    muted: Color(0xFF94A3B8),
    purple: Color(0xFF8B5CF6),
    emerald: Color(0xFF34D399),
    orange: Color(0xFFFB923C),
  );

  @override
  SwissColors copyWith({
    Color? bg,
    Color? panel,
    Color? panelAlt,
    Color? ink,
    Color? border,
    Color? shadow,
    Color? shadowHover,
    Color? muted,
    Color? purple,
    Color? emerald,
    Color? orange,
    Color? onPurple,
    Color? onEmerald,
    Color? onOrange,
  }) {
    return SwissColors(
      bg: bg ?? this.bg,
      panel: panel ?? this.panel,
      panelAlt: panelAlt ?? this.panelAlt,
      ink: ink ?? this.ink,
      border: border ?? this.border,
      shadow: shadow ?? this.shadow,
      shadowHover: shadowHover ?? this.shadowHover,
      muted: muted ?? this.muted,
      purple: purple ?? this.purple,
      emerald: emerald ?? this.emerald,
      orange: orange ?? this.orange,
      onPurple: onPurple ?? this.onPurple,
      onEmerald: onEmerald ?? this.onEmerald,
      onOrange: onOrange ?? this.onOrange,
    );
  }

  @override
  SwissColors lerp(covariant ThemeExtension<SwissColors>? other, double t) {
    if (other is! SwissColors) return this;
    return SwissColors(
      bg: Color.lerp(bg, other.bg, t)!,
      panel: Color.lerp(panel, other.panel, t)!,
      panelAlt: Color.lerp(panelAlt, other.panelAlt, t)!,
      ink: Color.lerp(ink, other.ink, t)!,
      border: Color.lerp(border, other.border, t)!,
      shadow: Color.lerp(shadow, other.shadow, t)!,
      shadowHover: Color.lerp(shadowHover, other.shadowHover, t)!,
      muted: Color.lerp(muted, other.muted, t)!,
      purple: Color.lerp(purple, other.purple, t)!,
      emerald: Color.lerp(emerald, other.emerald, t)!,
      orange: Color.lerp(orange, other.orange, t)!,
      onPurple: Color.lerp(onPurple, other.onPurple, t)!,
      onEmerald: Color.lerp(onEmerald, other.onEmerald, t)!,
      onOrange: Color.lerp(onOrange, other.onOrange, t)!,
    );
  }
}

extension SwissThemeContext on BuildContext {
  SwissColors get swiss => Theme.of(this).extension<SwissColors>() ?? SwissColors.light;
}

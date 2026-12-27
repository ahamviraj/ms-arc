import 'package:flutter/material.dart';
import '../core/theme/swiss_colors.dart';
import '../core/theme/swiss_theme.dart';

/// Tactile button matching `.swiss-btn` in globals.css with 48dp minimum touch target.
class SwissButton extends StatefulWidget {
  final Widget child;
  final VoidCallback? onPressed;
  final Color? backgroundColor;
  final Color? foregroundColor;
  final EdgeInsetsGeometry padding;
  final bool fullWidth;

  const SwissButton({
    super.key,
    required this.child,
    required this.onPressed,
    this.backgroundColor,
    this.foregroundColor,
    this.padding = const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
    this.fullWidth = false,
  });

  @override
  State<SwissButton> createState() => _SwissButtonState();
}

class _SwissButtonState extends State<SwissButton> {
  bool _pressed = false;

  @override
  Widget build(BuildContext context) {
    final c = context.swiss;
    final enabled = widget.onPressed != null;
    final baseBg = widget.backgroundColor ?? c.ink;
    final bg = enabled ? baseBg : Color.lerp(baseBg, c.panel, 0.45)!;
    final fg = widget.foregroundColor ?? c.bg;
    final disableAnim = MediaQuery.disableAnimationsOf(context);

    final box = AnimatedContainer(
      duration: disableAnim ? Duration.zero : SwissMotion.fast,
      curve: SwissMotion.ease,
      constraints: const BoxConstraints(minWidth: 48, minHeight: 48),
      transform: Matrix4.translationValues(
        _pressed && enabled && !disableAnim ? 2 : 0,
        _pressed && enabled && !disableAnim ? 2 : 0,
        0,
      ),
      padding: widget.padding,
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: c.border, width: 2),
        boxShadow: [
          BoxShadow(
            color: c.shadow,
            offset: _pressed && enabled ? const Offset(1, 1) : const Offset(3, 3),
            blurRadius: 0,
          ),
        ],
      ),
      child: DefaultTextStyle.merge(
        style: TextStyle(
          color: fg,
          fontWeight: FontWeight.w800,
          fontSize: 13,
        ),
        child: IconTheme.merge(
          data: IconThemeData(color: fg, size: 16),
          child: Center(widthFactor: widget.fullWidth ? null : 1, child: widget.child),
        ),
      ),
    );

    return Semantics(
      button: true,
      enabled: enabled,
      onTap: widget.onPressed,
      child: GestureDetector(
        onTap: widget.onPressed,
        onTapDown: enabled ? (_) => setState(() => _pressed = true) : null,
        onTapCancel: enabled ? () => setState(() => _pressed = false) : null,
        onTapUp: enabled ? (_) => setState(() => _pressed = false) : null,
        child: widget.fullWidth ? SizedBox(width: double.infinity, child: box) : box,
      ),
    );
  }
}

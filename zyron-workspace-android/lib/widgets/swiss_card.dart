import 'package:flutter/material.dart';
import '../core/theme/swiss_colors.dart';
import '../core/theme/swiss_theme.dart';

/// Tactile Swiss Neo-Brutalist card matching `.swiss-card` in globals.css.
class SwissCard extends StatefulWidget {
  final Widget child;
  final VoidCallback? onTap;
  final EdgeInsetsGeometry padding;
  final Color? backgroundColor;
  final double borderRadius;

  const SwissCard({
    super.key,
    required this.child,
    this.onTap,
    this.padding = const EdgeInsets.all(16),
    this.backgroundColor,
    this.borderRadius = 16,
  });

  @override
  State<SwissCard> createState() => _SwissCardState();
}

class _SwissCardState extends State<SwissCard> {
  bool _pressed = false;

  @override
  Widget build(BuildContext context) {
    final c = context.swiss;
    final disableAnim = MediaQuery.disableAnimationsOf(context);
    final shadowOffset = _pressed ? const Offset(8, 8) : const Offset(5, 5);
    final translateY = _pressed && !disableAnim ? -3.0 : 0.0;

    final card = AnimatedContainer(
      duration: disableAnim ? Duration.zero : SwissMotion.medium,
      curve: SwissMotion.ease,
      transform: Matrix4.translationValues(0, translateY, 0),
      padding: widget.padding,
      decoration: BoxDecoration(
        color: widget.backgroundColor ?? c.panel,
        borderRadius: BorderRadius.circular(widget.borderRadius),
        border: Border.all(color: c.border, width: 2),
        boxShadow: [
          BoxShadow(
            color: _pressed ? c.shadowHover : c.shadow,
            offset: shadowOffset,
            blurRadius: 0,
          ),
        ],
      ),
      child: widget.child,
    );

    if (widget.onTap == null) return card;

    return Semantics(
      button: true,
      onTap: widget.onTap,
      child: GestureDetector(
        onTap: widget.onTap,
        onTapDown: (_) => setState(() => _pressed = true),
        onTapCancel: () => setState(() => _pressed = false),
        onTapUp: (_) => setState(() => _pressed = false),
        child: card,
      ),
    );
  }
}

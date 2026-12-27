import 'package:flutter/material.dart';
import '../../features/submissions/domain/hackathon_registration.dart';
import 'swiss_colors.dart';

/// Exact semantic badge pairings from docs/COLORS.md §2 & §3.
(Color bg, Color fg) psBadgeColors(SwissColors c, ProblemStatementCategory cat) {
  switch (cat) {
    case ProblemStatementCategory.ps01:
      return (c.purple, c.onPurple);
    case ProblemStatementCategory.ps02:
      return (c.emerald, c.onEmerald);
    case ProblemStatementCategory.ps03:
      return (c.orange, c.onOrange);
    case ProblemStatementCategory.custom:
    case ProblemStatementCategory.all:
      return (c.ink, c.bg);
  }
}

(Color bg, Color fg) squadBadgeColors(SwissColors c, String team) {
  if (team == 'Zyron Arc') return (c.purple, c.onPurple);
  if (team == 'Zyron Astra') return (c.emerald, c.onEmerald);
  if (team == 'Zyron X') return (c.orange, c.onOrange);
  if (team == 'Zyron Nexus') return (c.panel, c.ink);
  return (c.panelAlt, c.ink);
}

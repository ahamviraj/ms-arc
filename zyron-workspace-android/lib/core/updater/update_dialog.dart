import 'package:flutter/material.dart';
import '../../widgets/swiss_badge.dart';
import '../../widgets/swiss_button.dart';
import '../theme/swiss_colors.dart';
import 'update_service.dart';

Future<void> showUpdateDialog(BuildContext context, AppUpdateInfo info) {
  return showDialog<void>(
    context: context,
    barrierDismissible: !info.mandatory,
    builder: (_) => _UpdateDialog(info: info),
  );
}

class _UpdateDialog extends StatefulWidget {
  final AppUpdateInfo info;
  const _UpdateDialog({required this.info});

  @override
  State<_UpdateDialog> createState() => _UpdateDialogState();
}

class _UpdateDialogState extends State<_UpdateDialog> {
  bool _downloading = false;
  double _progress = 0.0;
  String? _error;
  bool _needsPermission = false;

  Future<void> _startUpdate() async {
    setState(() {
      _error = null;
      _needsPermission = false;
    });

    try {
      final allowed = await UpdateService.canRequestPackageInstalls();
      if (!allowed) {
        setState(() => _needsPermission = true);
        await UpdateService.openInstallPermissionSettings();
        return;
      }

      setState(() {
        _downloading = true;
        _progress = 0.0;
      });

      final path = await UpdateService.downloadApk(
        widget.info.apkUrl,
        onProgress: (p) {
          if (mounted) setState(() => _progress = p);
        },
      );

      if (!mounted) return;
      setState(() => _downloading = false);
      await UpdateService.installApk(path);
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _downloading = false;
        _error = e.toString().replaceFirst('Exception: ', '');
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final c = context.swiss;
    final pct = (_progress * 100).round();

    return PopScope(
      canPop: !widget.info.mandatory && !_downloading,
      child: Dialog(
        backgroundColor: c.panel,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(18),
          side: BorderSide(color: c.border, width: 2.5),
        ),
        child: Padding(
          padding: const EdgeInsets.all(20),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Wrap(
                spacing: 8,
                runSpacing: 6,
                children: [
                  SwissBadge(
                    label: 'UPDATE AVAILABLE',
                    backgroundColor: c.emerald,
                    foregroundColor: c.onEmerald,
                  ),
                  SwissBadge(
                    label: 'v${widget.info.versionName}',
                    backgroundColor: c.purple,
                    foregroundColor: c.onPurple,
                  ),
                ],
              ),
              const SizedBox(height: 12),
              Text(
                'New Version Ready',
                style: Theme.of(context).textTheme.titleLarge,
              ),
              const SizedBox(height: 8),
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: c.panelAlt,
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: c.border, width: 2),
                ),
                child: Text(
                  widget.info.releaseNotes,
                  style: const TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600, height: 1.4),
                ),
              ),
              const SizedBox(height: 10),
              Text(
                'Installs directly over your current app — your login session stays intact.',
                style: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w600, color: c.muted),
              ),
              if (_downloading) ...[
                const SizedBox(height: 14),
                LinearProgressIndicator(
                  value: _progress > 0 ? _progress : null,
                  minHeight: 8,
                  backgroundColor: c.panelAlt,
                  color: c.emerald,
                ),
                const SizedBox(height: 6),
                Text(
                  'Downloading update... $pct%',
                  style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w800),
                ),
              ],
              if (_needsPermission) ...[
                const SizedBox(height: 10),
                Text(
                  'Allow "Install unknown apps" for Zyron Workspace, then tap Update Now again.',
                  style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: c.purple),
                ),
              ],
              if (_error != null) ...[
                const SizedBox(height: 10),
                Text(
                  _error!,
                  style: TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.w700,
                    color: Theme.of(context).colorScheme.error,
                  ),
                ),
              ],
              const SizedBox(height: 16),
              Row(
                children: [
                  if (!widget.info.mandatory) ...[
                    Expanded(
                      child: SwissButton(
                        fullWidth: true,
                        backgroundColor: c.panel,
                        foregroundColor: c.ink,
                        onPressed: _downloading ? null : () => Navigator.of(context).pop(),
                        child: const Text('Later'),
                      ),
                    ),
                    const SizedBox(width: 10),
                  ],
                  Expanded(
                    child: SwissButton(
                      fullWidth: true,
                      backgroundColor: c.emerald,
                      foregroundColor: c.onEmerald,
                      onPressed: _downloading ? null : _startUpdate,
                      child: Text(_downloading ? 'Updating...' : 'Update Now'),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}

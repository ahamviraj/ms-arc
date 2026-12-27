import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../core/config/app_env.dart';
import '../../../core/errors/app_failure.dart';
import '../../../core/theme/swiss_colors.dart';
import '../../../widgets/swiss_badge.dart';
import '../../../widgets/swiss_button.dart';
import '../../../widgets/swiss_card.dart';
import '../../../widgets/swiss_text_field.dart';
import '../../../widgets/zyron_wordmark.dart';
import 'auth_controller.dart';

class LoginScreen extends ConsumerStatefulWidget {
  const LoginScreen({super.key});

  @override
  ConsumerState<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends ConsumerState<LoginScreen> {
  final _formKey = GlobalKey<FormState>();
  final _emailCtrl = TextEditingController();
  final _passCtrl = TextEditingController();
  bool _obscure = true;
  bool _loading = false;
  String? _errorMsg;

  @override
  void dispose() {
    _emailCtrl.dispose();
    _passCtrl.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (!(_formKey.currentState?.validate() ?? false)) return;
    setState(() {
      _loading = true;
      _errorMsg = null;
    });
    try {
      await ref.read(authControllerProvider.notifier).signIn(
            email: _emailCtrl.text,
            password: _passCtrl.text,
          );
    } on AppFailure catch (f) {
      if (mounted) setState(() => _errorMsg = f.userMessage);
    } catch (_) {
      if (mounted) setState(() => _errorMsg = 'Sign-in failed. Please try again.');
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final c = context.swiss;
    final errColor = Theme.of(context).colorScheme.error;

    return Scaffold(
      appBar: ZyronTopBar(flavorBadge: AppEnv.flavor),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.fromLTRB(16, 20, 16, 24),
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 460),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  SwissCard(
                    padding: const EdgeInsets.all(22),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        SwissBadge(
                          label: 'STAFF WORKSPACE • AUTH REQUIRED',
                          backgroundColor: c.purple,
                          foregroundColor: c.onPurple,
                        ),
                        const SizedBox(height: 14),
                        Text.rich(
                          TextSpan(
                            style: Theme.of(context).textTheme.displayLarge,
                            children: [
                              TextSpan(text: 'ZY', style: TextStyle(color: c.ink)),
                              TextSpan(text: 'RON', style: TextStyle(color: c.purple)),
                              TextSpan(text: '\nWORKSPACE', style: TextStyle(color: c.ink)),
                            ],
                          ),
                        ),
                        const SizedBox(height: 10),
                        Text(
                          'Sign in with your ZYRON admin email and password to inspect live Forge Duo registrations and Community Onboarding submissions.',
                          style: TextStyle(
                            color: c.muted,
                            fontSize: 13,
                            fontWeight: FontWeight.w500,
                            height: 1.45,
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 18),
                  SwissCard(
                    padding: const EdgeInsets.all(22),
                    child: Form(
                      key: _formKey,
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          SwissTextField(
                            controller: _emailCtrl,
                            label: 'Admin Email *',
                            hint: 'admin@zyron.community',
                            keyboardType: TextInputType.emailAddress,
                            validator: (v) {
                              final t = (v ?? '').trim();
                              if (t.isEmpty || !t.contains('@')) {
                                return 'Enter a valid email address.';
                              }
                              return null;
                            },
                          ),
                          const SizedBox(height: 14),
                          SwissTextField(
                            controller: _passCtrl,
                            label: 'Password *',
                            hint: '••••••••',
                            obscureText: _obscure,
                            suffixIcon: IconButton(
                              tooltip: _obscure ? 'Show password' : 'Hide password',
                              onPressed: () => setState(() => _obscure = !_obscure),
                              icon: Icon(
                                _obscure ? Icons.visibility_outlined : Icons.visibility_off_outlined,
                                color: c.muted,
                              ),
                            ),
                            validator: (v) {
                              if ((v ?? '').isEmpty) return 'Enter your password.';
                              return null;
                            },
                          ),
                          if (_errorMsg != null) ...[
                            const SizedBox(height: 14),
                            Container(
                              padding: const EdgeInsets.all(12),
                              decoration: BoxDecoration(
                                color: errColor.withValues(alpha: 0.12),
                                borderRadius: BorderRadius.circular(8),
                                border: Border.all(color: errColor, width: 2),
                              ),
                              child: Text(
                                _errorMsg!,
                                style: TextStyle(
                                  color: errColor,
                                  fontSize: 12,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                            ),
                          ],
                          const SizedBox(height: 18),
                          SwissButton(
                            fullWidth: true,
                            backgroundColor: c.ink,
                            foregroundColor: c.bg,
                            onPressed: _loading ? null : _submit,
                            child: Text(_loading ? 'Signing In...' : 'Sign In to Workspace →'),
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 20),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      SwissBadge(
                        label: 'Maintained by Viraj',
                        backgroundColor: c.panelAlt,
                        foregroundColor: c.ink,
                      ),
                      const SizedBox(width: 8),
                      SwissBadge(
                        label: 'Managed by Core',
                        backgroundColor: c.panelAlt,
                        foregroundColor: c.ink,
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

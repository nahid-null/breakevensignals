-- Plan-17: the owner removed paper trading. The bot is REAL-only and controlled by one ON/OFF switch (trading_enabled), starting OFF.
INSERT INTO public.bot_account(mode, realized_balance, peak_balance) VALUES ('REAL', 0, 0) ON CONFLICT (mode) DO NOTHING;
UPDATE public.bot_settings SET mode = 'REAL', trading_enabled = false, real_authorized_at = NULL, updated_at = now() WHERE id = 1;
-- The website can no longer check an IP-restricted key; the always-on service reports its own check instead.
UPDATE public.bot_credentials SET check_result = NULL, verified_at = NULL WHERE id = 1;
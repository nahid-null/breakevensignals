UPDATE public.st_account SET stopped_at = now() WHERE stopped_at IS NULL;

CREATE TABLE public.bot_account (
  mode text PRIMARY KEY CHECK (mode IN ('PAPER','REAL')),
  realized_balance numeric NOT NULL, peak_balance numeric NOT NULL,
  consecutive_losses integer NOT NULL DEFAULT 0, review_required boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.bot_account TO service_role;
ALTER TABLE public.bot_account ENABLE ROW LEVEL SECURITY;
INSERT INTO public.bot_account(mode, realized_balance, peak_balance) SELECT 'PAPER', paper_start_balance, paper_start_balance FROM public.bot_settings WHERE id = 1;

CREATE TABLE public.bot_symbols (
  symbol text PRIMARY KEY, requested text NOT NULL, supported boolean NOT NULL, reason text,
  tick_size numeric, step_size numeric, min_qty numeric, max_qty numeric, min_notional numeric,
  checked_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.bot_symbols TO service_role;
ALTER TABLE public.bot_symbols ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.bot_scanner (
  id smallint PRIMARY KEY CHECK (id = 1), instance_id uuid, status text NOT NULL DEFAULT 'NOT_STARTED',
  last_scan_at timestamptz, last_bar_close timestamptz, scanned integer NOT NULL DEFAULT 0, failed integer NOT NULL DEFAULT 0,
  scan_ms integer, error text, updated_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.bot_scanner TO service_role;
ALTER TABLE public.bot_scanner ENABLE ROW LEVEL SECURITY;
INSERT INTO public.bot_scanner(id) VALUES (1);

CREATE TABLE public.bot_credentials (
  id smallint PRIMARY KEY CHECK (id = 1), api_key_enc text NOT NULL, api_secret_enc text NOT NULL, key_hint text NOT NULL,
  check_result jsonb, verified_at timestamptz, updated_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.bot_credentials TO service_role;
ALTER TABLE public.bot_credentials ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.bot_trades ADD COLUMN leverage integer, ADD COLUMN target_price numeric, ADD COLUMN liquidation_price numeric;
ALTER TABLE public.bot_signals ADD COLUMN target_price numeric, ADD COLUMN outcome text CHECK (outcome IN ('Executed','Exchange Rejected','Safety Restricted','Technical Error'));
ALTER TABLE public.bot_settings ADD COLUMN critical_alert_at timestamptz;

CREATE OR REPLACE FUNCTION public.bot_commit(p jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE s jsonb; t jsonb; m jsonb; inserted int; applied int := 0; closed int := 0; acc public.bot_account; tr public.bot_trades;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM engine_control WHERE id = 1 AND instance_id = (p->>'instance_id')::uuid AND lease_until > now()) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'lease');
  END IF;
  -- Signals: first write wins, so a replayed signal can never open a second trade or resend a receipt.
  FOR s IN SELECT * FROM jsonb_array_elements(coalesce(p->'signals','[]')) LOOP
    INSERT INTO bot_signals(signal_id, mode, symbol, direction, signal_time, entry_price, stop_price, target_price, stop_pct, balance_at_signal,
      open_trades, locked_margin, free_margin, result, skip_reason, outcome)
    VALUES (s->>'signal_id', s->>'mode', s->>'symbol', s->>'direction', (s->>'signal_time')::timestamptz, (s->>'entry')::numeric, (s->>'stop')::numeric,
      (s->>'target')::numeric, (s->>'stop_pct')::numeric, (s->>'balance')::numeric, (s->>'open_trades')::int, (s->>'locked')::numeric, (s->>'free')::numeric,
      s->>'result', s->>'skip_reason', s->>'outcome')
    ON CONFLICT (signal_id) DO NOTHING;
    GET DIAGNOSTICS inserted = ROW_COUNT;
    IF inserted = 0 THEN CONTINUE; END IF;
    applied := applied + 1;
    IF s ? 'trade' THEN
      t := s->'trade';
      INSERT INTO bot_trades(signal_id, mode, slot, symbol, direction, status, entry_price, stop_price, target_price, qty, notional, margin, risk_amount,
        leverage, liquidation_price, notes, entry_order_id, stop_order_id, fees, opened_at)
      VALUES (s->>'signal_id', s->>'mode', (t->>'slot')::int, s->>'symbol', s->>'direction', 'OPEN', (t->>'entry')::numeric, (t->>'stop')::numeric,
        (t->>'target')::numeric, (t->>'qty')::numeric, (t->>'notional')::numeric, (t->>'margin')::numeric, (t->>'risk')::numeric, (t->>'leverage')::int,
        (t->>'liquidation')::numeric, ARRAY(SELECT jsonb_array_elements_text(coalesce(t->'notes','[]'))), t->>'entry_order_id', t->>'stop_order_id',
        coalesce((t->>'fees')::numeric, 0), (t->>'opened_at')::timestamptz);
    END IF;
    IF s ? 'message' THEN
      INSERT INTO telegram_logs(event_id, symbol, direction, message) VALUES ('bot-sig-' || (s->>'signal_id'), s->>'symbol', s->>'direction', s->>'message') ON CONFLICT (event_id) DO NOTHING;
    END IF;
  END LOOP;
  -- Closes: applied once, only to a still-open trade; balance moves by the realized result only.
  FOR t IN SELECT * FROM jsonb_array_elements(coalesce(p->'closes','[]')) LOOP
    UPDATE bot_trades SET status = 'CLOSED', exit_price = (t->>'exit')::numeric, gross_pnl = (t->>'gross')::numeric, fees = (t->>'fees')::numeric,
      funding = coalesce((t->>'funding')::numeric, 0), net_pnl = (t->>'net')::numeric, close_reason = t->>'reason', closed_at = (t->>'closed_at')::timestamptz
    WHERE id = (t->>'trade_id')::bigint AND status = 'OPEN' RETURNING * INTO tr;
    IF NOT FOUND THEN CONTINUE; END IF;
    closed := closed + 1;
    UPDATE bot_account SET realized_balance = realized_balance + tr.net_pnl, peak_balance = greatest(peak_balance, realized_balance + tr.net_pnl),
      consecutive_losses = CASE WHEN tr.net_pnl < 0 THEN consecutive_losses + 1 ELSE 0 END, updated_at = now()
    WHERE mode = tr.mode RETURNING * INTO acc;
    UPDATE bot_trades SET balance_after = acc.realized_balance WHERE id = tr.id;
    IF t ? 'message' THEN
      INSERT INTO telegram_logs(event_id, trade_id, symbol, direction, message)
      VALUES ('bot-close-' || tr.id, tr.id::text, tr.symbol, tr.direction, replace(t->>'message', '{BALANCE}', to_char(acc.realized_balance, 'FM999999990.00'))) ON CONFLICT (event_id) DO NOTHING;
    END IF;
  END LOOP;
  FOR m IN SELECT * FROM jsonb_array_elements(coalesce(p->'alerts','[]')) LOOP
    INSERT INTO bot_incidents(kind, detail) VALUES (m->>'kind', m->>'detail');
    IF m ? 'message' THEN INSERT INTO telegram_logs(event_id, message) VALUES (m->>'event_id', m->>'message') ON CONFLICT (event_id) DO NOTHING; END IF;
  END LOOP;
  IF p ? 'snapshot' THEN
    INSERT INTO bot_slot_snapshots(mode, reason, slots, balance, locked_margin, free_margin)
    SELECT p->'snapshot'->>'mode', p->'snapshot'->>'reason', p->'snapshot'->'slots', a.realized_balance,
      (SELECT coalesce(sum(margin),0) FROM bot_trades WHERE status='OPEN' AND mode = a.mode),
      a.realized_balance - (SELECT coalesce(sum(margin),0) FROM bot_trades WHERE status='OPEN' AND mode = a.mode)
    FROM bot_account a WHERE a.mode = p->'snapshot'->>'mode';
  END IF;
  IF p ? 'scanner' THEN
    UPDATE bot_scanner SET instance_id = (p->>'instance_id')::uuid, status = p->'scanner'->>'status', last_scan_at = (p->'scanner'->>'last_scan_at')::timestamptz,
      last_bar_close = (p->'scanner'->>'last_bar_close')::timestamptz, scanned = (p->'scanner'->>'scanned')::int, failed = (p->'scanner'->>'failed')::int,
      scan_ms = (p->'scanner'->>'scan_ms')::int, error = p->'scanner'->>'error', updated_at = now() WHERE id = 1;
  END IF;
  IF p ? 'symbols' THEN
    INSERT INTO bot_symbols(symbol, requested, supported, reason, tick_size, step_size, min_qty, max_qty, min_notional, checked_at)
    SELECT x->>'symbol', x->>'requested', (x->>'supported')::boolean, x->>'reason', (x->>'tick')::numeric, (x->>'step')::numeric, (x->>'min_qty')::numeric,
      (x->>'max_qty')::numeric, (x->>'min_notional')::numeric, now() FROM jsonb_array_elements(p->'symbols') x
    ON CONFLICT (symbol) DO UPDATE SET requested = excluded.requested, supported = excluded.supported, reason = excluded.reason, tick_size = excluded.tick_size,
      step_size = excluded.step_size, min_qty = excluded.min_qty, max_qty = excluded.max_qty, min_notional = excluded.min_notional, checked_at = now();
  END IF;
  RETURN jsonb_build_object('ok', true, 'applied', applied, 'closed', closed);
END $$;
REVOKE ALL ON FUNCTION public.bot_commit(jsonb) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.bot_commit(jsonb) TO service_role;
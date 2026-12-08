CREATE TABLE public.bot_settings (
  id smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  mode text NOT NULL DEFAULT 'PAPER' CHECK (mode IN ('PAPER','REAL')),
  real_authorized_at timestamptz,
  trading_enabled boolean NOT NULL DEFAULT true,
  emergency_stop boolean NOT NULL DEFAULT false,
  paper_start_balance numeric NOT NULL DEFAULT 20,
  risk_pct numeric NOT NULL DEFAULT 0.02,
  leverage integer NOT NULL DEFAULT 5,
  max_slots integer NOT NULL DEFAULT 10,
  max_open_risk_pct numeric NOT NULL DEFAULT 0.12,
  max_notional numeric NOT NULL DEFAULT 20000,
  min_qty_max_risk_pct numeric NOT NULL DEFAULT 0.05,
  drawdown_reduce_pct numeric NOT NULL DEFAULT 0.10,
  drawdown_halt_pct numeric NOT NULL DEFAULT 0.20,
  daily_loss_limit_pct numeric NOT NULL DEFAULT 0.06,
  max_consecutive_losses integer NOT NULL DEFAULT 5,
  loss_pause_hours numeric NOT NULL DEFAULT 6,
  paused_until timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO public.bot_settings (id) VALUES (1) ON CONFLICT DO NOTHING;

CREATE TABLE public.bot_signals (
  id bigserial PRIMARY KEY,
  signal_id text NOT NULL UNIQUE,
  mode text NOT NULL,
  symbol text NOT NULL,
  direction text NOT NULL CHECK (direction IN ('LONG','SHORT')),
  signal_time timestamptz NOT NULL,
  entry_price numeric,
  stop_price numeric,
  stop_pct numeric,
  balance_at_signal numeric,
  open_trades integer,
  locked_margin numeric,
  free_margin numeric,
  result text NOT NULL,
  skip_reason text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.bot_trades (
  id bigserial PRIMARY KEY,
  signal_id text NOT NULL UNIQUE REFERENCES public.bot_signals(signal_id),
  mode text NOT NULL,
  slot integer NOT NULL,
  symbol text NOT NULL,
  direction text NOT NULL,
  status text NOT NULL DEFAULT 'OPEN',
  entry_price numeric NOT NULL,
  stop_price numeric NOT NULL,
  qty numeric NOT NULL,
  notional numeric NOT NULL,
  margin numeric NOT NULL,
  risk_amount numeric NOT NULL,
  notes text[] NOT NULL DEFAULT '{}',
  entry_order_id text,
  stop_order_id text,
  exit_price numeric,
  gross_pnl numeric,
  fees numeric NOT NULL DEFAULT 0,
  funding numeric NOT NULL DEFAULT 0,
  net_pnl numeric,
  close_reason text,
  balance_after numeric,
  opened_at timestamptz NOT NULL DEFAULT now(),
  closed_at timestamptz
);
CREATE UNIQUE INDEX bot_trades_one_open_per_slot ON public.bot_trades (mode, slot) WHERE status = 'OPEN';

CREATE TABLE public.bot_slot_snapshots (
  id bigserial PRIMARY KEY,
  mode text NOT NULL,
  reason text NOT NULL,
  slots jsonb NOT NULL,
  balance numeric NOT NULL,
  locked_margin numeric NOT NULL,
  free_margin numeric NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.bot_incidents (
  id bigserial PRIMARY KEY,
  kind text NOT NULL,
  detail text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.bot_settings, public.bot_signals, public.bot_trades, public.bot_slot_snapshots, public.bot_incidents TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.bot_signals_id_seq, public.bot_trades_id_seq, public.bot_slot_snapshots_id_seq, public.bot_incidents_id_seq TO service_role;
ALTER TABLE public.bot_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bot_signals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bot_trades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bot_slot_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bot_incidents ENABLE ROW LEVEL SECURITY;
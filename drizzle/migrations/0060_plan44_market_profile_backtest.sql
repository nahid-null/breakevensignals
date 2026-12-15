CREATE TABLE public.mp_runs (
  id text PRIMARY KEY,
  range_from timestamptz NOT NULL,
  range_to timestamptz NOT NULL,
  summary jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.mp_runs TO service_role;
ALTER TABLE public.mp_runs ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.mp_signals (
  id text PRIMARY KEY,
  symbol text NOT NULL,
  direction text NOT NULL CHECK (direction IN ('LONG','SHORT')),
  generated_at timestamptz NOT NULL,
  weekly_regime text NOT NULL,
  daily_bias text NOT NULL,
  vpoc_direction text NOT NULL,
  levels jsonb NOT NULL,
  setup jsonb NOT NULL,
  entry numeric NOT NULL,
  stop numeric NOT NULL,
  target numeric NOT NULL,
  rr numeric NOT NULL,
  target_basis text NOT NULL,
  explanation text NOT NULL,
  status text NOT NULL CHECK (status IN ('ACTIVE','TP HIT','SL HIT','MISSED ENTRY','INVALIDATED','AMBIGUOUS')),
  fill_price numeric,
  filled_at timestamptz,
  exit_at timestamptz,
  exit_price numeric,
  exit_reason text,
  gross_r numeric,
  net_r numeric,
  net_pct numeric,
  cost_r numeric,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((direction = 'LONG' AND stop < entry AND entry < target) OR (direction = 'SHORT' AND stop > entry AND entry > target))
);
CREATE INDEX mp_signals_time_idx ON public.mp_signals (generated_at DESC, id);
CREATE INDEX mp_signals_symbol_idx ON public.mp_signals (symbol, generated_at DESC);
CREATE INDEX mp_signals_status_idx ON public.mp_signals (status);
GRANT ALL ON public.mp_signals TO service_role;
ALTER TABLE public.mp_signals ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.mp_sessions (
  symbol text NOT NULL,
  day date NOT NULL,
  weekly_regime text NOT NULL,
  daily_bias text NOT NULL,
  vpoc_direction text NOT NULL,
  regime text NOT NULL CHECK (regime IN ('BALANCE','IMBALANCE')),
  direction text CHECK (direction IN ('LONG','SHORT')),
  reason text NOT NULL,
  levels jsonb NOT NULL,
  signals integer NOT NULL DEFAULT 0,
  skips integer NOT NULL DEFAULT 0,
  breakouts_inside_value integer NOT NULL DEFAULT 0,
  PRIMARY KEY (symbol, day)
);
CREATE INDEX mp_sessions_day_idx ON public.mp_sessions (day DESC);
GRANT ALL ON public.mp_sessions TO service_role;
ALTER TABLE public.mp_sessions ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.mp_skips (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  symbol text NOT NULL,
  at timestamptz NOT NULL,
  direction text NOT NULL CHECK (direction IN ('LONG','SHORT')),
  reason text NOT NULL,
  detail text NOT NULL,
  UNIQUE (symbol, at, direction, reason)
);
CREATE INDEX mp_skips_time_idx ON public.mp_skips (at DESC);
GRANT ALL ON public.mp_skips TO service_role;
ALTER TABLE public.mp_skips ENABLE ROW LEVEL SECURITY;
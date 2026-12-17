CREATE TABLE public.crt_runs (
  id text PRIMARY KEY,
  range_from timestamptz NOT NULL,
  range_to timestamptz NOT NULL,
  summary jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.crt_runs TO service_role;
ALTER TABLE public.crt_runs ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.crt_signals (
  id text PRIMARY KEY,
  run_id text NOT NULL,
  symbol text NOT NULL CHECK (symbol IN ('NEARUSDT','LINKUSDT')),
  direction text NOT NULL CHECK (direction IN ('LONG','SHORT')),
  generated_at timestamptz NOT NULL,
  crt_high numeric NOT NULL,
  crt_low numeric NOT NULL,
  sweep_side text NOT NULL CHECK (sweep_side IN ('HIGH','LOW')),
  sweep_price numeric NOT NULL,
  sweep_at timestamptz NOT NULL,
  reference text NOT NULL,
  cisd_level numeric NOT NULL,
  cisd_price numeric NOT NULL,
  cisd_at timestamptz NOT NULL,
  displacement text NOT NULL,
  pd_array text NOT NULL,
  validation text NOT NULL,
  alignment text NOT NULL,
  priority_window text NOT NULL CHECK (priority_window IN ('PRIORITY','OUTSIDE')),
  news text NOT NULL,
  details jsonb NOT NULL,
  entry numeric NOT NULL,
  stop numeric NOT NULL,
  target numeric NOT NULL,
  rr numeric NOT NULL,
  explanation text NOT NULL,
  status text NOT NULL CHECK (status IN ('ACTIVE','TP HIT','SL HIT','MISSED ENTRY','INVALIDATED','AMBIGUOUS')),
  reached boolean NOT NULL DEFAULT false,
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
  CHECK ((direction = 'LONG' AND sweep_side = 'LOW' AND stop < entry AND entry < target) OR (direction = 'SHORT' AND sweep_side = 'HIGH' AND stop > entry AND entry > target)),
  CONSTRAINT crt_signals_fixed_rr CHECK (abs(abs(target - entry) - 3 * abs(entry - stop)) <= entry * 1e-9)
);
CREATE INDEX crt_signals_run_time_idx ON public.crt_signals (run_id, generated_at DESC, id);
CREATE INDEX crt_signals_symbol_idx ON public.crt_signals (symbol, generated_at DESC);
CREATE INDEX crt_signals_status_idx ON public.crt_signals (status);
GRANT ALL ON public.crt_signals TO service_role;
ALTER TABLE public.crt_signals ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.crt_skips (
  id text PRIMARY KEY,
  run_id text NOT NULL,
  symbol text NOT NULL,
  at timestamptz NOT NULL,
  direction text NOT NULL CHECK (direction IN ('LONG','SHORT','BOTH')),
  priority_window text NOT NULL CHECK (priority_window IN ('PRIORITY','OUTSIDE')),
  reason text NOT NULL,
  detail text NOT NULL
);
CREATE INDEX crt_skips_run_time_idx ON public.crt_skips (run_id, at DESC, id);
GRANT ALL ON public.crt_skips TO service_role;
ALTER TABLE public.crt_skips ENABLE ROW LEVEL SECURITY;
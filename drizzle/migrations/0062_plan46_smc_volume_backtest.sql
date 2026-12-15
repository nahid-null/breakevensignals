CREATE TABLE public.smc_runs (
  id text PRIMARY KEY,
  range_from timestamptz NOT NULL,
  range_to timestamptz NOT NULL,
  summary jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.smc_runs TO service_role;
ALTER TABLE public.smc_runs ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.smc_signals (
  id text PRIMARY KEY,
  run_id text NOT NULL,
  symbol text NOT NULL,
  direction text NOT NULL CHECK (direction IN ('LONG','SHORT')),
  generated_at timestamptz NOT NULL,
  htf_trend text NOT NULL,
  confirmation text NOT NULL,
  poi text NOT NULL,
  liquidity text NOT NULL,
  divergence text NOT NULL,
  spike_ratio numeric NOT NULL,
  details jsonb NOT NULL,
  entry numeric NOT NULL,
  stop numeric NOT NULL,
  target numeric NOT NULL,
  rr numeric NOT NULL,
  target_basis text NOT NULL,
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
  CHECK ((direction = 'LONG' AND stop < entry AND entry < target) OR (direction = 'SHORT' AND stop > entry AND entry > target))
);
CREATE INDEX smc_signals_run_time_idx ON public.smc_signals (run_id, generated_at DESC, id);
CREATE INDEX smc_signals_symbol_idx ON public.smc_signals (symbol, generated_at DESC);
CREATE INDEX smc_signals_status_idx ON public.smc_signals (status);
GRANT ALL ON public.smc_signals TO service_role;
ALTER TABLE public.smc_signals ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.smc_skips (
  id text PRIMARY KEY,
  run_id text NOT NULL,
  symbol text NOT NULL,
  at timestamptz NOT NULL,
  direction text NOT NULL CHECK (direction IN ('LONG','SHORT')),
  reason text NOT NULL,
  detail text NOT NULL
);
CREATE INDEX smc_skips_run_time_idx ON public.smc_skips (run_id, at DESC, id);
GRANT ALL ON public.smc_skips TO service_role;
ALTER TABLE public.smc_skips ENABLE ROW LEVEL SECURITY;
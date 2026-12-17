CREATE TABLE public.etm_runs (
  id text PRIMARY KEY,
  range_from timestamptz NOT NULL,
  range_to timestamptz NOT NULL,
  summary jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.etm_runs TO service_role;
ALTER TABLE public.etm_runs ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.etm_signals (
  id text PRIMARY KEY,
  run_id text NOT NULL,
  symbol text NOT NULL CHECK (symbol IN ('LINKUSDT','NEARUSDT','PENGUUSDT','ENAUSDT','INJUSDT')),
  direction text NOT NULL CHECK (direction IN ('LONG','SHORT')),
  generated_at timestamptz NOT NULL,
  daily_open numeric NOT NULL,
  day_high numeric NOT NULL,
  day_low numeric NOT NULL,
  prev_high numeric NOT NULL,
  prev_low numeric NOT NULL,
  bias text NOT NULL,
  thesis text NOT NULL,
  acc_low numeric NOT NULL,
  acc_high numeric NOT NULL,
  acc_from timestamptz NOT NULL,
  acc_to timestamptz NOT NULL,
  manipulation text NOT NULL,
  sweep_price numeric NOT NULL,
  sweep_at timestamptz NOT NULL,
  structure_level numeric NOT NULL,
  ind_low numeric NOT NULL,
  ind_high numeric NOT NULL,
  inducement text NOT NULL,
  ob_low numeric NOT NULL,
  ob_high numeric NOT NULL,
  ob_at timestamptz NOT NULL,
  ob_validation text NOT NULL,
  target_basis text NOT NULL,
  details jsonb NOT NULL,
  entry numeric NOT NULL,
  stop numeric NOT NULL,
  target numeric NOT NULL,
  rr numeric NOT NULL CHECK (rr > 0),
  explanation text NOT NULL,
  status text NOT NULL CHECK (status IN ('ACTIVE','TP HIT','SL HIT','MISSED ENTRY','INVALIDATED','AMBIGUOUS')),
  reached boolean NOT NULL DEFAULT false,
  after_signal text,
  fill_price numeric,
  filled_at timestamptz,
  exit_at timestamptz,
  exit_price numeric,
  exit_reason text,
  gross_r numeric,
  net_r numeric,
  net_pct numeric,
  cost_r numeric,
  peak_r numeric,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT etm_signals_sides CHECK ((direction = 'LONG' AND stop < entry AND entry < target AND entry < daily_open AND sweep_price < daily_open AND stop < sweep_price) OR (direction = 'SHORT' AND stop > entry AND entry > target AND entry > daily_open AND sweep_price > daily_open AND stop > sweep_price)),
  CONSTRAINT etm_signals_order CHECK (acc_to <= sweep_at AND ob_at <= sweep_at AND sweep_at < generated_at AND (filled_at IS NULL OR filled_at >= generated_at))
);
CREATE INDEX etm_signals_run_time_idx ON public.etm_signals (run_id, generated_at DESC, id);
CREATE INDEX etm_signals_symbol_idx ON public.etm_signals (symbol, generated_at DESC);
CREATE INDEX etm_signals_status_idx ON public.etm_signals (status);
GRANT ALL ON public.etm_signals TO service_role;
ALTER TABLE public.etm_signals ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.etm_skips (
  id text PRIMARY KEY,
  run_id text NOT NULL,
  symbol text NOT NULL,
  at timestamptz NOT NULL,
  direction text NOT NULL CHECK (direction IN ('LONG','SHORT','NONE')),
  reason text NOT NULL,
  detail text NOT NULL
);
CREATE INDEX etm_skips_run_time_idx ON public.etm_skips (run_id, at DESC, id);
CREATE INDEX etm_skips_reason_idx ON public.etm_skips (run_id, reason);
GRANT ALL ON public.etm_skips TO service_role;
ALTER TABLE public.etm_skips ENABLE ROW LEVEL SECURITY;
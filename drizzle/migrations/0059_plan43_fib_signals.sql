CREATE TABLE public.fib_signals (
  id text PRIMARY KEY,
  source text NOT NULL CHECK (source IN ('LIVE','BACKTEST')),
  symbol text NOT NULL,
  direction text NOT NULL CHECK (direction IN ('LONG','SHORT')),
  generated_at timestamptz NOT NULL,
  market_price numeric NOT NULL,
  entry numeric NOT NULL,
  stop numeric NOT NULL,
  target numeric NOT NULL,
  rr numeric NOT NULL,
  fib jsonb NOT NULL,
  bos jsonb NOT NULL,
  anchors jsonb NOT NULL,
  reasoning text NOT NULL,
  after_sl_flip boolean NOT NULL DEFAULT false,
  status text NOT NULL CHECK (status IN ('ACTIVE','TP HIT','SL HIT','MISSED ENTRY','INVALIDATED','AMBIGUOUS')),
  filled_at timestamptz,
  exit_at timestamptz,
  exit_price numeric,
  exit_reason text,
  gross_r numeric,
  net_r numeric,
  latency jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((direction = 'LONG' AND stop < entry AND entry < target) OR (direction = 'SHORT' AND stop > entry AND entry > target))
);
CREATE INDEX fib_signals_source_time_idx ON public.fib_signals (source, generated_at DESC, id);
CREATE INDEX fib_signals_source_status_idx ON public.fib_signals (source, status);
GRANT ALL ON public.fib_signals TO service_role;
ALTER TABLE public.fib_signals ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.fib_skips (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  source text NOT NULL CHECK (source IN ('LIVE','BACKTEST')),
  symbol text NOT NULL,
  at timestamptz NOT NULL,
  direction text NOT NULL CHECK (direction IN ('LONG','SHORT')),
  reason text NOT NULL,
  detail text NOT NULL,
  UNIQUE (source, symbol, at, direction, reason)
);
CREATE INDEX fib_skips_source_time_idx ON public.fib_skips (source, at DESC);
GRANT ALL ON public.fib_skips TO service_role;
ALTER TABLE public.fib_skips ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.fib_runs (
  id text PRIMARY KEY,
  range_from timestamptz NOT NULL,
  range_to timestamptz NOT NULL,
  summary jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.fib_runs TO service_role;
ALTER TABLE public.fib_runs ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.fib_feed (
  id text PRIMARY KEY,
  payload jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.fib_feed TO service_role;
ALTER TABLE public.fib_feed ENABLE ROW LEVEL SECURITY;

CREATE FUNCTION public.fib_report(p_source text, p_from timestamptz, p_to timestamptz)
RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
  SELECT jsonb_build_object(
    'coins', (SELECT coalesce(jsonb_agg(to_jsonb(x) ORDER BY x.symbol), '[]'::jsonb) FROM (
      SELECT symbol, count(*) AS total,
        count(*) FILTER (WHERE status = 'TP HIT') AS tp, count(*) FILTER (WHERE status = 'SL HIT') AS sl,
        count(*) FILTER (WHERE status = 'ACTIVE') AS active, count(*) FILTER (WHERE status = 'MISSED ENTRY') AS missed,
        count(*) FILTER (WHERE status = 'INVALIDATED') AS invalidated, count(*) FILTER (WHERE status = 'AMBIGUOUS') AS ambiguous,
        count(*) FILTER (WHERE direction = 'LONG') AS long, count(*) FILTER (WHERE direction = 'SHORT') AS short,
        count(*) FILTER (WHERE filled_at IS NOT NULL) AS filled,
        count(*) FILTER (WHERE status IN ('TP HIT','SL HIT')) AS closed,
        coalesce(sum(extract(epoch FROM exit_at - filled_at)) FILTER (WHERE status IN ('TP HIT','SL HIT')), 0) AS seconds,
        coalesce(sum(gross_r), 0) AS gross_r, coalesce(sum(net_r), 0) AS net_r
      FROM fib_signals WHERE source = p_source AND generated_at >= p_from AND generated_at < p_to GROUP BY symbol) x),
    'days', (SELECT coalesce(jsonb_agg(to_jsonb(d) ORDER BY d.day), '[]'::jsonb) FROM (
      SELECT (generated_at AT TIME ZONE 'UTC')::date AS day, count(*) AS total,
        count(*) FILTER (WHERE status = 'TP HIT') AS tp, count(*) FILTER (WHERE status = 'SL HIT') AS sl,
        count(*) FILTER (WHERE status = 'ACTIVE') AS active, count(*) FILTER (WHERE status = 'MISSED ENTRY') AS missed,
        count(*) FILTER (WHERE status = 'INVALIDATED') AS invalidated, count(*) FILTER (WHERE status = 'AMBIGUOUS') AS ambiguous,
        count(*) FILTER (WHERE direction = 'LONG') AS long, count(*) FILTER (WHERE direction = 'SHORT') AS short,
        count(*) FILTER (WHERE filled_at IS NOT NULL) AS filled, coalesce(sum(net_r), 0) AS net_r
      FROM fib_signals WHERE source = p_source AND generated_at >= p_from AND generated_at < p_to GROUP BY 1) d),
    'skips', (SELECT coalesce(jsonb_agg(to_jsonb(k) ORDER BY k.n DESC), '[]'::jsonb) FROM (
      SELECT reason, count(*) AS n FROM fib_skips WHERE source = p_source AND at >= p_from AND at < p_to GROUP BY reason) k)
  )
$$;
REVOKE ALL ON FUNCTION public.fib_report(text, timestamptz, timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fib_report(text, timestamptz, timestamptz) TO service_role;
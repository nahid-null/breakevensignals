CREATE TABLE public.research_signals (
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
  quality text NOT NULL,
  score numeric NOT NULL,
  score_needed numeric NOT NULL,
  setup text NOT NULL,
  level text NOT NULL,
  htf_context text NOT NULL,
  evidence jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL CHECK (status IN ('ACTIVE','TP HIT','SL HIT','INVALIDATED','AMBIGUOUS')),
  exit_at timestamptz,
  exit_price numeric,
  exit_reason text,
  result_r numeric,
  later_outcome text,
  latency jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX research_signals_source_time_idx ON public.research_signals (source, generated_at DESC);
CREATE INDEX research_signals_source_status_idx ON public.research_signals (source, status);
GRANT ALL ON public.research_signals TO service_role;
ALTER TABLE public.research_signals ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.research_feed (
  id text PRIMARY KEY,
  payload jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.research_feed TO service_role;
ALTER TABLE public.research_feed ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.research_feed_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  at timestamptz NOT NULL,
  kind text NOT NULL,
  symbol text,
  detail text NOT NULL
);
CREATE INDEX research_feed_events_at_idx ON public.research_feed_events (at DESC);
GRANT ALL ON public.research_feed_events TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.research_feed_events_id_seq TO service_role;
ALTER TABLE public.research_feed_events ENABLE ROW LEVEL SECURITY;
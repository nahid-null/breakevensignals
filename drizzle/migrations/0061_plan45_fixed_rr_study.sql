ALTER TABLE public.mp_signals ADD COLUMN study text NOT NULL DEFAULT 'plan-44';
ALTER TABLE public.mp_sessions ADD COLUMN study text NOT NULL DEFAULT 'plan-44';
ALTER TABLE public.mp_skips ADD COLUMN study text NOT NULL DEFAULT 'plan-44';

ALTER TABLE public.mp_signals ADD CONSTRAINT mp_signals_study_check CHECK (study IN ('plan-44','plan-45'));
ALTER TABLE public.mp_sessions ADD CONSTRAINT mp_sessions_study_check CHECK (study IN ('plan-44','plan-45'));
ALTER TABLE public.mp_skips ADD CONSTRAINT mp_skips_study_check CHECK (study IN ('plan-44','plan-45'));

-- Plan-45: every signal must be exactly 1:3 (Take Profit = Entry +/- 3 x risk).
ALTER TABLE public.mp_signals ADD CONSTRAINT mp_signals_plan45_fixed_rr CHECK (study <> 'plan-45' OR abs(abs(target - entry) - 3 * abs(entry - stop)) <= abs(entry) * 1e-9);

CREATE UNIQUE INDEX mp_sessions_study_key ON public.mp_sessions (symbol, day, study);
CREATE UNIQUE INDEX mp_skips_study_key ON public.mp_skips (symbol, at, direction, reason, study);
ALTER TABLE public.mp_sessions DROP CONSTRAINT mp_sessions_pkey;
ALTER TABLE public.mp_sessions ADD CONSTRAINT mp_sessions_pkey PRIMARY KEY USING INDEX mp_sessions_study_key;
ALTER TABLE public.mp_skips DROP CONSTRAINT mp_skips_symbol_at_direction_reason_key;
ALTER TABLE public.mp_skips ADD CONSTRAINT mp_skips_symbol_at_direction_reason_study_key UNIQUE USING INDEX mp_skips_study_key;
CREATE INDEX mp_signals_study_idx ON public.mp_signals (study, generated_at DESC, id);
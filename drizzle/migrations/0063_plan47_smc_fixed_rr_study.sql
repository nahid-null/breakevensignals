ALTER TABLE public.smc_signals ADD COLUMN study text NOT NULL DEFAULT 'plan-46';
ALTER TABLE public.smc_signals ADD CONSTRAINT smc_signals_study_check CHECK (study IN ('plan-46','plan-47'));
-- Plan-47: every signal must be exactly 1:3 (Take Profit = Entry +/- 3 x risk).
ALTER TABLE public.smc_signals ADD CONSTRAINT smc_signals_plan47_fixed_rr CHECK (study <> 'plan-47' OR abs(abs(target - entry) - 3 * abs(entry - stop)) <= abs(entry) * 1e-9);
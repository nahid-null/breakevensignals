ALTER TABLE public.etm_signals ADD COLUMN study text NOT NULL DEFAULT 'plan-53';
ALTER TABLE public.etm_signals ADD CONSTRAINT etm_signals_study CHECK (study IN ('plan-53','plan-54'));
ALTER TABLE public.etm_signals ADD CONSTRAINT etm_signals_plan54_confirmed_entry CHECK (
  study <> 'plan-54' OR (
    id LIKE 'ETM1-%' AND fill_price IS NOT NULL AND fill_price = entry AND filled_at = generated_at
    AND details ? 'm1_confirm_close_time' AND details ? 'ob_touch_time' AND details ? 'm1_level'
    AND status IN ('ACTIVE','TP HIT','SL HIT','AMBIGUOUS')
  )
);
ALTER TABLE public.etm_signals ADD CONSTRAINT etm_signals_plan53_ids CHECK (study <> 'plan-53' OR id LIKE 'ETM-%');
CREATE INDEX etm_signals_study_idx ON public.etm_signals (study, generated_at DESC);
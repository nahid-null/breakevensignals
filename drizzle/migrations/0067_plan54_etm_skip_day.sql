ALTER TABLE public.etm_skips ADD COLUMN day date;
CREATE INDEX etm_skips_run_day_idx ON public.etm_skips (run_id, day);
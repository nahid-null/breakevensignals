CREATE OR REPLACE FUNCTION public.bot_slots_json(p_mode text) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object('slot', g.n, 'trade_id', t.id, 'symbol', t.symbol, 'direction', t.direction, 'margin', t.margin, 'risk', t.risk_amount) ORDER BY g.n), '[]')
  FROM generate_series(1, 10) g(n) LEFT JOIN bot_trades t ON t.slot = g.n AND t.status = 'OPEN' AND t.mode = p_mode
$$;
REVOKE ALL ON FUNCTION public.bot_slots_json(text) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.bot_slots_json(text) TO service_role;
CREATE OR REPLACE FUNCTION public.bot_snapshot_fill() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN IF NEW.slots IS NULL OR NEW.slots = '[]'::jsonb THEN NEW.slots := public.bot_slots_json(NEW.mode); END IF; RETURN NEW; END $$;
CREATE TRIGGER bot_snapshot_fill BEFORE INSERT ON public.bot_slot_snapshots FOR EACH ROW EXECUTE FUNCTION public.bot_snapshot_fill();
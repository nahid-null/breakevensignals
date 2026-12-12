CREATE OR REPLACE FUNCTION public.bot_slots_json(p_mode text) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object('slot', g.n, 'trade_id', t.id, 'symbol', t.symbol, 'direction', t.direction, 'margin', t.margin, 'risk', t.risk_amount) ORDER BY g.n), '[]')
  FROM generate_series(1, greatest(
         coalesce((SELECT max_slots FROM bot_settings WHERE id = 1), 10),
         coalesce((SELECT max(slot) FROM bot_trades WHERE status = 'OPEN' AND mode = p_mode), 0))) g(n)
  LEFT JOIN bot_trades t ON t.slot = g.n AND t.status = 'OPEN' AND t.mode = p_mode
$$;
REVOKE ALL ON FUNCTION public.bot_slots_json(text) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.bot_slots_json(text) TO service_role;
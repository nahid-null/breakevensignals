-- Plan-34: the owner's Sniper "Hold Until Next Signal" system has no stop-loss and no take-profit; a trade is closed only by the next signal on its coin.
ALTER TABLE public.bot_trades ALTER COLUMN stop_price DROP NOT NULL;
-- Three fixed slots (BCHUSDT, NEARUSDT, LINKUSDT), 2x isolated, 30% of the main balance as margin per slot. Live Trading stays as it is (OFF).
UPDATE public.bot_settings SET risk_pct = 0.30, leverage = 2, max_slots = 3, updated_at = now() WHERE id = 1;
-- The coin check list is a regenerated status cache; drop the coins the bot no longer scans so they are not shown as scanned.
DELETE FROM public.bot_symbols WHERE symbol NOT IN ('BCHUSDT', 'NEARUSDT', 'LINKUSDT');
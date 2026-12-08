-- Plan-17: the owner explicitly confirmed permanent deletion of all old Simulator and old Dashboard records.
-- Futures bot tables, Telegram history, settings, the worker lease/health rows and backtest results are kept.
TRUNCATE TABLE
  public.sim_account, public.sim_balance_events, public.sim_breakeven_confirmations, public.sim_deposits, public.sim_trades,
  public.sim2_account, public.sim2_balance_events, public.sim2_trades,
  public.cstf_account, public.cstf_signals, public.cstf_trades,
  public.st_account, public.st_signals, public.st_trades,
  public.robot_account, public.robot_account_events, public.robot_backtests, public.robot_capital_adjustments, public.robot_decisions,
  public.robot_market, public.robot_positions, public.robot_runtime, public.robot_scanner, public.robot_settings, public.robot_signals,
  public.signal_events, public.active_positions, public.market_state, public.engine_checkpoints;
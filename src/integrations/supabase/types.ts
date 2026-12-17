export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      active_positions: {
        Row: {
          breakeven_timestamp: string | null
          created_at: string
          current_stop_loss: number
          direction: string
          entry_price: number
          entry_timestamp: string
          exit_price: number | null
          exit_timestamp: string | null
          fee_rate_percent: number | null
          id: string
          indicator_name: string
          net_result_r: number | null
          original_stop_loss: number
          source: string
          status: string
          symbol: string
          take_profit: number
          timeframe: string
          trade_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          breakeven_timestamp?: string | null
          created_at?: string
          current_stop_loss: number
          direction: string
          entry_price: number
          entry_timestamp: string
          exit_price?: number | null
          exit_timestamp?: string | null
          fee_rate_percent?: number | null
          id?: string
          indicator_name: string
          net_result_r?: number | null
          original_stop_loss: number
          source?: string
          status?: string
          symbol: string
          take_profit: number
          timeframe: string
          trade_id: string
          updated_at?: string
        }
        Update: {
          breakeven_timestamp?: string | null
          created_at?: string
          current_stop_loss?: number
          direction?: string
          entry_price?: number
          entry_timestamp?: string
          exit_price?: number | null
          exit_timestamp?: string | null
          fee_rate_percent?: number | null
          id?: string
          indicator_name?: string
          net_result_r?: number | null
          original_stop_loss?: number
          source?: string
          status?: string
          symbol?: string
          take_profit?: number
          timeframe?: string
          trade_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      app_settings: {
        Row: {
          default_fee_rate_percent: number
          display_timezone: string
          id: number
          long_breakeven_enabled: boolean
          long_entry_enabled: boolean
          long_notifications_enabled: boolean
          long_stop_loss_enabled: boolean
          long_take_profit_enabled: boolean
          short_breakeven_enabled: boolean
          short_entry_enabled: boolean
          short_notifications_enabled: boolean
          short_stop_loss_enabled: boolean
          short_take_profit_enabled: boolean
          telegram_enabled: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          default_fee_rate_percent?: number
          display_timezone?: string
          id?: number
          long_breakeven_enabled?: boolean
          long_entry_enabled?: boolean
          long_notifications_enabled?: boolean
          long_stop_loss_enabled?: boolean
          long_take_profit_enabled?: boolean
          short_breakeven_enabled?: boolean
          short_entry_enabled?: boolean
          short_notifications_enabled?: boolean
          short_stop_loss_enabled?: boolean
          short_take_profit_enabled?: boolean
          telegram_enabled?: boolean
          updated_at?: string
        }
        Update: {
          default_fee_rate_percent?: number
          display_timezone?: string
          id?: number
          long_breakeven_enabled?: boolean
          long_entry_enabled?: boolean
          long_notifications_enabled?: boolean
          long_stop_loss_enabled?: boolean
          long_take_profit_enabled?: boolean
          short_breakeven_enabled?: boolean
          short_entry_enabled?: boolean
          short_notifications_enabled?: boolean
          short_stop_loss_enabled?: boolean
          short_take_profit_enabled?: boolean
          telegram_enabled?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      bot_account: {
        Row: {
          consecutive_losses: number
          mode: string
          peak_balance: number
          realized_balance: number
          review_required: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          consecutive_losses?: number
          mode: string
          peak_balance: number
          realized_balance: number
          review_required?: boolean
          updated_at?: string
        }
        Update: {
          consecutive_losses?: number
          mode?: string
          peak_balance?: number
          realized_balance?: number
          review_required?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      bot_credentials: {
        Row: {
          api_key_enc: string
          api_secret_enc: string
          check_result: Json | null
          id: number
          key_hint: string
          updated_at: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          api_key_enc: string
          api_secret_enc: string
          check_result?: Json | null
          id: number
          key_hint: string
          updated_at?: string
          verified_at?: string | null
        }
        Update: {
          api_key_enc?: string
          api_secret_enc?: string
          check_result?: Json | null
          id?: number
          key_hint?: string
          updated_at?: string
          verified_at?: string | null
        }
        Relationships: []
      }
      bot_incidents: {
        Row: {
          created_at: string
          detail: string
          id: number
          kind: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          detail: string
          id?: number
          kind: string
        }
        Update: {
          created_at?: string
          detail?: string
          id?: number
          kind?: string
        }
        Relationships: []
      }
      bot_scanner: {
        Row: {
          error: string | null
          failed: number
          id: number
          instance_id: string | null
          last_bar_close: string | null
          last_scan_at: string | null
          scan_ms: number | null
          scanned: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          error?: string | null
          failed?: number
          id: number
          instance_id?: string | null
          last_bar_close?: string | null
          last_scan_at?: string | null
          scan_ms?: number | null
          scanned?: number
          status?: string
          updated_at?: string
        }
        Update: {
          error?: string | null
          failed?: number
          id?: number
          instance_id?: string | null
          last_bar_close?: string | null
          last_scan_at?: string | null
          scan_ms?: number | null
          scanned?: number
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      bot_settings: {
        Row: {
          critical_alert_at: string | null
          daily_loss_limit_pct: number
          drawdown_halt_pct: number
          drawdown_reduce_pct: number
          emergency_stop: boolean
          id: number
          leverage: number
          loss_pause_hours: number
          max_consecutive_losses: number
          max_notional: number
          max_open_risk_pct: number
          max_slots: number
          min_qty_max_risk_pct: number
          mode: string
          paper_start_balance: number
          paused_until: string | null
          real_authorized_at: string | null
          risk_pct: number
          trading_enabled: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          critical_alert_at?: string | null
          daily_loss_limit_pct?: number
          drawdown_halt_pct?: number
          drawdown_reduce_pct?: number
          emergency_stop?: boolean
          id?: number
          leverage?: number
          loss_pause_hours?: number
          max_consecutive_losses?: number
          max_notional?: number
          max_open_risk_pct?: number
          max_slots?: number
          min_qty_max_risk_pct?: number
          mode?: string
          paper_start_balance?: number
          paused_until?: string | null
          real_authorized_at?: string | null
          risk_pct?: number
          trading_enabled?: boolean
          updated_at?: string
        }
        Update: {
          critical_alert_at?: string | null
          daily_loss_limit_pct?: number
          drawdown_halt_pct?: number
          drawdown_reduce_pct?: number
          emergency_stop?: boolean
          id?: number
          leverage?: number
          loss_pause_hours?: number
          max_consecutive_losses?: number
          max_notional?: number
          max_open_risk_pct?: number
          max_slots?: number
          min_qty_max_risk_pct?: number
          mode?: string
          paper_start_balance?: number
          paused_until?: string | null
          real_authorized_at?: string | null
          risk_pct?: number
          trading_enabled?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      bot_signals: {
        Row: {
          balance_at_signal: number | null
          created_at: string
          direction: string
          entry_price: number | null
          free_margin: number | null
          id: number
          locked_margin: number | null
          mode: string
          open_trades: number | null
          outcome: string | null
          result: string
          signal_id: string
          signal_time: string
          skip_reason: string | null
          stop_pct: number | null
          stop_price: number | null
          symbol: string
          target_price: number | null
        }
        ComputedFields: never
        Insert: {
          balance_at_signal?: number | null
          created_at?: string
          direction: string
          entry_price?: number | null
          free_margin?: number | null
          id?: number
          locked_margin?: number | null
          mode: string
          open_trades?: number | null
          outcome?: string | null
          result: string
          signal_id: string
          signal_time: string
          skip_reason?: string | null
          stop_pct?: number | null
          stop_price?: number | null
          symbol: string
          target_price?: number | null
        }
        Update: {
          balance_at_signal?: number | null
          created_at?: string
          direction?: string
          entry_price?: number | null
          free_margin?: number | null
          id?: number
          locked_margin?: number | null
          mode?: string
          open_trades?: number | null
          outcome?: string | null
          result?: string
          signal_id?: string
          signal_time?: string
          skip_reason?: string | null
          stop_pct?: number | null
          stop_price?: number | null
          symbol?: string
          target_price?: number | null
        }
        Relationships: []
      }
      bot_slot_snapshots: {
        Row: {
          balance: number
          created_at: string
          free_margin: number
          id: number
          locked_margin: number
          mode: string
          reason: string
          slots: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          balance: number
          created_at?: string
          free_margin: number
          id?: number
          locked_margin: number
          mode: string
          reason: string
          slots: NonNullable<Json>
        }
        Update: {
          balance?: number
          created_at?: string
          free_margin?: number
          id?: number
          locked_margin?: number
          mode?: string
          reason?: string
          slots?: NonNullable<Json>
        }
        Relationships: []
      }
      bot_symbols: {
        Row: {
          checked_at: string
          max_qty: number | null
          min_notional: number | null
          min_qty: number | null
          reason: string | null
          requested: string
          step_size: number | null
          supported: boolean
          symbol: string
          tick_size: number | null
        }
        ComputedFields: never
        Insert: {
          checked_at?: string
          max_qty?: number | null
          min_notional?: number | null
          min_qty?: number | null
          reason?: string | null
          requested: string
          step_size?: number | null
          supported: boolean
          symbol: string
          tick_size?: number | null
        }
        Update: {
          checked_at?: string
          max_qty?: number | null
          min_notional?: number | null
          min_qty?: number | null
          reason?: string | null
          requested?: string
          step_size?: number | null
          supported?: boolean
          symbol?: string
          tick_size?: number | null
        }
        Relationships: []
      }
      bot_trades: {
        Row: {
          balance_after: number | null
          close_reason: string | null
          closed_at: string | null
          direction: string
          entry_order_id: string | null
          entry_price: number
          exit_price: number | null
          fees: number
          funding: number
          gross_pnl: number | null
          id: number
          leverage: number | null
          liquidation_price: number | null
          margin: number
          mode: string
          net_pnl: number | null
          notes: string[]
          notional: number
          opened_at: string
          qty: number
          risk_amount: number
          signal_id: string
          slot: number
          status: string
          stop_order_id: string | null
          stop_price: number | null
          symbol: string
          target_price: number | null
        }
        ComputedFields: never
        Insert: {
          balance_after?: number | null
          close_reason?: string | null
          closed_at?: string | null
          direction: string
          entry_order_id?: string | null
          entry_price: number
          exit_price?: number | null
          fees?: number
          funding?: number
          gross_pnl?: number | null
          id?: number
          leverage?: number | null
          liquidation_price?: number | null
          margin: number
          mode: string
          net_pnl?: number | null
          notes?: string[]
          notional: number
          opened_at?: string
          qty: number
          risk_amount: number
          signal_id: string
          slot: number
          status?: string
          stop_order_id?: string | null
          stop_price?: number | null
          symbol: string
          target_price?: number | null
        }
        Update: {
          balance_after?: number | null
          close_reason?: string | null
          closed_at?: string | null
          direction?: string
          entry_order_id?: string | null
          entry_price?: number
          exit_price?: number | null
          fees?: number
          funding?: number
          gross_pnl?: number | null
          id?: number
          leverage?: number | null
          liquidation_price?: number | null
          margin?: number
          mode?: string
          net_pnl?: number | null
          notes?: string[]
          notional?: number
          opened_at?: string
          qty?: number
          risk_amount?: number
          signal_id?: string
          slot?: number
          status?: string
          stop_order_id?: string | null
          stop_price?: number | null
          symbol?: string
          target_price?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "bot_trades_signal_id_fkey"
            columns: ["signal_id"]
            isOneToOne: true
            referencedRelation: "bot_signals"
            referencedColumns: ["signal_id"]
          },
        ]
      }
      crt_runs: {
        Row: {
          created_at: string
          id: string
          range_from: string
          range_to: string
          summary: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id: string
          range_from: string
          range_to: string
          summary: NonNullable<Json>
        }
        Update: {
          created_at?: string
          id?: string
          range_from?: string
          range_to?: string
          summary?: NonNullable<Json>
        }
        Relationships: []
      }
      crt_signals: {
        Row: {
          alignment: string
          cisd_at: string
          cisd_level: number
          cisd_price: number
          cost_r: number | null
          created_at: string
          crt_high: number
          crt_low: number
          details: NonNullable<Json>
          direction: string
          displacement: string
          entry: number
          exit_at: string | null
          exit_price: number | null
          exit_reason: string | null
          explanation: string
          fill_price: number | null
          filled_at: string | null
          generated_at: string
          gross_r: number | null
          id: string
          net_pct: number | null
          net_r: number | null
          news: string
          pd_array: string
          priority_window: string
          reached: boolean
          reference: string
          rr: number
          run_id: string
          status: string
          stop: number
          sweep_at: string
          sweep_price: number
          sweep_side: string
          symbol: string
          target: number
          validation: string
        }
        ComputedFields: never
        Insert: {
          alignment: string
          cisd_at: string
          cisd_level: number
          cisd_price: number
          cost_r?: number | null
          created_at?: string
          crt_high: number
          crt_low: number
          details: NonNullable<Json>
          direction: string
          displacement: string
          entry: number
          exit_at?: string | null
          exit_price?: number | null
          exit_reason?: string | null
          explanation: string
          fill_price?: number | null
          filled_at?: string | null
          generated_at: string
          gross_r?: number | null
          id: string
          net_pct?: number | null
          net_r?: number | null
          news: string
          pd_array: string
          priority_window: string
          reached?: boolean
          reference: string
          rr: number
          run_id: string
          status: string
          stop: number
          sweep_at: string
          sweep_price: number
          sweep_side: string
          symbol: string
          target: number
          validation: string
        }
        Update: {
          alignment?: string
          cisd_at?: string
          cisd_level?: number
          cisd_price?: number
          cost_r?: number | null
          created_at?: string
          crt_high?: number
          crt_low?: number
          details?: NonNullable<Json>
          direction?: string
          displacement?: string
          entry?: number
          exit_at?: string | null
          exit_price?: number | null
          exit_reason?: string | null
          explanation?: string
          fill_price?: number | null
          filled_at?: string | null
          generated_at?: string
          gross_r?: number | null
          id?: string
          net_pct?: number | null
          net_r?: number | null
          news?: string
          pd_array?: string
          priority_window?: string
          reached?: boolean
          reference?: string
          rr?: number
          run_id?: string
          status?: string
          stop?: number
          sweep_at?: string
          sweep_price?: number
          sweep_side?: string
          symbol?: string
          target?: number
          validation?: string
        }
        Relationships: []
      }
      crt_skips: {
        Row: {
          at: string
          detail: string
          direction: string
          id: string
          priority_window: string
          reason: string
          run_id: string
          symbol: string
        }
        ComputedFields: never
        Insert: {
          at: string
          detail: string
          direction: string
          id: string
          priority_window: string
          reason: string
          run_id: string
          symbol: string
        }
        Update: {
          at?: string
          detail?: string
          direction?: string
          id?: string
          priority_window?: string
          reason?: string
          run_id?: string
          symbol?: string
        }
        Relationships: []
      }
      cstf_account: {
        Row: {
          checked_at: string | null
          equity: number
          error: string | null
          id: number
          last_minute: number | null
          maintenance: number
          open_count: number
          revision: number
          started_at: string | null
          state: Json | null
          status: string
          stopped_at: string | null
          updated_at: string
          wallet: number
        }
        ComputedFields: never
        Insert: {
          checked_at?: string | null
          equity?: number
          error?: string | null
          id: number
          last_minute?: number | null
          maintenance?: number
          open_count?: number
          revision?: number
          started_at?: string | null
          state?: Json | null
          status?: string
          stopped_at?: string | null
          updated_at?: string
          wallet?: number
        }
        Update: {
          checked_at?: string | null
          equity?: number
          error?: string | null
          id?: number
          last_minute?: number | null
          maintenance?: number
          open_count?: number
          revision?: number
          started_at?: string | null
          state?: Json | null
          status?: string
          stopped_at?: string | null
          updated_at?: string
          wallet?: number
        }
        Relationships: []
      }
      cstf_signals: {
        Row: {
          created_at: string
          decision: string
          mode: string
          pattern: string
          reason: string | null
          side: string
          signal_id: string
          signal_time: string
          symbol: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decision: string
          mode: string
          pattern: string
          reason?: string | null
          side: string
          signal_id: string
          signal_time: string
          symbol: string
        }
        Update: {
          created_at?: string
          decision?: string
          mode?: string
          pattern?: string
          reason?: string | null
          side?: string
          signal_id?: string
          signal_time?: string
          symbol?: string
        }
        Relationships: []
      }
      cstf_trades: {
        Row: {
          closed_mode: string | null
          created_at: string
          entry_fee: number
          entry_price: number
          entry_time: string
          exit_fee: number | null
          exit_price: number | null
          exit_reason: string | null
          exit_time: string | null
          funding: number
          gross: number | null
          leverage: number
          liquidation_price: number
          margin: number
          mark_price: number | null
          net: number | null
          pattern: string
          quantity: number
          side: string
          signal_id: string
          signal_time: string
          status: string
          symbol: string
          target: number
          unrealized: number | null
          updated_at: string
          wallet_after: number | null
        }
        ComputedFields: never
        Insert: {
          closed_mode?: string | null
          created_at?: string
          entry_fee: number
          entry_price: number
          entry_time: string
          exit_fee?: number | null
          exit_price?: number | null
          exit_reason?: string | null
          exit_time?: string | null
          funding?: number
          gross?: number | null
          leverage?: number
          liquidation_price: number
          margin: number
          mark_price?: number | null
          net?: number | null
          pattern: string
          quantity: number
          side: string
          signal_id: string
          signal_time: string
          status?: string
          symbol: string
          target: number
          unrealized?: number | null
          updated_at?: string
          wallet_after?: number | null
        }
        Update: {
          closed_mode?: string | null
          created_at?: string
          entry_fee?: number
          entry_price?: number
          entry_time?: string
          exit_fee?: number | null
          exit_price?: number | null
          exit_reason?: string | null
          exit_time?: string | null
          funding?: number
          gross?: number | null
          leverage?: number
          liquidation_price?: number
          margin?: number
          mark_price?: number | null
          net?: number | null
          pattern?: string
          quantity?: number
          side?: string
          signal_id?: string
          signal_time?: string
          status?: string
          symbol?: string
          target?: number
          unrealized?: number | null
          updated_at?: string
          wallet_after?: number | null
        }
        Relationships: []
      }
      engine_checkpoints: {
        Row: {
          last_candle_time: number | null
          revision: number
          state: NonNullable<Json>
          symbol: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          last_candle_time?: number | null
          revision?: number
          state: NonNullable<Json>
          symbol: string
          updated_at?: string
        }
        Update: {
          last_candle_time?: number | null
          revision?: number
          state?: NonNullable<Json>
          symbol?: string
          updated_at?: string
        }
        Relationships: []
      }
      engine_control: {
        Row: {
          id: number
          instance_id: string
          lease_until: string
        }
        ComputedFields: never
        Insert: {
          id: number
          instance_id: string
          lease_until: string
        }
        Update: {
          id?: number
          instance_id?: string
          lease_until?: string
        }
        Relationships: []
      }
      engine_health: {
        Row: {
          available_symbols: number
          binance_connected: boolean
          error: string | null
          feed_health: Json | null
          host_kind: string
          id: number
          instance_id: string
          last_heartbeat_at: string
          last_scan_at: string | null
          runtime_mode: string
          scanned_symbols: number
          started_at: string | null
          status: string
          uptime_seconds: number
          websocket_connected: boolean
        }
        ComputedFields: never
        Insert: {
          available_symbols?: number
          binance_connected?: boolean
          error?: string | null
          feed_health?: Json | null
          host_kind?: string
          id: number
          instance_id: string
          last_heartbeat_at?: string
          last_scan_at?: string | null
          runtime_mode?: string
          scanned_symbols?: number
          started_at?: string | null
          status: string
          uptime_seconds?: number
          websocket_connected?: boolean
        }
        Update: {
          available_symbols?: number
          binance_connected?: boolean
          error?: string | null
          feed_health?: Json | null
          host_kind?: string
          id?: number
          instance_id?: string
          last_heartbeat_at?: string
          last_scan_at?: string | null
          runtime_mode?: string
          scanned_symbols?: number
          started_at?: string | null
          status?: string
          uptime_seconds?: number
          websocket_connected?: boolean
        }
        Relationships: []
      }
      etm_runs: {
        Row: {
          created_at: string
          id: string
          range_from: string
          range_to: string
          summary: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id: string
          range_from: string
          range_to: string
          summary: NonNullable<Json>
        }
        Update: {
          created_at?: string
          id?: string
          range_from?: string
          range_to?: string
          summary?: NonNullable<Json>
        }
        Relationships: []
      }
      etm_signals: {
        Row: {
          acc_from: string
          acc_high: number
          acc_low: number
          acc_to: string
          after_signal: string | null
          bias: string
          cost_r: number | null
          created_at: string
          daily_open: number
          day_high: number
          day_low: number
          details: NonNullable<Json>
          direction: string
          entry: number
          exit_at: string | null
          exit_price: number | null
          exit_reason: string | null
          explanation: string
          fill_price: number | null
          filled_at: string | null
          generated_at: string
          gross_r: number | null
          id: string
          ind_high: number
          ind_low: number
          inducement: string
          manipulation: string
          net_pct: number | null
          net_r: number | null
          ob_at: string
          ob_high: number
          ob_low: number
          ob_validation: string
          peak_r: number | null
          prev_high: number
          prev_low: number
          reached: boolean
          rr: number
          run_id: string
          status: string
          stop: number
          structure_level: number
          study: string
          sweep_at: string
          sweep_price: number
          symbol: string
          target: number
          target_basis: string
          thesis: string
        }
        ComputedFields: never
        Insert: {
          acc_from: string
          acc_high: number
          acc_low: number
          acc_to: string
          after_signal?: string | null
          bias: string
          cost_r?: number | null
          created_at?: string
          daily_open: number
          day_high: number
          day_low: number
          details: NonNullable<Json>
          direction: string
          entry: number
          exit_at?: string | null
          exit_price?: number | null
          exit_reason?: string | null
          explanation: string
          fill_price?: number | null
          filled_at?: string | null
          generated_at: string
          gross_r?: number | null
          id: string
          ind_high: number
          ind_low: number
          inducement: string
          manipulation: string
          net_pct?: number | null
          net_r?: number | null
          ob_at: string
          ob_high: number
          ob_low: number
          ob_validation: string
          peak_r?: number | null
          prev_high: number
          prev_low: number
          reached?: boolean
          rr: number
          run_id: string
          status: string
          stop: number
          structure_level: number
          study?: string
          sweep_at: string
          sweep_price: number
          symbol: string
          target: number
          target_basis: string
          thesis: string
        }
        Update: {
          acc_from?: string
          acc_high?: number
          acc_low?: number
          acc_to?: string
          after_signal?: string | null
          bias?: string
          cost_r?: number | null
          created_at?: string
          daily_open?: number
          day_high?: number
          day_low?: number
          details?: NonNullable<Json>
          direction?: string
          entry?: number
          exit_at?: string | null
          exit_price?: number | null
          exit_reason?: string | null
          explanation?: string
          fill_price?: number | null
          filled_at?: string | null
          generated_at?: string
          gross_r?: number | null
          id?: string
          ind_high?: number
          ind_low?: number
          inducement?: string
          manipulation?: string
          net_pct?: number | null
          net_r?: number | null
          ob_at?: string
          ob_high?: number
          ob_low?: number
          ob_validation?: string
          peak_r?: number | null
          prev_high?: number
          prev_low?: number
          reached?: boolean
          rr?: number
          run_id?: string
          status?: string
          stop?: number
          structure_level?: number
          study?: string
          sweep_at?: string
          sweep_price?: number
          symbol?: string
          target?: number
          target_basis?: string
          thesis?: string
        }
        Relationships: []
      }
      etm_skips: {
        Row: {
          at: string
          day: string | null
          detail: string
          direction: string
          id: string
          reason: string
          run_id: string
          symbol: string
        }
        ComputedFields: never
        Insert: {
          at: string
          day?: string | null
          detail: string
          direction: string
          id: string
          reason: string
          run_id: string
          symbol: string
        }
        Update: {
          at?: string
          day?: string | null
          detail?: string
          direction?: string
          id?: string
          reason?: string
          run_id?: string
          symbol?: string
        }
        Relationships: []
      }
      fib_feed: {
        Row: {
          id: string
          payload: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id: string
          payload: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          id?: string
          payload?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      fib_runs: {
        Row: {
          created_at: string
          id: string
          range_from: string
          range_to: string
          summary: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id: string
          range_from: string
          range_to: string
          summary: NonNullable<Json>
        }
        Update: {
          created_at?: string
          id?: string
          range_from?: string
          range_to?: string
          summary?: NonNullable<Json>
        }
        Relationships: []
      }
      fib_signals: {
        Row: {
          after_sl_flip: boolean
          anchors: NonNullable<Json>
          bos: NonNullable<Json>
          created_at: string
          direction: string
          entry: number
          exit_at: string | null
          exit_price: number | null
          exit_reason: string | null
          fib: NonNullable<Json>
          filled_at: string | null
          generated_at: string
          gross_r: number | null
          id: string
          latency: Json | null
          market_price: number
          net_r: number | null
          reasoning: string
          rr: number
          source: string
          status: string
          stop: number
          symbol: string
          target: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          after_sl_flip?: boolean
          anchors: NonNullable<Json>
          bos: NonNullable<Json>
          created_at?: string
          direction: string
          entry: number
          exit_at?: string | null
          exit_price?: number | null
          exit_reason?: string | null
          fib: NonNullable<Json>
          filled_at?: string | null
          generated_at: string
          gross_r?: number | null
          id: string
          latency?: Json | null
          market_price: number
          net_r?: number | null
          reasoning: string
          rr: number
          source: string
          status: string
          stop: number
          symbol: string
          target: number
          updated_at?: string
        }
        Update: {
          after_sl_flip?: boolean
          anchors?: NonNullable<Json>
          bos?: NonNullable<Json>
          created_at?: string
          direction?: string
          entry?: number
          exit_at?: string | null
          exit_price?: number | null
          exit_reason?: string | null
          fib?: NonNullable<Json>
          filled_at?: string | null
          generated_at?: string
          gross_r?: number | null
          id?: string
          latency?: Json | null
          market_price?: number
          net_r?: number | null
          reasoning?: string
          rr?: number
          source?: string
          status?: string
          stop?: number
          symbol?: string
          target?: number
          updated_at?: string
        }
        Relationships: []
      }
      fib_skips: {
        Row: {
          at: string
          detail: string
          direction: string
          id: number
          reason: string
          source: string
          symbol: string
        }
        ComputedFields: never
        Insert: {
          at: string
          detail: string
          direction: string
          id?: never
          reason: string
          source: string
          symbol: string
        }
        Update: {
          at?: string
          detail?: string
          direction?: string
          id?: never
          reason?: string
          source?: string
          symbol?: string
        }
        Relationships: []
      }
      filter_backtest_runs: {
        Row: {
          created_at: string
          final_balance: number
          id: string
          rules_sha256: string
          start_balance: number
          summary: NonNullable<Json>
          window_end: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          final_balance: number
          id: string
          rules_sha256: string
          start_balance: number
          summary: NonNullable<Json>
          window_end: string
          window_start: string
        }
        Update: {
          created_at?: string
          final_balance?: number
          id?: string
          rules_sha256?: string
          start_balance?: number
          summary?: NonNullable<Json>
          window_end?: string
          window_start?: string
        }
        Relationships: []
      }
      filter_backtest_signals: {
        Row: {
          after_signal: NonNullable<Json>
          decision: string
          detail: NonNullable<Json>
          direction: string
          indicator_entry: number
          path: string | null
          reasons: string[]
          run_id: string
          score: number
          signal_no: number
          signal_time: string
          stars: number
          strong_continuation: boolean
          symbol: string
          trade: Json | null
        }
        ComputedFields: never
        Insert: {
          after_signal: NonNullable<Json>
          decision: string
          detail: NonNullable<Json>
          direction: string
          indicator_entry: number
          path?: string | null
          reasons?: string[]
          run_id: string
          score: number
          signal_no: number
          signal_time: string
          stars: number
          strong_continuation: boolean
          symbol: string
          trade?: Json | null
        }
        Update: {
          after_signal?: NonNullable<Json>
          decision?: string
          detail?: NonNullable<Json>
          direction?: string
          indicator_entry?: number
          path?: string | null
          reasons?: string[]
          run_id?: string
          score?: number
          signal_no?: number
          signal_time?: string
          stars?: number
          strong_continuation?: boolean
          symbol?: string
          trade?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "filter_backtest_signals_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "filter_backtest_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      market_state: {
        Row: {
          error: string | null
          last_candle_at: string | null
          long_score: number
          mtf_trend: Json | null
          price: number | null
          short_score: number
          status: string
          successful_scans: number
          symbol: string
          trend: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          error?: string | null
          last_candle_at?: string | null
          long_score?: number
          mtf_trend?: Json | null
          price?: number | null
          short_score?: number
          status?: string
          successful_scans?: number
          symbol: string
          trend?: string
          updated_at?: string
        }
        Update: {
          error?: string | null
          last_candle_at?: string | null
          long_score?: number
          mtf_trend?: Json | null
          price?: number | null
          short_score?: number
          status?: string
          successful_scans?: number
          symbol?: string
          trend?: string
          updated_at?: string
        }
        Relationships: []
      }
      mp_runs: {
        Row: {
          created_at: string
          id: string
          range_from: string
          range_to: string
          summary: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id: string
          range_from: string
          range_to: string
          summary: NonNullable<Json>
        }
        Update: {
          created_at?: string
          id?: string
          range_from?: string
          range_to?: string
          summary?: NonNullable<Json>
        }
        Relationships: []
      }
      mp_sessions: {
        Row: {
          breakouts_inside_value: number
          daily_bias: string
          day: string
          direction: string | null
          levels: NonNullable<Json>
          reason: string
          regime: string
          signals: number
          skips: number
          study: string
          symbol: string
          vpoc_direction: string
          weekly_regime: string
        }
        ComputedFields: never
        Insert: {
          breakouts_inside_value?: number
          daily_bias: string
          day: string
          direction?: string | null
          levels: NonNullable<Json>
          reason: string
          regime: string
          signals?: number
          skips?: number
          study?: string
          symbol: string
          vpoc_direction: string
          weekly_regime: string
        }
        Update: {
          breakouts_inside_value?: number
          daily_bias?: string
          day?: string
          direction?: string | null
          levels?: NonNullable<Json>
          reason?: string
          regime?: string
          signals?: number
          skips?: number
          study?: string
          symbol?: string
          vpoc_direction?: string
          weekly_regime?: string
        }
        Relationships: []
      }
      mp_signals: {
        Row: {
          cost_r: number | null
          created_at: string
          daily_bias: string
          direction: string
          entry: number
          exit_at: string | null
          exit_price: number | null
          exit_reason: string | null
          explanation: string
          fill_price: number | null
          filled_at: string | null
          generated_at: string
          gross_r: number | null
          id: string
          levels: NonNullable<Json>
          net_pct: number | null
          net_r: number | null
          rr: number
          setup: NonNullable<Json>
          status: string
          stop: number
          study: string
          symbol: string
          target: number
          target_basis: string
          vpoc_direction: string
          weekly_regime: string
        }
        ComputedFields: never
        Insert: {
          cost_r?: number | null
          created_at?: string
          daily_bias: string
          direction: string
          entry: number
          exit_at?: string | null
          exit_price?: number | null
          exit_reason?: string | null
          explanation: string
          fill_price?: number | null
          filled_at?: string | null
          generated_at: string
          gross_r?: number | null
          id: string
          levels: NonNullable<Json>
          net_pct?: number | null
          net_r?: number | null
          rr: number
          setup: NonNullable<Json>
          status: string
          stop: number
          study?: string
          symbol: string
          target: number
          target_basis: string
          vpoc_direction: string
          weekly_regime: string
        }
        Update: {
          cost_r?: number | null
          created_at?: string
          daily_bias?: string
          direction?: string
          entry?: number
          exit_at?: string | null
          exit_price?: number | null
          exit_reason?: string | null
          explanation?: string
          fill_price?: number | null
          filled_at?: string | null
          generated_at?: string
          gross_r?: number | null
          id?: string
          levels?: NonNullable<Json>
          net_pct?: number | null
          net_r?: number | null
          rr?: number
          setup?: NonNullable<Json>
          status?: string
          stop?: number
          study?: string
          symbol?: string
          target?: number
          target_basis?: string
          vpoc_direction?: string
          weekly_regime?: string
        }
        Relationships: []
      }
      mp_skips: {
        Row: {
          at: string
          detail: string
          direction: string
          id: number
          reason: string
          study: string
          symbol: string
        }
        ComputedFields: never
        Insert: {
          at: string
          detail: string
          direction: string
          id?: never
          reason: string
          study?: string
          symbol: string
        }
        Update: {
          at?: string
          detail?: string
          direction?: string
          id?: never
          reason?: string
          study?: string
          symbol?: string
        }
        Relationships: []
      }
      research_feed: {
        Row: {
          id: string
          payload: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id: string
          payload: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          id?: string
          payload?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      research_feed_events: {
        Row: {
          at: string
          detail: string
          id: number
          kind: string
          symbol: string | null
        }
        ComputedFields: never
        Insert: {
          at: string
          detail: string
          id?: never
          kind: string
          symbol?: string | null
        }
        Update: {
          at?: string
          detail?: string
          id?: never
          kind?: string
          symbol?: string | null
        }
        Relationships: []
      }
      research_signals: {
        Row: {
          direction: string
          entry: number
          evidence: NonNullable<Json>
          exit_at: string | null
          exit_price: number | null
          exit_reason: string | null
          generated_at: string
          htf_context: string
          id: string
          latency: Json | null
          later_outcome: string | null
          level: string
          market_price: number
          quality: string
          result_r: number | null
          rr: number
          score: number
          score_needed: number
          setup: string
          source: string
          status: string
          stop: number
          symbol: string
          target: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          direction: string
          entry: number
          evidence?: NonNullable<Json>
          exit_at?: string | null
          exit_price?: number | null
          exit_reason?: string | null
          generated_at: string
          htf_context: string
          id: string
          latency?: Json | null
          later_outcome?: string | null
          level: string
          market_price: number
          quality: string
          result_r?: number | null
          rr: number
          score: number
          score_needed: number
          setup: string
          source: string
          status: string
          stop: number
          symbol: string
          target: number
          updated_at?: string
        }
        Update: {
          direction?: string
          entry?: number
          evidence?: NonNullable<Json>
          exit_at?: string | null
          exit_price?: number | null
          exit_reason?: string | null
          generated_at?: string
          htf_context?: string
          id?: string
          latency?: Json | null
          later_outcome?: string | null
          level?: string
          market_price?: number
          quality?: string
          result_r?: number | null
          rr?: number
          score?: number
          score_needed?: number
          setup?: string
          source?: string
          status?: string
          stop?: number
          symbol?: string
          target?: number
          updated_at?: string
        }
        Relationships: []
      }
      robot_account: {
        Row: {
          balance: number
          id: number
          start_balance: number
          total_deposited: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          id: number
          start_balance?: number
          total_deposited?: number
          updated_at?: string
        }
        Update: {
          balance?: number
          id?: number
          start_balance?: number
          total_deposited?: number
          updated_at?: string
        }
        Relationships: []
      }
      robot_account_events: {
        Row: {
          amount: number
          balance_after: number
          created_at: string
          id: string
          kind: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          balance_after: number
          created_at?: string
          id?: string
          kind: string
        }
        Update: {
          amount?: number
          balance_after?: number
          created_at?: string
          id?: string
          kind?: string
        }
        Relationships: []
      }
      robot_backtests: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          period_end: string
          period_start: string
          summary: NonNullable<Json>
          symbols: string[]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          period_end: string
          period_start: string
          summary: NonNullable<Json>
          symbols: string[]
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          period_end?: string
          period_start?: string
          summary?: NonNullable<Json>
          symbols?: string[]
        }
        Relationships: []
      }
      robot_capital_adjustments: {
        Row: {
          amount: number
          balance_after: number
          balance_before: number
          created_at: string
          id: string
          new_start_balance: number
          previous_start_balance: number
          reason: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          balance_after: number
          balance_before: number
          created_at?: string
          id?: string
          new_start_balance: number
          previous_start_balance: number
          reason: string
        }
        Update: {
          amount?: number
          balance_after?: number
          balance_before?: number
          created_at?: string
          id?: string
          new_start_balance?: number
          previous_start_balance?: number
          reason?: string
        }
        Relationships: []
      }
      robot_decisions: {
        Row: {
          candle_time: string
          decision: string
          direction: string
          event_id: string
          evidence: Json | null
          phase: string
          reason: string
          received_at: string
          score: number | null
          source_hash: string
          strategy: string
          symbol: string
        }
        ComputedFields: never
        Insert: {
          candle_time: string
          decision: string
          direction: string
          event_id: string
          evidence?: Json | null
          phase: string
          reason: string
          received_at?: string
          score?: number | null
          source_hash: string
          strategy: string
          symbol: string
        }
        Update: {
          candle_time?: string
          decision?: string
          direction?: string
          event_id?: string
          evidence?: Json | null
          phase?: string
          reason?: string
          received_at?: string
          score?: number | null
          source_hash?: string
          strategy?: string
          symbol?: string
        }
        Relationships: []
      }
      robot_market: {
        Row: {
          best_direction: string | null
          best_score: number | null
          depth_usd: number | null
          imbalance: number | null
          last_candle_at: string | null
          liquidity: string | null
          note: string | null
          note_long: string | null
          note_short: string | null
          price: number | null
          quote_volume_24h: number | null
          score_long: number | null
          score_short: number | null
          spread_bps: number | null
          status: string
          symbol: string
          trend_15m: number | null
          trend_1h: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          best_direction?: string | null
          best_score?: number | null
          depth_usd?: number | null
          imbalance?: number | null
          last_candle_at?: string | null
          liquidity?: string | null
          note?: string | null
          note_long?: string | null
          note_short?: string | null
          price?: number | null
          quote_volume_24h?: number | null
          score_long?: number | null
          score_short?: number | null
          spread_bps?: number | null
          status?: string
          symbol: string
          trend_15m?: number | null
          trend_1h?: number | null
          updated_at?: string
        }
        Update: {
          best_direction?: string | null
          best_score?: number | null
          depth_usd?: number | null
          imbalance?: number | null
          last_candle_at?: string | null
          liquidity?: string | null
          note?: string | null
          note_long?: string | null
          note_short?: string | null
          price?: number | null
          quote_volume_24h?: number | null
          score_long?: number | null
          score_short?: number | null
          spread_bps?: number | null
          status?: string
          symbol?: string
          trend_15m?: number | null
          trend_1h?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      robot_positions: {
        Row: {
          band: string
          closed_at: string | null
          direction: string
          entry_audit: Json | null
          entry_fee: number
          entry_price: number
          exit_price: number | null
          exit_reason: string | null
          fees: number
          fill_status: string
          funding: number
          funding_applied_at: number
          id: string
          initial_stop: number
          last_candle_time: number
          last_price: number | null
          leverage: number
          liquidation_price: number
          liquidity: string | null
          mae_roi_pct: number | null
          margin: number
          mfe_roi_pct: number | null
          mode: string
          net_roi_pct: number | null
          notional: number
          opened_at: string
          quantity: number
          quantity_open: number
          realized_pnl: number
          requested_quantity: number | null
          risk_usdt: number
          score: number
          setup: string
          status: string
          stop_loss: number
          symbol: string
          target_roi_pct: number | null
          tick_size: number | null
          tp1: number
          tp1_done: boolean
          tp2: number
          unrealized_pnl: number
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          band: string
          closed_at?: string | null
          direction: string
          entry_audit?: Json | null
          entry_fee?: number
          entry_price: number
          exit_price?: number | null
          exit_reason?: string | null
          fees?: number
          fill_status?: string
          funding?: number
          funding_applied_at?: number
          id: string
          initial_stop: number
          last_candle_time: number
          last_price?: number | null
          leverage: number
          liquidation_price: number
          liquidity?: string | null
          mae_roi_pct?: number | null
          margin: number
          mfe_roi_pct?: number | null
          mode?: string
          net_roi_pct?: number | null
          notional: number
          opened_at: string
          quantity: number
          quantity_open: number
          realized_pnl?: number
          requested_quantity?: number | null
          risk_usdt: number
          score: number
          setup: string
          status?: string
          stop_loss: number
          symbol: string
          target_roi_pct?: number | null
          tick_size?: number | null
          tp1: number
          tp1_done?: boolean
          tp2: number
          unrealized_pnl?: number
          updated_at?: string
          version?: number
        }
        Update: {
          band?: string
          closed_at?: string | null
          direction?: string
          entry_audit?: Json | null
          entry_fee?: number
          entry_price?: number
          exit_price?: number | null
          exit_reason?: string | null
          fees?: number
          fill_status?: string
          funding?: number
          funding_applied_at?: number
          id?: string
          initial_stop?: number
          last_candle_time?: number
          last_price?: number | null
          leverage?: number
          liquidation_price?: number
          liquidity?: string | null
          mae_roi_pct?: number | null
          margin?: number
          mfe_roi_pct?: number | null
          mode?: string
          net_roi_pct?: number | null
          notional?: number
          opened_at?: string
          quantity?: number
          quantity_open?: number
          realized_pnl?: number
          requested_quantity?: number | null
          risk_usdt?: number
          score?: number
          setup?: string
          status?: string
          stop_loss?: number
          symbol?: string
          target_roi_pct?: number | null
          tick_size?: number | null
          tp1?: number
          tp1_done?: boolean
          tp2?: number
          unrealized_pnl?: number
          updated_at?: string
          version?: number
        }
        Relationships: []
      }
      robot_runtime: {
        Row: {
          git_commit: string | null
          host_kind: string
          id: number
          instance_id: string
          reported_at: string
          runtime_mode: string
          source_hash: string
          started_at: string
          strategy: string
        }
        ComputedFields: never
        Insert: {
          git_commit?: string | null
          host_kind: string
          id: number
          instance_id: string
          reported_at?: string
          runtime_mode: string
          source_hash: string
          started_at: string
          strategy: string
        }
        Update: {
          git_commit?: string | null
          host_kind?: string
          id?: number
          instance_id?: string
          reported_at?: string
          runtime_mode?: string
          source_hash?: string
          started_at?: string
          strategy?: string
        }
        Relationships: []
      }
      robot_scanner: {
        Row: {
          counting_since: string
          evaluated: number
          exec_failures: NonNullable<Json>
          id: number
          last_candle_at: string | null
          live_feeds: number
          long_candidates: number
          monitored: number
          orders_filled: number
          orders_partial: number
          orders_rejected: number
          orders_submitted: number
          qualified: number
          queue: NonNullable<Json>
          reasons: NonNullable<Json>
          rejected: number
          setups: NonNullable<Json>
          short_candidates: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          counting_since?: string
          evaluated?: number
          exec_failures?: NonNullable<Json>
          id: number
          last_candle_at?: string | null
          live_feeds?: number
          long_candidates?: number
          monitored?: number
          orders_filled?: number
          orders_partial?: number
          orders_rejected?: number
          orders_submitted?: number
          qualified?: number
          queue?: NonNullable<Json>
          reasons?: NonNullable<Json>
          rejected?: number
          setups?: NonNullable<Json>
          short_candidates?: number
          updated_at?: string
        }
        Update: {
          counting_since?: string
          evaluated?: number
          exec_failures?: NonNullable<Json>
          id?: number
          last_candle_at?: string | null
          live_feeds?: number
          long_candidates?: number
          monitored?: number
          orders_filled?: number
          orders_partial?: number
          orders_rejected?: number
          orders_submitted?: number
          qualified?: number
          queue?: NonNullable<Json>
          reasons?: NonNullable<Json>
          rejected?: number
          setups?: NonNullable<Json>
          short_candidates?: number
          updated_at?: string
        }
        Relationships: []
      }
      robot_settings: {
        Row: {
          breakeven_trigger_roi_pct: number
          cooldown_minutes: number
          daily_loss_limit_enabled: boolean
          daily_loss_limit_pct: number
          emergency_stop: boolean
          enabled: boolean
          entry_max_age_ms: number
          fee_pct: number
          high_score: number
          id: number
          loss_streak_cooldown: number
          loss_streak_enabled: boolean
          maker_fee_pct: number
          max_allocation_pct: number
          max_candle_atr: number
          max_concurrent: number
          max_entry_drift_atr: number
          max_hold_minutes: number
          max_leverage: number
          max_same_direction: number
          max_spread_bps: number
          max_sweep_atr: number
          min_quote_volume_musd: number
          min_rejection_wick: number
          min_reward_risk: number
          min_score: number
          min_sweep_atr: number
          min_volume_ratio: number
          ote_max: number
          ote_min: number
          quote_max_age_ms: number
          risk_per_trade_pct: number
          slippage_bps: number
          sweep_max_age_minutes: number
          symbols: string[] | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          breakeven_trigger_roi_pct?: number
          cooldown_minutes?: number
          daily_loss_limit_enabled?: boolean
          daily_loss_limit_pct?: number
          emergency_stop?: boolean
          enabled?: boolean
          entry_max_age_ms?: number
          fee_pct?: number
          high_score?: number
          id: number
          loss_streak_cooldown?: number
          loss_streak_enabled?: boolean
          maker_fee_pct?: number
          max_allocation_pct?: number
          max_candle_atr?: number
          max_concurrent?: number
          max_entry_drift_atr?: number
          max_hold_minutes?: number
          max_leverage?: number
          max_same_direction?: number
          max_spread_bps?: number
          max_sweep_atr?: number
          min_quote_volume_musd?: number
          min_rejection_wick?: number
          min_reward_risk?: number
          min_score?: number
          min_sweep_atr?: number
          min_volume_ratio?: number
          ote_max?: number
          ote_min?: number
          quote_max_age_ms?: number
          risk_per_trade_pct?: number
          slippage_bps?: number
          sweep_max_age_minutes?: number
          symbols?: string[] | null
          updated_at?: string
        }
        Update: {
          breakeven_trigger_roi_pct?: number
          cooldown_minutes?: number
          daily_loss_limit_enabled?: boolean
          daily_loss_limit_pct?: number
          emergency_stop?: boolean
          enabled?: boolean
          entry_max_age_ms?: number
          fee_pct?: number
          high_score?: number
          id?: number
          loss_streak_cooldown?: number
          loss_streak_enabled?: boolean
          maker_fee_pct?: number
          max_allocation_pct?: number
          max_candle_atr?: number
          max_concurrent?: number
          max_entry_drift_atr?: number
          max_hold_minutes?: number
          max_leverage?: number
          max_same_direction?: number
          max_spread_bps?: number
          max_sweep_atr?: number
          min_quote_volume_musd?: number
          min_rejection_wick?: number
          min_reward_risk?: number
          min_score?: number
          min_sweep_atr?: number
          min_volume_ratio?: number
          ote_max?: number
          ote_min?: number
          quote_max_age_ms?: number
          risk_per_trade_pct?: number
          slippage_bps?: number
          sweep_max_age_minutes?: number
          symbols?: string[] | null
          updated_at?: string
        }
        Relationships: []
      }
      robot_signals: {
        Row: {
          candle_time: string
          created_at: string
          decision: string
          direction: string
          entry_price: number
          id: string
          liquidity: string | null
          parts: NonNullable<Json>
          reason: string | null
          score: number
          setup: string
          stop_loss: number
          symbol: string
          tp1: number
          tp2: number
        }
        ComputedFields: never
        Insert: {
          candle_time: string
          created_at?: string
          decision: string
          direction: string
          entry_price: number
          id?: string
          liquidity?: string | null
          parts: NonNullable<Json>
          reason?: string | null
          score: number
          setup: string
          stop_loss: number
          symbol: string
          tp1: number
          tp2: number
        }
        Update: {
          candle_time?: string
          created_at?: string
          decision?: string
          direction?: string
          entry_price?: number
          id?: string
          liquidity?: string | null
          parts?: NonNullable<Json>
          reason?: string | null
          score?: number
          setup?: string
          stop_loss?: number
          symbol?: string
          tp1?: number
          tp2?: number
        }
        Relationships: []
      }
      signal_events: {
        Row: {
          created_at: string
          direction: string
          entry_price: number | null
          event_id: string
          event_type: string
          exit_price: number | null
          fee_rate_percent: number | null
          id: string
          indicator_name: string
          processed_status: string
          processing_note: string | null
          source: string
          stop_loss: number | null
          symbol: string
          take_profit: number | null
          timeframe: string
          timestamp: string
          trade_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          direction: string
          entry_price?: number | null
          event_id: string
          event_type: string
          exit_price?: number | null
          fee_rate_percent?: number | null
          id?: string
          indicator_name: string
          processed_status: string
          processing_note?: string | null
          source?: string
          stop_loss?: number | null
          symbol: string
          take_profit?: number | null
          timeframe: string
          timestamp: string
          trade_id: string
        }
        Update: {
          created_at?: string
          direction?: string
          entry_price?: number | null
          event_id?: string
          event_type?: string
          exit_price?: number | null
          fee_rate_percent?: number | null
          id?: string
          indicator_name?: string
          processed_status?: string
          processing_note?: string | null
          source?: string
          stop_loss?: number | null
          symbol?: string
          take_profit?: number | null
          timeframe?: string
          timestamp?: string
          trade_id?: string
        }
        Relationships: []
      }
      sim_account: {
        Row: {
          balance: number
          enabled: boolean
          id: number
          session_started_at: string
          total_deposited: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          enabled?: boolean
          id: number
          session_started_at?: string
          total_deposited?: number
          updated_at?: string
        }
        Update: {
          balance?: number
          enabled?: boolean
          id?: number
          session_started_at?: string
          total_deposited?: number
          updated_at?: string
        }
        Relationships: []
      }
      sim_balance_events: {
        Row: {
          balance_after: number
          balance_before: number
          created_at: string
          id: string
          kind: string
        }
        ComputedFields: never
        Insert: {
          balance_after: number
          balance_before: number
          created_at?: string
          id?: string
          kind: string
        }
        Update: {
          balance_after?: number
          balance_before?: number
          created_at?: string
          id?: string
          kind?: string
        }
        Relationships: []
      }
      sim_breakeven_confirmations: {
        Row: {
          breakeven_candle_time: number
          breakeven_stop: number
          confirm_close: number | null
          confirm_open: number | null
          created_at: string
          decided_at: string | null
          direction: string
          entry_price: number | null
          mtf_trend: Json | null
          reason: string | null
          reference_price: number
          rule_version: string | null
          signal_score: number | null
          status: string
          symbol: string
          take_profit: number | null
          trade_id: string
        }
        ComputedFields: never
        Insert: {
          breakeven_candle_time: number
          breakeven_stop: number
          confirm_close?: number | null
          confirm_open?: number | null
          created_at?: string
          decided_at?: string | null
          direction: string
          entry_price?: number | null
          mtf_trend?: Json | null
          reason?: string | null
          reference_price: number
          rule_version?: string | null
          signal_score?: number | null
          status?: string
          symbol: string
          take_profit?: number | null
          trade_id: string
        }
        Update: {
          breakeven_candle_time?: number
          breakeven_stop?: number
          confirm_close?: number | null
          confirm_open?: number | null
          created_at?: string
          decided_at?: string | null
          direction?: string
          entry_price?: number | null
          mtf_trend?: Json | null
          reason?: string | null
          reference_price?: number
          rule_version?: string | null
          signal_score?: number | null
          status?: string
          symbol?: string
          take_profit?: number | null
          trade_id?: string
        }
        Relationships: []
      }
      sim_deposits: {
        Row: {
          amount: number
          balance_after: number
          created_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          balance_after: number
          created_at?: string
          id?: string
        }
        Update: {
          amount?: number
          balance_after?: number
          created_at?: string
          id?: string
        }
        Relationships: []
      }
      sim_trades: {
        Row: {
          balance_after: number | null
          balance_before: number
          breakeven: boolean
          closed_at: string | null
          created_at: string
          direction: string
          entry_candle_time: number
          entry_fee: number
          entry_price: number
          exit_fee: number
          exit_price: number | null
          exit_reason: string | null
          gross_pnl: number | null
          id: string
          leverage: number
          liquidation_price: number
          margin: number
          notional: number
          opened_at: string
          pnl: number | null
          quantity: number
          rule_version: string
          slippage_price: number
          status: string
          stop_loss: number
          strength: string
          symbol: string
          take_profit: number
          target_net_roi_pct: number | null
          trade_id: string
        }
        ComputedFields: never
        Insert: {
          balance_after?: number | null
          balance_before: number
          breakeven?: boolean
          closed_at?: string | null
          created_at?: string
          direction: string
          entry_candle_time: number
          entry_fee: number
          entry_price: number
          exit_fee?: number
          exit_price?: number | null
          exit_reason?: string | null
          gross_pnl?: number | null
          id?: string
          leverage: number
          liquidation_price: number
          margin: number
          notional: number
          opened_at: string
          pnl?: number | null
          quantity: number
          rule_version?: string
          slippage_price?: number
          status?: string
          stop_loss: number
          strength: string
          symbol: string
          take_profit: number
          target_net_roi_pct?: number | null
          trade_id: string
        }
        Update: {
          balance_after?: number | null
          balance_before?: number
          breakeven?: boolean
          closed_at?: string | null
          created_at?: string
          direction?: string
          entry_candle_time?: number
          entry_fee?: number
          entry_price?: number
          exit_fee?: number
          exit_price?: number | null
          exit_reason?: string | null
          gross_pnl?: number | null
          id?: string
          leverage?: number
          liquidation_price?: number
          margin?: number
          notional?: number
          opened_at?: string
          pnl?: number | null
          quantity?: number
          rule_version?: string
          slippage_price?: number
          status?: string
          stop_loss?: number
          strength?: string
          symbol?: string
          take_profit?: number
          target_net_roi_pct?: number | null
          trade_id?: string
        }
        Relationships: []
      }
      sim2_account: {
        Row: {
          available_after_time: number
          balance: number
          enabled: boolean
          id: number
          pending_direction: string | null
          pending_session: string | null
          pending_symbol: string | null
          pending_time: number | null
          session_id: string
          session_started_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          available_after_time?: number
          balance?: number
          enabled?: boolean
          id: number
          pending_direction?: string | null
          pending_session?: string | null
          pending_symbol?: string | null
          pending_time?: number | null
          session_id?: string
          session_started_at?: string
          updated_at?: string
        }
        Update: {
          available_after_time?: number
          balance?: number
          enabled?: boolean
          id?: number
          pending_direction?: string | null
          pending_session?: string | null
          pending_symbol?: string | null
          pending_time?: number | null
          session_id?: string
          session_started_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      sim2_balance_events: {
        Row: {
          balance_after: number
          balance_before: number
          created_at: string
          id: string
          next_session: string
          previous_session: string
        }
        ComputedFields: never
        Insert: {
          balance_after?: number
          balance_before: number
          created_at?: string
          id?: string
          next_session: string
          previous_session: string
        }
        Update: {
          balance_after?: number
          balance_before?: number
          created_at?: string
          id?: string
          next_session?: string
          previous_session?: string
        }
        Relationships: []
      }
      sim2_trades: {
        Row: {
          balance_after: number
          balance_before: number
          closed_at: string
          direction: string
          entry_fee: number
          entry_price: number
          exit_fee: number
          exit_price: number
          exit_reason: string
          id: string
          leverage: number
          liquidation_price: number
          margin: number
          opened_at: string
          pnl: number
          quantity: number
          session_id: string
          signal_time: number
          slippage_cost: number
          source: string
          stop_loss: number
          symbol: string
          take_profit: number
        }
        ComputedFields: never
        Insert: {
          balance_after: number
          balance_before: number
          closed_at: string
          direction: string
          entry_fee: number
          entry_price: number
          exit_fee: number
          exit_price: number
          exit_reason: string
          id?: string
          leverage?: number
          liquidation_price: number
          margin: number
          opened_at: string
          pnl: number
          quantity: number
          session_id: string
          signal_time: number
          slippage_cost: number
          source?: string
          stop_loss: number
          symbol: string
          take_profit: number
        }
        Update: {
          balance_after?: number
          balance_before?: number
          closed_at?: string
          direction?: string
          entry_fee?: number
          entry_price?: number
          exit_fee?: number
          exit_price?: number
          exit_reason?: string
          id?: string
          leverage?: number
          liquidation_price?: number
          margin?: number
          opened_at?: string
          pnl?: number
          quantity?: number
          session_id?: string
          signal_time?: number
          slippage_cost?: number
          source?: string
          stop_loss?: number
          symbol?: string
          take_profit?: number
        }
        Relationships: []
      }
      smc_runs: {
        Row: {
          created_at: string
          id: string
          range_from: string
          range_to: string
          summary: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id: string
          range_from: string
          range_to: string
          summary: NonNullable<Json>
        }
        Update: {
          created_at?: string
          id?: string
          range_from?: string
          range_to?: string
          summary?: NonNullable<Json>
        }
        Relationships: []
      }
      smc_signals: {
        Row: {
          confirmation: string
          cost_r: number | null
          created_at: string
          details: NonNullable<Json>
          direction: string
          divergence: string
          entry: number
          exit_at: string | null
          exit_price: number | null
          exit_reason: string | null
          explanation: string
          fill_price: number | null
          filled_at: string | null
          generated_at: string
          gross_r: number | null
          htf_trend: string
          id: string
          liquidity: string
          net_pct: number | null
          net_r: number | null
          poi: string
          reached: boolean
          rr: number
          run_id: string
          spike_ratio: number
          status: string
          stop: number
          study: string
          symbol: string
          target: number
          target_basis: string
        }
        ComputedFields: never
        Insert: {
          confirmation: string
          cost_r?: number | null
          created_at?: string
          details: NonNullable<Json>
          direction: string
          divergence: string
          entry: number
          exit_at?: string | null
          exit_price?: number | null
          exit_reason?: string | null
          explanation: string
          fill_price?: number | null
          filled_at?: string | null
          generated_at: string
          gross_r?: number | null
          htf_trend: string
          id: string
          liquidity: string
          net_pct?: number | null
          net_r?: number | null
          poi: string
          reached?: boolean
          rr: number
          run_id: string
          spike_ratio: number
          status: string
          stop: number
          study?: string
          symbol: string
          target: number
          target_basis: string
        }
        Update: {
          confirmation?: string
          cost_r?: number | null
          created_at?: string
          details?: NonNullable<Json>
          direction?: string
          divergence?: string
          entry?: number
          exit_at?: string | null
          exit_price?: number | null
          exit_reason?: string | null
          explanation?: string
          fill_price?: number | null
          filled_at?: string | null
          generated_at?: string
          gross_r?: number | null
          htf_trend?: string
          id?: string
          liquidity?: string
          net_pct?: number | null
          net_r?: number | null
          poi?: string
          reached?: boolean
          rr?: number
          run_id?: string
          spike_ratio?: number
          status?: string
          stop?: number
          study?: string
          symbol?: string
          target?: number
          target_basis?: string
        }
        Relationships: []
      }
      smc_skips: {
        Row: {
          at: string
          detail: string
          direction: string
          id: string
          reason: string
          run_id: string
          symbol: string
        }
        ComputedFields: never
        Insert: {
          at: string
          detail: string
          direction: string
          id: string
          reason: string
          run_id: string
          symbol: string
        }
        Update: {
          at?: string
          detail?: string
          direction?: string
          id?: string
          reason?: string
          run_id?: string
          symbol?: string
        }
        Relationships: []
      }
      st_account: {
        Row: {
          checked_at: string | null
          coins: NonNullable<Json>
          equity: number
          error: string | null
          id: number
          last_minute: number | null
          liquidations: number
          main_balance: number
          maintenance: number
          open_count: number
          revision: number
          started_at: string | null
          state: Json | null
          status: string
          stopped_at: string | null
          updated_at: string
          wallet: number
        }
        ComputedFields: never
        Insert: {
          checked_at?: string | null
          coins?: NonNullable<Json>
          equity?: number
          error?: string | null
          id: number
          last_minute?: number | null
          liquidations?: number
          main_balance?: number
          maintenance?: number
          open_count?: number
          revision?: number
          started_at?: string | null
          state?: Json | null
          status?: string
          stopped_at?: string | null
          updated_at?: string
          wallet?: number
        }
        Update: {
          checked_at?: string | null
          coins?: NonNullable<Json>
          equity?: number
          error?: string | null
          id?: number
          last_minute?: number | null
          liquidations?: number
          main_balance?: number
          maintenance?: number
          open_count?: number
          revision?: number
          started_at?: string | null
          state?: Json | null
          status?: string
          stopped_at?: string | null
          updated_at?: string
          wallet?: number
        }
        Relationships: []
      }
      st_signals: {
        Row: {
          created_at: string
          decision: string
          mode: string
          reason: string | null
          side: string
          signal_id: string
          signal_time: string
          symbol: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decision: string
          mode: string
          reason?: string | null
          side: string
          signal_id: string
          signal_time: string
          symbol: string
        }
        Update: {
          created_at?: string
          decision?: string
          mode?: string
          reason?: string | null
          side?: string
          signal_id?: string
          signal_time?: string
          symbol?: string
        }
        Relationships: []
      }
      st_trades: {
        Row: {
          closed_mode: string | null
          created_at: string
          entry_fee: number
          entry_price: number
          entry_time: string
          exit_fee: number | null
          exit_price: number | null
          exit_reason: string | null
          exit_time: string | null
          funding: number
          gross: number | null
          leverage: number
          liquidation_price: number
          main_after: number | null
          margin: number
          mark_price: number | null
          net: number | null
          quantity: number
          reversed_from: string | null
          reversed_to: string | null
          side: string
          signal_time: string
          status: string
          symbol: string
          trade_id: string
          unrealized: number | null
          updated_at: string
          wallet_after: number | null
        }
        ComputedFields: never
        Insert: {
          closed_mode?: string | null
          created_at?: string
          entry_fee: number
          entry_price: number
          entry_time: string
          exit_fee?: number | null
          exit_price?: number | null
          exit_reason?: string | null
          exit_time?: string | null
          funding?: number
          gross?: number | null
          leverage?: number
          liquidation_price: number
          main_after?: number | null
          margin: number
          mark_price?: number | null
          net?: number | null
          quantity: number
          reversed_from?: string | null
          reversed_to?: string | null
          side: string
          signal_time: string
          status?: string
          symbol: string
          trade_id: string
          unrealized?: number | null
          updated_at?: string
          wallet_after?: number | null
        }
        Update: {
          closed_mode?: string | null
          created_at?: string
          entry_fee?: number
          entry_price?: number
          entry_time?: string
          exit_fee?: number | null
          exit_price?: number | null
          exit_reason?: string | null
          exit_time?: string | null
          funding?: number
          gross?: number | null
          leverage?: number
          liquidation_price?: number
          main_after?: number | null
          margin?: number
          mark_price?: number | null
          net?: number | null
          quantity?: number
          reversed_from?: string | null
          reversed_to?: string | null
          side?: string
          signal_time?: string
          status?: string
          symbol?: string
          trade_id?: string
          unrealized?: number | null
          updated_at?: string
          wallet_after?: number | null
        }
        Relationships: []
      }
      telegram_logs: {
        Row: {
          claimed_at: string | null
          created_at: string
          delivery_claim: string | null
          delivery_status: string
          delivery_uncertain: boolean
          direction: string | null
          error_message: string | null
          event_id: string
          id: string
          is_test: boolean
          message: string
          next_retry_at: string | null
          retry_count: number
          symbol: string | null
          telegram_message_id: number | null
          trade_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          claimed_at?: string | null
          created_at?: string
          delivery_claim?: string | null
          delivery_status?: string
          delivery_uncertain?: boolean
          direction?: string | null
          error_message?: string | null
          event_id: string
          id?: string
          is_test?: boolean
          message: string
          next_retry_at?: string | null
          retry_count?: number
          symbol?: string | null
          telegram_message_id?: number | null
          trade_id?: string | null
          updated_at?: string
        }
        Update: {
          claimed_at?: string | null
          created_at?: string
          delivery_claim?: string | null
          delivery_status?: string
          delivery_uncertain?: boolean
          direction?: string | null
          error_message?: string | null
          event_id?: string
          id?: string
          is_test?: boolean
          message?: string
          next_retry_at?: string | null
          retry_count?: number
          symbol?: string | null
          telegram_message_id?: number | null
          trade_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      webhook_receipts: {
        Row: {
          accepted: boolean
          event_id: string | null
          id: string
          raw_payload: Json | null
          reason: string | null
          received_at: string
        }
        ComputedFields: never
        Insert: {
          accepted: boolean
          event_id?: string | null
          id?: string
          raw_payload?: Json | null
          reason?: string | null
          received_at?: string
        }
        Update: {
          accepted?: boolean
          event_id?: string | null
          id?: string
          raw_payload?: Json | null
          reason?: string | null
          received_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      bot_commit: { Args: { p: Json }; Returns: Json }
      bot_slots_json: { Args: { p_mode: string }; Returns: Json }
      claim_telegram_delivery: {
        Args: { claim_id: string; log_id: string }
        Returns: {
          claimed_at: string | null
          created_at: string
          delivery_claim: string | null
          delivery_status: string
          delivery_uncertain: boolean
          direction: string | null
          error_message: string | null
          event_id: string
          id: string
          is_test: boolean
          message: string
          next_retry_at: string | null
          retry_count: number
          symbol: string | null
          telegram_message_id: number | null
          trade_id: string | null
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "telegram_logs"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      commit_engine_candle: { Args: { p: Json }; Returns: Json }
      cstf_commit: { Args: { p: Json }; Returns: Json }
      cstf_report_status: { Args: { p: Json }; Returns: boolean }
      engine_heartbeat: { Args: { p: Json }; Returns: boolean }
      fib_report: {
        Args: { p_from: string; p_source: string; p_to: string }
        Returns: Json
      }
      process_signal_event: {
        Args: { p: Json; tg_message: string }
        Returns: Json
      }
      robot_add_counts: { Args: { a: Json; b: Json }; Returns: Json }
      robot_commit: { Args: { p: Json }; Returns: Json }
      robot_commit_audited: { Args: { p: Json }; Returns: Json }
      robot_commit_verified: { Args: { p: Json }; Returns: Json }
      robot_correct_initial_balance: {
        Args: { p_start: number }
        Returns: number
      }
      robot_deposit: { Args: { amount: number }; Returns: number }
      robot_emergency_stop: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      robot_queue_telegram: {
        Args: {
          p_direction: string
          p_event: string
          p_message: string
          p_symbol: string
          p_trade: string
        }
        Returns: undefined
      }
      robot_resume: { Args: Record<PropertyKey, never>; Returns: undefined }
      sim_change_balance: {
        Args: { new_balance: number; restart: boolean }
        Returns: Json
      }
      sim_deposit: { Args: { amount: number }; Returns: Json }
      sim_finish_trade: {
        Args: {
          notify_result: boolean
          px: number
          reason: string
          trade_uuid: string
          ts: string
        }
        Returns: undefined
      }
      sim_manual_close: { Args: { trade_uuid: string }; Returns: Json }
      sim_set_enabled: { Args: { on_off: boolean }; Returns: undefined }
      simulate_engine_candle: { Args: { p: Json }; Returns: undefined }
      st_commit: { Args: { p: Json }; Returns: Json }
      st_report_status: { Args: { p: Json }; Returns: boolean }
      stop_engine: { Args: { p_instance: string }; Returns: boolean }
      terminal_statistics: { Args: Record<PropertyKey, never>; Returns: Json }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const

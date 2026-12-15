# Plan-43 Fibonacci scalping signal monitor — separate service, public Binance market data only (no orders, no API key).
FROM oven/bun:1.3.10
WORKDIR /app
COPY research/plan-43 ./research/plan-43
CMD ["bun", "run", "research/plan-43/live.ts"]

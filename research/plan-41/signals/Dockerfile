# Plan-42 research signal tracker — separate service, public Binance market data only (no orders, no API key).
FROM oven/bun:1.3.10
RUN apt-get update && apt-get install -y --no-install-recommends unzip && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY research/plan-41/orderflow.ts ./research/plan-41/orderflow.ts
COPY research/plan-41/signals ./research/plan-41/signals
CMD ["bun", "run", "research/plan-41/signals/live.ts"]

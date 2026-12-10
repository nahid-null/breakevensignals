FROM oven/bun:1.3.10
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY engine-worker ./engine-worker
COPY src/lib/config.ts ./src/lib/config.ts
COPY src/lib/engine ./src/lib/engine
COPY src/lib/robot ./src/lib/robot
COPY src/lib/futures-bot ./src/lib/futures-bot
COPY src/lib/parity ./src/lib/parity
COPY research/plan-24/CRT_HTF_Zones_Session_Filter_Update.pine ./research/plan-24/CRT_HTF_Zones_Session_Filter_Update.pine
CMD ["bun", "run", "engine-worker/main.ts"]
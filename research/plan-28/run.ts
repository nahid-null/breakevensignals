import { fileURLToPath } from "node:url";
import { ANALYSIS_BARS, FROM, MONTHS, OUTPUT, REPORTS, SIGNAL_END, SPOT_BARS } from "./protocol";

const env = { ...process.env, PLAN22_FROM: String(FROM), PLAN22_SIGNAL_END: String(SIGNAL_END),
  PLAN22_SIGNAL_MONTHS: MONTHS.join(","), PLAN22_SPOT_BARS: String(SPOT_BARS),
  PLAN22_ANALYSIS_BARS: String(ANALYSIS_BARS), PLAN22_OUTPUT: OUTPUT, PLAN22_REPORTS: REPORTS };
const study = Bun.spawn([process.execPath, fileURLToPath(new URL("../plan-22/backtest.ts", import.meta.url))], { env, stdout: "inherit", stderr: "inherit" });
const status = await study.exited;
if (status !== 0) process.exit(status);
const report = Bun.spawn(["python3", fileURLToPath(new URL("./report.py", import.meta.url))], { env, stdout: "inherit", stderr: "inherit" });
process.exit(await report.exited);
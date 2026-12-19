import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
const [command, ...args] = process.argv.slice(2);
const entry = existsSync("src/index.ts") ? "src/index.ts" : "src/lab/public-entry.tsx";
const result = spawnSync("remotion", [command, entry, ...args], { stdio: "inherit" });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;

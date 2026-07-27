import { spawn } from "node:child_process";

const command = process.argv[2] ?? "dev";
const args = process.argv.slice(3);
const child = spawn(
  process.execPath,
  ["node_modules/vinext/dist/cli.js", command, ...args],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      WRANGLER_LOG_PATH: ".wrangler/wrangler.log",
    },
  },
);

child.on("exit", (code) => process.exit(code ?? 1));

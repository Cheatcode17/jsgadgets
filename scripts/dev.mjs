import { spawn } from "node:child_process";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const apiAlreadyRunning = await fetch("http://127.0.0.1:8787/api/health")
  .then((response) => response.ok)
  .catch(() => false);
const children = [];

if (!apiAlreadyRunning) {
  children.push(spawn(process.execPath, [join(root, "server", "index.mjs")], { cwd: root, stdio: "inherit" }));
}
children.push(spawn(process.execPath, [join(root, "node_modules", "vite", "bin", "vite.js"), "--host", "0.0.0.0"], { cwd: root, stdio: "inherit" }));

let shuttingDown = false;
const shutdown = (exitCode = 0) => {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    if (child.exitCode === null) child.kill();
  }
  process.exitCode = exitCode;
};

for (const child of children) {
  child.on("error", (error) => {
    console.error(error);
    shutdown(1);
  });
  child.on("exit", (code, signal) => {
    if (!shuttingDown) shutdown(code ?? (signal ? 1 : 0));
  });
}

process.on("SIGINT", () => shutdown());
process.on("SIGTERM", () => shutdown());
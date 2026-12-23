import { spawn } from "node:child_process";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const children = [];
let shuttingDown = false;

const shutdown = (exitCode = 0) => {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    if (child.exitCode === null) child.kill();
  }
  process.exitCode = exitCode;
};

process.on("SIGINT", () => shutdown());
process.on("SIGTERM", () => shutdown());

const startChild = (command, args) => {
  const child = spawn(command, args, { cwd: root, stdio: "inherit" });
  children.push(child);
  child.on("error", (error) => {
    console.error(error);
    shutdown(1);
  });
  child.on("exit", (code, signal) => {
    if (!shuttingDown) shutdown(code ?? (signal ? 1 : 0));
  });
  return child;
};

const waitForApp = async () => {
  for (let attempt = 0; attempt < 120 && !shuttingDown; attempt += 1) {
    try {
      const response = await fetch("http://127.0.0.1:81");
      if (response.ok) return;
    } catch {
      // The app may need a moment to start.
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  if (!shuttingDown) throw new Error("The app did not become available at http://127.0.0.1:81");
};

startChild(process.execPath, [join(root, "scripts", "dev.mjs")]);

try {
  await waitForApp();
  if (!shuttingDown) startChild("cloudflared", ["tunnel", "--url", "http://127.0.0.1:81"]);
} catch (error) {
  console.error(error.message);
  shutdown(1);
}
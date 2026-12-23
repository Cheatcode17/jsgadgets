import { stdin, stdout } from "node:process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  createAdminUser,
  normalizeUsername,
  readAdminUsers,
  validatePassword,
  validateUsername,
  writeAdminUsers,
} from "./admin-auth.mjs";

const usersPath = join(dirname(fileURLToPath(import.meta.url)), "admin-users.json");
const [action, rawUsername] = process.argv.slice(2);

function promptHidden(label) {
  if (!stdin.isTTY || typeof stdin.setRawMode !== "function") {
    throw new Error("Run this command in an interactive terminal so passwords are not exposed.");
  }

  stdout.write(label);
  stdin.setRawMode(true);
  stdin.resume();

  return new Promise((resolve, reject) => {
    let value = "";
    const finish = (error) => {
      stdin.off("data", onData);
      stdin.setRawMode(false);
      stdout.write("\n");
      error ? reject(error) : resolve(value);
    };
    const onData = (chunk) => {
      for (const character of chunk.toString("utf8")) {
        if (character === "\u0003") return finish(new Error("Cancelled"));
        if (character === "\r" || character === "\n") return finish();
        if (character === "\u007f" || character === "\b") value = value.slice(0, -1);
        else if (character >= " ") value += character;
      }
    };
    stdin.on("data", onData);
  });
}

async function main() {
  if (!["add", "reset", "remove"].includes(action) || !rawUsername || !validateUsername(rawUsername)) {
    throw new Error("Usage: npm run admin:user -- <add|reset|remove> <username> (username: 3-32 letters, numbers, . _ -)");
  }

  const username = normalizeUsername(rawUsername);
  const users = await readAdminUsers(usersPath);
  const existingIndex = users.findIndex((user) => normalizeUsername(user.username) === username);

  if (action === "remove") {
    if (existingIndex < 0) throw new Error(`Admin account '${username}' was not found.`);
    if (users.length === 1) throw new Error("Cannot remove the last admin account.");
    users.splice(existingIndex, 1);
    await writeAdminUsers(usersPath, users);
    stdout.write(`Removed admin account '${username}'.\n`);
    return;
  }

  if (action === "add" && existingIndex >= 0) throw new Error(`Admin account '${username}' already exists; use reset instead.`);
  if (action === "reset" && existingIndex < 0) throw new Error(`Admin account '${username}' was not found.`);

  const password = await promptHidden("New password (minimum 12 characters): ");
  const confirmation = await promptHidden("Confirm password: ");
  if (!validatePassword(password)) throw new Error("Password must be between 12 and 256 characters.");
  if (password !== confirmation) throw new Error("Passwords do not match.");

  const user = createAdminUser(username, password);
  if (existingIndex >= 0) users[existingIndex] = user;
  else users.push(user);
  await writeAdminUsers(usersPath, users);
  stdout.write(`${action === "add" ? "Created" : "Reset"} admin account '${username}'.\n`);
}

try {
  await main();
} catch (error) {
  stdout.write(`${error.message}\n`);
  process.exitCode = 1;
}
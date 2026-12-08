const { spawn } = require("child_process");
const path = require("path");

const isWin = process.platform === "win32";
const npmCmd = isWin ? "npm.cmd" : "npm";

const serverProc = spawn(npmCmd, ["run", "dev"], {
  cwd: path.join(__dirname, "server"),
  stdio: "inherit",
  shell: isWin,
});

const clientProc = spawn(npmCmd, ["run", "dev"], {
  cwd: path.join(__dirname, "client"),
  stdio: "inherit",
  shell: isWin,
});

const shutdown = () => {
  serverProc.kill();
  clientProc.kill();
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

serverProc.on("exit", (code) => {
  if (code !== null && code !== 0) {
    clientProc.kill();
    process.exit(code);
  }
});

clientProc.on("exit", (code) => {
  if (code !== null && code !== 0) {
    serverProc.kill();
    process.exit(code);
  }
});

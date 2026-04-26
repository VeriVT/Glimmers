import { existsSync, mkdirSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const outDir = resolve(process.cwd(), "out");
const distDir = resolve(process.cwd(), "dist");
const targetZip = join(distDir, "faith-points-extension.zip");

if (!existsSync(outDir)) {
  throw new Error(
    "Missing out/ build output. Run `npm run build` before creating a Twitch upload zip."
  );
}

mkdirSync(distDir, { recursive: true });
rmSync(targetZip, { force: true });

function runOrThrow(command, args, options = {}) {
  const result = spawnSync(command, args, {
    cwd: options.cwd ?? process.cwd(),
    stdio: "inherit",
    shell: false
  });

  if (result.error) {
    throw result.error;
  }

  if (typeof result.status === "number" && result.status !== 0) {
    throw new Error(`Command failed: ${command} ${args.join(" ")}`);
  }
}

if (process.platform === "win32") {
  runOrThrow("powershell", [
    "-NoProfile",
    "-Command",
    `Compress-Archive -Path "${outDir}\\*" -DestinationPath "${targetZip}" -Force`
  ]);
} else {
  runOrThrow("zip", ["-r", targetZip, "."], { cwd: outDir });
}

console.log(`Created Twitch upload archive: ${targetZip}`);

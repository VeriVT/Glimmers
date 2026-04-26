import { readFileSync, existsSync } from "node:fs";

const files = ["out/panel/index.html", "out/config/index.html"];

for (const file of files) {
  if (!existsSync(file)) {
    throw new Error(`Missing expected exported file: ${file}`);
  }

  const html = readFileSync(file, "utf8");
  const firstScriptMatch = html.match(/<script[^>]+src="([^"]+)"/i);

  if (!firstScriptMatch) {
    throw new Error(`No script tags found in ${file}`);
  }

  if (!firstScriptMatch[1].includes("twitch-ext.min.js")) {
    throw new Error(
      `The first script tag in ${file} is not the Twitch helper. Verify layout/script ordering before upload.`
    );
  }
}

console.log("Twitch helper verified as first script in exported extension HTML.");

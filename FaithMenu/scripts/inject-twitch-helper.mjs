import { existsSync, readFileSync, writeFileSync } from "node:fs";

const TARGET_FILES = ["out/panel/index.html", "out/config/index.html"];
const HELPER_SRC = "https://extension-files.twitch.tv/helper/v1/twitch-ext.min.js";
const HELPER_TAG = `<script src="${HELPER_SRC}"></script>`;

for (const file of TARGET_FILES) {
  if (!existsSync(file)) {
    throw new Error(`Missing expected exported file: ${file}`);
  }

  let html = readFileSync(file, "utf8");

  html = html.replace(
    /<link[^>]+href="https:\/\/extension-files\.twitch\.tv\/helper\/v1\/twitch-ext\.min\.js"[^>]*>/i,
    ""
  );

  html = html.replace(
    /<script>\(self\.__next_s=self\.__next_s\|\|\[\]\)\.push\(\["https:\/\/extension-files\.twitch\.tv\/helper\/v1\/twitch-ext\.min\.js",\{\}\]\)<\/script>/i,
    ""
  );

  if (!html.includes(HELPER_TAG)) {
    html = html.replace("<head>", `<head>${HELPER_TAG}`);
  }

  writeFileSync(file, html, "utf8");
}

console.log("Injected Twitch helper as the first script tag in exported HTML.");

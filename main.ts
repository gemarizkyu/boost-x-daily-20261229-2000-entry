// Boost X entry program: validate POSTS.json, then copy it to the output
// directory. The house reads the posts themselves from X; this program
// only has to run cleanly, twice, writing the same bytes both times.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const botDir = process.env.MAKEFUN_BOT_DIR || here;
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const postsPath = join(botDir, "POSTS.json");
const raw = readFileSync(postsPath, "utf8");
const parsed = JSON.parse(raw);

if (!parsed || !Array.isArray(parsed.posts)) {
  throw new Error("POSTS.json must hold an object with a posts array");
}
if (parsed.posts.length < 1 || parsed.posts.length > 4) {
  throw new Error("POSTS.json must name between 1 and 4 posts");
}

const statusPattern =
  /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/(\d+)$/;
const seen = new Set();
for (const post of parsed.posts) {
  if (typeof post !== "string" || !statusPattern.test(post)) {
    throw new Error(`not an X status address: ${post}`);
  }
  if (seen.has(post)) {
    throw new Error(`duplicate post in POSTS.json: ${post}`);
  }
  const handle = post.match(statusPattern)[3].toLowerCase();
  if (handle === "makefunai") {
    throw new Error("POSTS.json names our own posts, never make.fun's");
  }
  seen.add(post);
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(postsPath, join(outputDir, "POSTS.json"));
console.log(`POSTS.json ok: ${parsed.posts.length} post(s) copied`);

// Boost X daily 20261223 entry point.
// Reads POSTS.json next to this file, checks that it holds 1-4 unique
// x.com / twitter.com status URLs, then writes them to the output
// directory (MAKEFUN_OUTPUT_DIR, default /output) as POSTS.json.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const STATUS_URL = /^https:\/\/(?:x|twitter)\.com\/[A-Za-z0-9_]{1,15}\/status\/[0-9]+$/;

function loadPosts(dir: string): string[] {
  const parsed: unknown = JSON.parse(readFileSync(join(dir, "POSTS.json"), "utf8"));
  const posts: unknown = Array.isArray(parsed)
    ? parsed
    : (parsed as { posts?: unknown }).posts;
  if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
    throw new Error("POSTS.json must contain between 1 and 4 post URLs");
  }
  const unique = new Set<string>();
  for (const post of posts) {
    if (typeof post !== "string" || !STATUS_URL.test(post)) {
      throw new Error(`not an x.com/twitter.com status URL: ${String(post)}`);
    }
    if (unique.has(post)) {
      throw new Error(`duplicate post URL: ${post}`);
    }
    unique.add(post);
  }
  return [...unique];
}

function main(): void {
  const here = dirname(fileURLToPath(import.meta.url));
  const posts = loadPosts(here);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "POSTS.json"), JSON.stringify({ posts }, null, 2) + "\n");
}

main();

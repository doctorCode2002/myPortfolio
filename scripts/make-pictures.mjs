/**
 * Makes the AVIF sizes listed in lib/pictures.json, next to each WebP in
 * public/: /robots/cap.webp gives /robots/cap-450.avif and so on.
 *
 * usage: npm run pictures            the ones that are missing
 *        npm run pictures -- --all   every one again
 */
import { existsSync } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const PUBLIC = fileURLToPath(new URL("../public", import.meta.url));
const all = process.argv.includes("--all");
const list = JSON.parse(
  await readFile(new URL("../lib/pictures.json", import.meta.url), "utf8")
);

async function make([path, { width, height, widths }]) {
  const source = `${PUBLIC}${path}.webp`;
  const real = await sharp(source).metadata();
  if (real.width !== width || real.height !== height) {
    throw new Error(
      `${path}.webp is ${real.width}x${real.height}, not ${width}x${height}`
    );
  }
  for (const w of widths) {
    if (w > width) throw new Error(`${path}: ${w} is wider than the picture`);
    const out = `${PUBLIC}${path}-${w}.avif`;
    if (!all && existsSync(out)) continue;
    await sharp(source).resize(w).avif({ quality: 50, effort: 5 }).toFile(out);
    console.log(`${path}-${w}.avif`, (await stat(out)).size);
  }
}

// Four at a time: quick, without filling the memory.
const queue = Object.entries(list);
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let next = queue.shift(); next; next = queue.shift()) await make(next);
  })
);

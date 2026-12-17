import { readdirSync, readFileSync, mkdirSync, writeFileSync, statSync } from "node:fs";
import { join, dirname } from "node:path";

const base = (process.argv[2] || "").replace(/\/$/, "");
if (!base.startsWith("http")) {
  console.error("Falta la dirección. Ejemplo: node tools/descargar-fotos.mjs https://tu-sitio.lovable.app");
  process.exit(1);
}

function* walk(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (p.endsWith(".asset.json")) yield p;
  }
}

let ok = 0, fail = 0;
for (const file of walk("src/assets")) {
  const { url } = JSON.parse(readFileSync(file, "utf8"));
  if (!url?.startsWith("/")) continue;
  try {
    const res = await fetch(base + url);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const dest = join("public", url);
    mkdirSync(dirname(dest), { recursive: true });
    writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
    console.log("OK    ", url);
    ok++;
  } catch (e) {
    console.log("FALLÓ ", url, "-", e.message);
    fail++;
  }
}
console.log(`\nListo: ${ok} descargadas, ${fail} con error.`);  
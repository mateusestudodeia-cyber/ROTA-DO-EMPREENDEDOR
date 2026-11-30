// Percepção do vídeo pelo Claude Video Vision (MCP local, sem API paga, CPU).
// Uso: node motor/percepcao/percebe.mjs epNN [janela_s=60]
// Saída: episodios/epNN/build/avaliacao/ → transcricao.json, quadros/*.jpg, info.json
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const ep = process.argv[2]; const janela = Number(process.argv[3] || 60);
const video = join(here, "..", "..", "episodios", ep, `${ep}.mp4`);
const out = join(here, "..", "..", "episodios", ep, "build", "avaliacao");
mkdirSync(join(out, "quadros"), { recursive: true });
const hms = s => [Math.floor(s / 3600), Math.floor(s / 60) % 60, Math.floor(s % 60)].map(n => String(n).padStart(2, "0")).join(":");
const t = new StdioClientTransport({ command: process.execPath, args: [join(here, "node_modules/claude-video-vision/dist/index.js")], stderr: "ignore" });
const c = new Client({ name: "avaliacao", version: "1.0.0" }); await c.connect(t);
const info = await c.callTool({ name: "video_info", arguments: { path: video } });
const meta = JSON.parse(info.content[0].text); writeFileSync(join(out, "info.json"), JSON.stringify(meta, null, 1));
const total = meta.duration_seconds; const trans = []; let nq = 0;
for (let s = 0; s < total; s += janela) {
  const e = Math.min(total, s + janela);
  const r = await c.callTool({ name: "video_watch", arguments: { path: video, start_time: hms(s), end_time: hms(e), view_sample: 4 } });
  for (const b of r.content) {
    if (b.type === "image") writeFileSync(join(out, "quadros", `q${String(++nq).padStart(3, "0")}_${hms(s).replace(/:/g, "")}.jpg`), Buffer.from(b.data, "base64"));
    if (b.type === "text" && b.text.includes('"transcription"')) {
      const m = b.text.match(/\{\s*\n?\s*"backend"[\s\S]*\}/); // bloco de áudio em JSON
      try { const j = JSON.parse(m[0]); trans.push(...(j.transcription || [])); } catch { trans.push({ start: hms(s), end: hms(e), text: "(falha ao ler a transcrição desta janela)" }); }
    }
  }
}
writeFileSync(join(out, "transcricao.json"), JSON.stringify(trans, null, 1));
console.log(`ok ${ep}: ${total}s, ${nq} quadros, ${trans.length} trechos de fala`);
await c.close();

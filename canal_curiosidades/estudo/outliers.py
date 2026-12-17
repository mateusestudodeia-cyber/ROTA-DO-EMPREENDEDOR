"""Estudo de virais: vídeos que explodiram em canais de curiosidade/explicativos (BR e gringos).
Outlier = views ÷ mediana do canal. Só feeds RSS públicos do YouTube (15 vídeos mais recentes por lista).
Separa vídeos longos (UULF) e Shorts (UUSH). Saída: estudo/outliers.json e estudo/outliers.md
Uso: python3 canal_curiosidades/estudo/outliers.py"""
import html, json, os, re, statistics, time, urllib.request

AQUI = os.path.dirname(os.path.abspath(__file__))
UA = {"User-Agent": "Mozilla/5.0 (estudo de titulos; uso educacional)"}
CANAIS = {
    "BR": ["@CienciaTodoDia", "@manualdomundo", "@CanalNostalgia", "@FatosDesconhecidos", "@Curiosamente",
           "@SpaceToday", "@Schwarza", "@EiNerd", "@Mundoemfoco", "@MisteriosdoMundo", "@PeeWeeBR", "@incrivelpontoclub",
           "@BrightSidePortugues", "@cortesdoflow", "@ProfessorHOC"],
    "GLOBAL": ["@kurzgesagt", "@veritasium", "@zackdfilms", "@Vsauce", "@RealLifeLore", "@TheInfographicsShow",
               "@BrightSide", "@WhatIfScienceShow", "@Ridddle", "@MarkRober", "@CGPGrey", "@HalfAsInteresting",
               "@Wendoverproductions", "@TEDEd", "@johnnyharris", "@Fern-TV", "@sideprojects", "@HaiTrinh"],
}

def get(u):
    time.sleep(0.8)
    return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=20).read().decode("utf-8", "ignore")

linhas = []
for regiao, handles in CANAIS.items():
    for h in handles:
        try:
            pg = get(f"https://www.youtube.com/{h}")
            m = re.search(r'"(?:externalId|channelId)":"(UC[\w-]{22})"', pg)
            if not m:
                print("sem id", h); continue
            cid = m.group(1)
            for tipo, pref in (("longo", "UULF"), ("short", "UUSH")):
                try:
                    xml = get(f"https://www.youtube.com/feeds/videos.xml?playlist_id={pref}{cid[2:]}")
                except Exception:
                    continue
                vids = [(html.unescape(t), vid, int(v)) for vid, t, v in
                        re.findall(r"<entry>.*?<yt:videoId>(.*?)</yt:videoId>.*?<title>(.*?)</title>.*?views=\"(\d+)\"", xml, re.S)]
                if len(vids) < 5:
                    continue
                med = statistics.median(v for _, _, v in vids) or 1
                for t, vid, v in vids:
                    linhas.append({"regiao": regiao, "canal": h, "tipo": tipo, "titulo": t, "id": vid,
                                   "views": v, "mediana": int(med), "outlier": round(v / med, 2)})
                print("ok", regiao, h, tipo, len(vids), "mediana", int(med), flush=True)
        except Exception as e:
            print("erro", h, str(e)[:80])

linhas.sort(key=lambda x: -x["outlier"])
json.dump(linhas, open(os.path.join(AQUI, "outliers.json"), "w"), ensure_ascii=False, indent=1)
out = ["# Vídeos que explodiram em canais de curiosidade (outlier = views ÷ mediana do canal)", "",
       f"{len(linhas)} vídeos de {len({l['canal'] for l in linhas})} canais. Fonte: feeds RSS públicos do YouTube.", ""]
for tipo in ("short", "longo"):
    out += [f"## {'Shorts' if tipo == 'short' else 'Vídeos longos'}", "", "| Outlier | Views | Canal | Título |", "|---|---|---|---|"]
    out += [f"| {l['outlier']:.1f}× | {l['views']:,} | {l['canal']} | {l['titulo'].replace('|', '/')} |"
            for l in linhas if l["tipo"] == tipo and l["outlier"] >= 1.5][:40]
    out.append("")
open(os.path.join(AQUI, "outliers.md"), "w").write("\n".join(out))
print("salvo", len(linhas))

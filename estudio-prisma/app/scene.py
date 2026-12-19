"""Preparação de cena: organização por regras, 100% local e sem IA.

Isto NÃO analisa a ideia semanticamente nem garante consistência temporal.
Apenas estrutura os campos que o usuário revisa e monta o prompt final.
"""
import re

CAMPOS = ["assunto", "acao", "cenario", "camera", "iluminacao", "aparencia", "evitar"]

CAMERAS = {"": "", "plano fixo": "static camera, locked-off shot", "travelling lento": "slow tracking shot",
           "câmera na mão": "handheld camera", "aproximação (zoom in)": "slow push-in", "plano aéreo": "aerial shot"}
LUZ = {"": "", "luz natural": "natural daylight", "hora dourada": "golden hour light",
       "noite": "night, low light", "estúdio": "soft studio lighting", "neon": "neon lighting"}
ESTILO = {"": "", "realista": "photorealistic, natural colors, film look", "documental": "documentary footage look",
          "animação 3D": "3D animation style", "ilustração": "illustrated, painterly style"}

def preparar(ideia: str) -> dict:
    """Heurística simples: primeira frase -> assunto/ação; 'em/no/na' -> cenário; 'sem X' -> evitar."""
    ideia = " ".join(ideia.split())
    evitar = ", ".join(m.strip() for m in re.findall(r"\b(?:sem|evitar|não (?:quero|mostrar))\s+([^.,;]+)", ideia, re.I))
    limpo = re.sub(r"\b(?:sem|evitar|não (?:quero|mostrar))\s+[^.,;]+[.,;]?", "", ideia, flags=re.I).strip(" ,.;")
    cen = re.search(r"\b(?:em|no|na|num|numa|dentro d[eao])\s+(.+?)(?:[.,;]|$)", limpo, re.I)
    cenario = cen.group(0).strip() if cen else ""
    nucleo = limpo.replace(cenario, "").strip(" ,.;") if cenario else limpo
    return {"assunto": nucleo, "acao": "", "cenario": cenario, "camera": "", "iluminacao": "",
            "aparencia": "", "evitar": evitar}

def montar_prompt(cena: dict) -> tuple[str, str]:
    partes = [cena.get("assunto", ""), cena.get("acao", ""), cena.get("cenario", ""),
              CAMERAS.get(cena.get("camera", ""), cena.get("camera", "")),
              LUZ.get(cena.get("iluminacao", ""), cena.get("iluminacao", "")),
              ESTILO.get(cena.get("aparencia", ""), cena.get("aparencia", ""))]
    prompt = ", ".join(p.strip() for p in partes if p and p.strip())
    return prompt, (cena.get("evitar") or "").strip()

def validar_cena(cena):
    if not isinstance(cena, dict):
        raise ValueError("cena inválida")
    out = {}
    for k in CAMPOS:
        v = cena.get(k, "")
        if not isinstance(v, str):
            raise ValueError(f"campo {k} deve ser texto")
        out[k] = v.strip()[:400]
    if not out["assunto"]:
        raise ValueError("o assunto da cena não pode ficar vazio")
    return out

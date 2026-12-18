"""Gera ideias de vídeo de curiosidade com o LLM local (llama.cpp servindo Qwen2.5-7B, via o módulo de LLM do
MoneyPrinterTurbo). Usa o prompt de ideias; o ranking de viralidade vem do estudo de outliers (estudo/outliers.json).

Uso: python gerar_ideias.py [quantidade]
Saída: ideias/ideias_<data>.json
"""
import json
import sys
from datetime import date
from pathlib import Path

MPT = Path('/home/user/harry0703/MoneyPrinterTurbo')
AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(MPT))

from app.services import llm  # noqa: E402
from app.config import config  # noqa: E402

PADROES = """Você é roteirista de um canal de curiosidades em português do Brasil que explica coisas com mapa,
número animado e comparação. Os vídeos que mais viralizam têm: um fato que contraria a intuição; um número
impressionante comparado a algo do dia a dia; um "culpado" ou mistério; uma pergunta que a pessoa quer responder;
ângulo de medo, dinheiro, corpo, espaço ou ciência extrema. Evite temas políticos e de religião.
Títulos curtos (até 8 palavras), em caixa alta nas palavras-chave, que criem curiosidade sem mentir."""


def pedir(quantidade):
    prompt = f"""{PADROES}

Gere {quantidade} ideias de vídeos de 80 a 100 segundos, ordenadas da mais viral para a menos viral.
Responda SOMENTE um array JSON (lista de objetos), sem texto antes ou depois. Cada objeto tem:
- "titulo": título curto
- "gancho": primeira frase falada (até 12 palavras)
- "pergunta": a pergunta que o vídeo responde
- "fatos_chave": 3 fatos com número (precisam ser verificáveis; não invente)
- "visual": mapa, espaço, corpo, dinheiro, comparação ou outro
- "motivo_viral": por que isso prende (uma frase)
"""
    texto = llm._generate_response(prompt, app_config=config.app, request_timeout=900, max_retries=1)
    texto = llm._strip_code_fence(texto)
    dados = llm._extract_embedded_json(texto, '[' if texto.lstrip().startswith('[') or '[' in texto[:200] else '{')
    if isinstance(dados, dict):
        dados = dados.get('ideias', [dados])
    return {'ideias': dados}


if __name__ == '__main__':
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 12
    dados = pedir(n)
    saida = AQUI / f'ideias_{date.today().isoformat()}.json'
    saida.write_text(json.dumps(dados, ensure_ascii=False, indent=2))
    for i, it in enumerate(dados.get('ideias', []), 1):
        print(f"{i:2d}. {it.get('titulo')}  |  {it.get('gancho')}")
    print(saida)

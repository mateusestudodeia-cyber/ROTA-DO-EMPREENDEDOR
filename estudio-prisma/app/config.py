"""Caminhos e limites. Tudo local ao ambiente; nada de serviços externos."""
import os
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
DADOS = Path(os.environ.get("PRISMA_DADOS", RAIZ / "data"))
VIDEOS = DADOS / "videos"
MODELOS = Path(os.environ.get("PRISMA_MODELOS", DADOS / "modelos"))
DB_PATH = DADOS / "prisma.sqlite3"
WEB = RAIZ / "web"

MAX_PROMPT = 1200
MAX_PROJETO = 60

def garantir_pastas():
    for p in (DADOS, VIDEOS, MODELOS):
        p.mkdir(parents=True, exist_ok=True)

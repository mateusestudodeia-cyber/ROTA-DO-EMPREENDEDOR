import threading
from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import Body, FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from . import capacidade, config, db, providers, scene
from .fila import fila

estado_download = {"ativo": False, "log": [], "erro": None}

@asynccontextmanager
async def vida(app):
    config.garantir_pastas()
    db.conectar()
    app.state.recuperados = fila.iniciar()
    yield
    fila.parar.set()

app = FastAPI(title="Estúdio Prisma", lifespan=vida)

def _prov():
    return providers.obter(db.get_config()["provedor"])

class Params(BaseModel):
    largura: int; altura: int; quadros: int
    passos: int = Field(20, ge=4, le=50)
    guia: float = Field(5.0, ge=1, le=10)
    semente: int = Field(0, ge=0, le=2**31 - 1)

def validar_params(p: Params, prov):
    cap = prov.capacidades()
    if (p.largura, p.altura) not in {(w, h) for w, h, _ in cap.resolucoes} | {(h, w) for w, h, _ in cap.resolucoes}:
        raise HTTPException(422, "resolução não suportada pelo modelo instalado")
    if p.quadros not in cap.quadros:
        raise HTTPException(422, f"quantidade de quadros inválida; use {cap.quadros}")
    return p.model_dump()

class NovoTrabalho(BaseModel):
    ideia: str = Field(min_length=3, max_length=config.MAX_PROMPT)
    cena: dict
    params: Params
    projeto: str = Field("", max_length=config.MAX_PROJETO)

def _criar(ideia, cena, params, projeto):
    prov = _prov()
    try:
        cena = scene.validar_cena(cena)
    except ValueError as e:
        raise HTTPException(422, str(e))
    prompt, neg = scene.montar_prompt(cena)
    pr = validar_params(params, prov)
    pr.update(prompt=prompt, negativo=neg)
    return db.criar_job(ideia.strip(), cena, pr, projeto.strip(), prov.capacidades().id)

@app.get("/api/sistema")
def api_sistema():
    prov = _prov(); cap = prov.capacidades(); ok, motivo = prov.pronto()
    from dataclasses import asdict
    return {"sistema": capacidade.sistema(), "modelo": asdict(cap), "geracao_real_disponivel": ok, "motivo_indisponivel": motivo,
            "config": db.get_config(), "fila": fila.status(), "download": estado_download,
            "persistencia": "Os dados ficam em disco local do contêiner. Não há garantia de que sobrevivam ao fim da sessão, e o servidor NÃO continua rodando depois dela.",
            "interrompidos_ao_iniciar": getattr(app.state, "recuperados", 0)}

@app.post("/api/preparar")
def api_preparar(corpo: dict = Body(...)):
    ideia = str(corpo.get("ideia", "")).strip()
    if len(ideia) < 3 or len(ideia) > config.MAX_PROMPT:
        raise HTTPException(422, "descreva a ideia (3 a %d caracteres)" % config.MAX_PROMPT)
    cena = scene.preparar(ideia)
    return {"cena": cena, "prompt": scene.montar_prompt(cena)[0],
            "aviso": "Organização automática por regras simples, sem IA. Revise os campos. O modelo não garante consistência temporal."}

@app.post("/api/prompt")
def api_prompt(cena: dict = Body(...)):
    p, n = scene.montar_prompt(scene.validar_cena(cena)); return {"prompt": p, "negativo": n}

@app.post("/api/estimar")
def api_estimar(p: Params):
    validar_params(p, _prov())
    return capacidade.estimar(p.largura, p.altura, p.quadros, p.passos)

@app.post("/api/trabalhos")
def api_criar(t: NovoTrabalho):
    return {"id": _criar(t.ideia, t.cena, t.params, t.projeto)}

class Lote(BaseModel):
    ideias: list[str] = Field(min_length=1, max_length=50)
    params: Params
    projeto: str = Field("", max_length=config.MAX_PROJETO)

@app.post("/api/lote")
def api_lote(l: Lote):
    ids = []
    for ideia in l.ideias:
        ideia = ideia.strip()
        if ideia:
            ids.append(_criar(ideia, scene.preparar(ideia), l.params, l.projeto))
    return {"ids": ids}

@app.get("/api/trabalhos")
def api_listar(estado: str | None = None, projeto: str | None = None):
    return {"trabalhos": db.listar(estado, projeto), "projetos": db.projetos()}

@app.get("/api/trabalhos/{jid}")
def api_obter(jid: int):
    j = db.obter(jid)
    if not j: raise HTTPException(404, "trabalho não encontrado")
    return j

@app.post("/api/trabalhos/{jid}/cancelar")
def api_cancelar(jid: int):
    if not fila.cancelar_job(jid): raise HTTPException(409, "só dá para cancelar trabalhos aguardando ou em execução")
    return {"ok": True}

@app.post("/api/trabalhos/{jid}/retomar")
def api_retomar(jid: int):
    if not fila.reenfileirar(jid): raise HTTPException(409, "só trabalhos interrompidos ou com erro voltam para a fila (recomeçam do zero)")
    return {"ok": True}

@app.delete("/api/trabalhos/{jid}")
def api_apagar(jid: int):
    j = db.obter(jid)
    if not j: raise HTTPException(404)
    if j["estado"] in ("preparando", "gerando"): raise HTTPException(409, "cancele antes de apagar")
    for k in ("arquivo", "miniatura"):
        if j.get(k): Path(j[k]).unlink(missing_ok=True)
    db.apagar(jid); return {"ok": True}

@app.put("/api/config")
def api_config(c: dict = Body(...)):
    lim = {"max_trabalhos_por_sessao": (1, 100), "max_segundos_por_trabalho": (60, 86400),
           "max_segundos_total": (60, 604800), "max_quadros": (9, 33)}
    for k, (a, b) in lim.items():
        if k in c and not (isinstance(c[k], int) and a <= c[k] <= b): raise HTTPException(422, f"{k} deve estar entre {a} e {b}")
    for k in ("auto_ativo", "pausado"):
        if k in c and not isinstance(c[k], bool): raise HTTPException(422, f"{k} deve ser verdadeiro/falso")
    c.pop("provedor", None)
    r = db.set_config(c)
    with fila.cv: fila.cv.notify_all()
    return r

@app.post("/api/fila/executar")
def api_executar():
    if not db.listar("aguardando"): raise HTTPException(409, "não há trabalhos aguardando")
    fila.executar_um(); return {"ok": True}

@app.post("/api/modelo/baixar")
def api_baixar():
    prov = _prov(); cap = prov.capacidades(); s = capacidade.sistema()
    if estado_download["ativo"]: raise HTTPException(409, "download em andamento")
    if s["disco_livre_gb"] < cap.download_gb * 1.3: raise HTTPException(507, f"espaço insuficiente: livre {s['disco_livre_gb']} GB, preciso de ~{cap.download_gb*1.3:.0f} GB")
    estado_download.update(ativo=True, log=[], erro=None)
    def t():
        try: prov.baixar(lambda m: estado_download["log"].append(m))
        except Exception as e: estado_download["erro"] = str(e)[:300]
        finally: estado_download["ativo"] = False
    threading.Thread(target=t, daemon=True).start(); return {"ok": True}

def _midia(jid, campo, tipo):
    j = db.obter(jid)
    if not j or not j.get(campo) or not Path(j[campo]).is_file(): raise HTTPException(404, "arquivo não existe")
    return FileResponse(j[campo], media_type=tipo, filename=f"prisma-{jid}.{'mp4' if tipo=='video/mp4' else 'jpg'}")

@app.get("/media/{jid}/video")
def media_video(jid: int): return _midia(jid, "arquivo", "video/mp4")

@app.get("/media/{jid}/thumb")
def media_thumb(jid: int): return _midia(jid, "miniatura", "image/jpeg")

app.mount("/", StaticFiles(directory=str(config.WEB), html=True), name="web")

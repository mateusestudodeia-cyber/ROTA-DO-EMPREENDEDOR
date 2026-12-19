"""Worker de fila: executa trabalhos pendentes respeitando limites definidos pelo usuário."""
import os, subprocess, threading, time, traceback
from . import capacidade, config, db, providers
from .providers.base import Cancelado

class Fila:
    def __init__(self):
        self.th = None
        self.parar = threading.Event()
        self.cancelar = set()
        self.manual = 0
        self.sessao_inicio = time.time()
        self.feitos = 0
        self.segundos = 0.0
        self.atual = None
        self.cv = threading.Condition()

    # -- controle --
    def iniciar(self):
        n = self.recuperar()
        self.th = threading.Thread(target=self.loop, daemon=True, name="fila")
        self.th.start()
        return n

    def recuperar(self):
        """Após reinício: o que estava rodando virou 'interrompido' (o modelo não tem ponto de retomada)."""
        n = 0
        for j in db.listar():
            if j["estado"] in ("preparando", "gerando"):
                db.atualizar(j["id"], estado="interrompido", erro="o servidor foi reiniciado durante a geração; recomece o trabalho")
                n += 1
        return n

    def executar_um(self):
        with self.cv:
            self.manual += 1; self.cv.notify_all()

    def cancelar_job(self, jid):
        j = db.obter(jid)
        if not j: return False
        if j["estado"] == "aguardando":
            db.atualizar(jid, estado="interrompido", erro="cancelado antes de começar"); return True
        if j["estado"] in ("preparando", "gerando"):
            self.cancelar.add(jid); return True
        return False

    def reenfileirar(self, jid):
        j = db.obter(jid)
        if j and j["estado"] in ("interrompido", "erro"):
            db.atualizar(jid, estado="aguardando", erro=None, passo=None, passos=None, progresso_real=0)
            with self.cv: self.cv.notify_all()
            return True
        return False

    def status(self):
        c = db.get_config()
        return {"atual": self.atual, "feitos_na_sessao": self.feitos, "segundos_na_sessao": round(self.segundos),
                "auto_ativo": c["auto_ativo"], "pausado": c["pausado"], "pendentes": len(db.listar("aguardando"))}

    # -- laço --
    def pode_rodar(self, c):
        if self.manual > 0: return True, True
        if not c["auto_ativo"] or c["pausado"]: return False, False
        if self.feitos >= c["max_trabalhos_por_sessao"] or self.segundos >= c["max_segundos_total"]: return False, False
        return True, False

    def loop(self):
        while not self.parar.is_set():
            c = db.get_config()
            ok, manual = self.pode_rodar(c)
            pend = db.listar("aguardando")
            if not ok or not pend:
                with self.cv: self.cv.wait(timeout=2)
                continue
            if manual:
                with self.cv: self.manual -= 1
            self.rodar(pend[-1], c)   # mais antigo primeiro

    def rodar(self, j, c):
        jid = j["id"]; self.atual = jid; t0 = time.time()
        try:
            prov = providers.obter(j["provedor"])
            ok, motivo = prov.pronto()
            if not ok:
                db.atualizar(jid, estado="erro", erro=f"modelo indisponível: {motivo}"); return
            if j["params"]["quadros"] > c["max_quadros"]:
                db.atualizar(jid, estado="erro", erro=f"excede o limite de {c['max_quadros']} quadros definido nas regras"); return
            db.atualizar(jid, estado="preparando"); db.anexar_log(jid, "iniciando processo do modelo")
            saida = str(config.VIDEOS / f"{jid}.mp4")
            def prog(i, n):
                if db.obter(jid)["estado"] != "gerando": db.atualizar(jid, estado="gerando")
                db.atualizar(jid, passo=i, passos=n, progresso_real=1)
            m = prov.gerar(j["params"], saida, prog, lambda s: db.anexar_log(jid, s), lambda: jid in self.cancelar)
            thumb = str(config.VIDEOS / f"{jid}.jpg")
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", saida, "-frames:v", "1", thumb], check=False)
            m["segundos_fila"] = round(time.time() - t0, 1)
            if "segundos_por_passo" in m:
                capacidade.registrar_medicao(capacidade.tokens(j["params"]["largura"], j["params"]["altura"], j["params"]["quadros"]), m["segundos_por_passo"])
            if not os.path.exists(saida) or os.path.getsize(saida) == 0:
                raise RuntimeError("o modelo terminou mas nenhum arquivo de vídeo foi produzido")
            db.atualizar(jid, estado="concluido", arquivo=saida, miniatura=thumb if os.path.exists(thumb) else None, metricas=m)
        except Cancelado:
            db.atualizar(jid, estado="interrompido", erro="cancelado pelo usuário")
        except Exception as e:  # noqa
            db.anexar_log(jid, traceback.format_exc()[-800:])
            db.atualizar(jid, estado="erro", erro=str(e)[:300])
        finally:
            self.cancelar.discard(jid); self.atual = None
            self.feitos += 1; self.segundos += time.time() - t0

fila = Fila()

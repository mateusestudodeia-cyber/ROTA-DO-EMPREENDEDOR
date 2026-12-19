import subprocess, time, pytest
from fastapi.testclient import TestClient
from app import config, db, providers, scene
from app.providers.base import Capacidades, Cancelado, ErroProvedor

class ProvTeste:
    """Só para testes: produz um MP4 real via ffmpeg. Nunca registrado no app real."""
    modo = "ok"
    def capacidades(self):
        return Capacidades("wan21", "teste", "n/a", [(320, 192, "320×192")], [9, 17], 16, False, True, 0, 0)
    def pronto(self): return True, ""
    def baixar(self, log): pass
    def gerar(self, params, saida, progresso, log, cancelado):
        if self.modo == "erro": raise ErroProvedor("falha simulada")
        for i in range(1, 4):
            if cancelado(): raise Cancelado()
            progresso(i, 3); time.sleep(0.2)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "lavfi", "-i", "testsrc=s=64x64:d=1", saida], check=True)
        return {"segundos_total": 1}

@pytest.fixture
def cli(tmp_path, monkeypatch):
    monkeypatch.setattr(config, "DADOS", tmp_path); monkeypatch.setattr(config, "VIDEOS", tmp_path / "v")
    monkeypatch.setattr(config, "MODELOS", tmp_path / "m"); monkeypatch.setattr(config, "DB_PATH", tmp_path / "d.sqlite3")
    from app import fila as fm
    f = fm.Fila(); monkeypatch.setattr(fm, "fila", f)
    import app.main as mm; monkeypatch.setattr(mm, "fila", f)
    p = ProvTeste(); providers.registrar("wan21", p)
    with TestClient(mm.app) as c:
        c.p = p; c.f = f; yield c

P = {"largura": 320, "altura": 192, "quadros": 9, "passos": 4, "guia": 5, "semente": 1}
def novo(c, **k):
    cena = scene.preparar("Um gato em um telhado, sem pessoas")
    return c.post("/api/trabalhos", json={"ideia": "gato", "cena": cena, "params": {**P, **k}, "projeto": "demo"})

def esperar(c, jid, estados, t=15):
    for _ in range(int(t / 0.2)):
        j = c.get(f"/api/trabalhos/{jid}").json()
        if j["estado"] in estados: return j
        time.sleep(0.2)
    raise AssertionError(j["estado"])

def test_preparar_cena():
    c = scene.preparar("Um gato em um telhado, sem pessoas")
    assert c["evitar"] == "pessoas" and "telhado" in c["cenario"] and "pessoas" not in c["assunto"]

def test_validacoes(cli):
    assert novo(cli, quadros=99).status_code == 422
    assert novo(cli, largura=1000).status_code == 422
    assert cli.post("/api/preparar", json={"ideia": "x"}).status_code == 422
    assert cli.put("/api/config", json={"max_quadros": 1000}).status_code == 422

def test_fila_nao_roda_sozinha_por_padrao(cli):
    jid = novo(cli).json()["id"]; time.sleep(3)
    assert cli.get(f"/api/trabalhos/{jid}").json()["estado"] == "aguardando"

def test_executar_um_gera_arquivo_real(cli):
    jid = novo(cli).json()["id"]
    assert cli.post("/api/fila/executar").status_code == 200
    j = esperar(cli, jid, {"concluido", "erro"})
    assert j["estado"] == "concluido" and j["passos"] == 3
    r = cli.get(f"/media/{jid}/video"); assert r.status_code == 200 and len(r.content) > 100
    assert cli.get("/media/999/video").status_code == 404

def test_limite_automatico(cli):
    cli.put("/api/config", json={"auto_ativo": True, "max_trabalhos_por_sessao": 1})
    a, b = novo(cli).json()["id"], novo(cli).json()["id"]
    esperar(cli, a, {"concluido"}); time.sleep(3)
    assert cli.get(f"/api/trabalhos/{b}").json()["estado"] == "aguardando"

def test_pausa(cli):
    cli.put("/api/config", json={"auto_ativo": True, "pausado": True})
    jid = novo(cli).json()["id"]; time.sleep(3)
    assert cli.get(f"/api/trabalhos/{jid}").json()["estado"] == "aguardando"

def test_erro_registrado_e_retomada(cli):
    cli.p.modo = "erro"; jid = novo(cli).json()["id"]; cli.post("/api/fila/executar")
    j = esperar(cli, jid, {"erro"}); assert "falha simulada" in j["erro"]
    cli.p.modo = "ok"; assert cli.post(f"/api/trabalhos/{jid}/retomar").status_code == 200
    cli.post("/api/fila/executar"); esperar(cli, jid, {"concluido"})

def test_cancelar_aguardando_e_apagar(cli):
    jid = novo(cli).json()["id"]
    assert cli.post(f"/api/trabalhos/{jid}/cancelar").status_code == 200
    assert cli.get(f"/api/trabalhos/{jid}").json()["estado"] == "interrompido"
    assert cli.delete(f"/api/trabalhos/{jid}").status_code == 200

def test_recuperacao_apos_reinicio(cli):
    jid = novo(cli).json()["id"]; db.atualizar(jid, estado="gerando")
    assert cli.f.recuperar() == 1
    assert cli.get(f"/api/trabalhos/{jid}").json()["estado"] == "interrompido"

def test_estimativa_e_sistema(cli):
    e = cli.post("/api/estimar", json=P).json(); assert e["segundos"] > 0 and "TEÓRICA" in e["base"]
    s = cli.get("/api/sistema").json(); assert s["modelo"]["aceita_imagem_referencia"] is False

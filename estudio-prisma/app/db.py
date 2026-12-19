import json, sqlite3, threading, time
from . import config

_lock = threading.RLock()
_conn = None

PADRAO = {
    "auto_ativo": False,        # a fila só roda sozinha se o usuário ligar
    "pausado": False,
    "max_trabalhos_por_sessao": 3,
    "max_segundos_por_trabalho": 3600,
    "max_segundos_total": 10800,
    "max_quadros": 33,
    "provedor": "wan21",
}

def conectar(path=None):
    global _conn
    config.garantir_pastas()
    _conn = sqlite3.connect(str(path or config.DB_PATH), check_same_thread=False)
    _conn.row_factory = sqlite3.Row
    with _lock:
        _conn.executescript("""
        CREATE TABLE IF NOT EXISTS jobs(
          id INTEGER PRIMARY KEY AUTOINCREMENT, criado REAL, atualizado REAL,
          estado TEXT, projeto TEXT, ideia TEXT, cena TEXT, params TEXT,
          provedor TEXT, passo INTEGER, passos INTEGER, progresso_real INTEGER DEFAULT 0,
          erro TEXT, arquivo TEXT, miniatura TEXT, metricas TEXT, log TEXT DEFAULT '');
        CREATE TABLE IF NOT EXISTS config(k TEXT PRIMARY KEY, v TEXT);
        """)
        _conn.commit()
    return _conn

def _q(sql, args=()):
    with _lock:
        cur = _conn.execute(sql, args)
        _conn.commit()
        return cur

def get_config():
    c = dict(PADRAO)
    for r in _q("SELECT k,v FROM config").fetchall():
        c[r["k"]] = json.loads(r["v"])
    return c

def set_config(novo):
    for k, v in novo.items():
        if k in PADRAO:
            _q("INSERT OR REPLACE INTO config VALUES(?,?)", (k, json.dumps(v)))
    return get_config()

def _job(r):
    if r is None:
        return None
    d = dict(r)
    for k in ("cena", "params", "metricas"):
        d[k] = json.loads(d[k]) if d[k] else None
    return d

def criar_job(ideia, cena, params, projeto, provedor):
    t = time.time()
    cur = _q("INSERT INTO jobs(criado,atualizado,estado,projeto,ideia,cena,params,provedor) VALUES(?,?,?,?,?,?,?,?)",
             (t, t, "aguardando", projeto, ideia, json.dumps(cena), json.dumps(params), provedor))
    return cur.lastrowid

def obter(jid):
    return _job(_q("SELECT * FROM jobs WHERE id=?", (jid,)).fetchone())

def listar(estado=None, projeto=None):
    sql, a = "SELECT * FROM jobs", []
    w = []
    if estado: w.append("estado=?"); a.append(estado)
    if projeto: w.append("projeto=?"); a.append(projeto)
    if w: sql += " WHERE " + " AND ".join(w)
    sql += " ORDER BY id DESC"
    return [_job(r) for r in _q(sql, a).fetchall()]

def atualizar(jid, **campos):
    campos["atualizado"] = time.time()
    for k in ("cena", "params", "metricas"):
        if k in campos and not isinstance(campos[k], str) and campos[k] is not None:
            campos[k] = json.dumps(campos[k])
    cols = ",".join(f"{k}=?" for k in campos)
    _q(f"UPDATE jobs SET {cols} WHERE id=?", (*campos.values(), jid))

def anexar_log(jid, linha):
    _q("UPDATE jobs SET log = substr(log || ? , -4000) WHERE id=?", (linha + "\n", jid))

def apagar(jid):
    _q("DELETE FROM jobs WHERE id=?", (jid,))

def projetos():
    return [r[0] for r in _q("SELECT DISTINCT projeto FROM jobs WHERE projeto<>'' ORDER BY projeto").fetchall()]

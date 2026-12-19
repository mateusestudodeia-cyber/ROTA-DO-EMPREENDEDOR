from .wan21 import Wan21Local

_REG = {"wan21": Wan21Local()}

def obter(pid):
    if pid not in _REG:
        raise KeyError(pid)
    return _REG[pid]

def todos():
    return _REG

def registrar(pid, prov):  # usado em testes e para trocar de modelo
    _REG[pid] = prov

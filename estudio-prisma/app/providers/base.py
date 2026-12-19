from dataclasses import dataclass, field
from typing import Callable, Protocol

@dataclass
class Capacidades:
    id: str
    nome: str
    licenca: str
    resolucoes: list      # [(largura, altura, rotulo)]
    quadros: list         # quantidades válidas
    fps: int
    aceita_imagem_referencia: bool
    progresso_real: bool
    download_gb: float
    ram_minima_gb: float
    notas: list = field(default_factory=list)

class ErroProvedor(Exception):
    pass

class Cancelado(Exception):
    pass

class Provedor(Protocol):
    def capacidades(self) -> Capacidades: ...
    def pronto(self) -> tuple[bool, str]: ...          # (instalado?, motivo se não)
    def baixar(self, log: Callable[[str], None]) -> None: ...
    def gerar(self, params: dict, saida: str, progresso: Callable[[int, int], None],
              log: Callable[[str], None], cancelado: Callable[[], bool]) -> dict: ...  # retorna métricas

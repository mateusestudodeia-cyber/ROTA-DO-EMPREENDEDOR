# EP01 final — correção de sincronia de texto e som (segunda rodada)
Problema relatado: um efeito sonoro e uma palavra surgem juntos, mas a palavra some antes de ser lida
("Até abrir as contas do mês": "ESPERA…" ficava só 0,3 s).

Correções (sem mexer no roteiro nem na narração):
1. "ESPERA…" (cena da abertura): passou de 0,3 s para 1,7 s na tela.
2. Cartões de conta (GÁS, LUZ, EMBALAGEM): ficam +0,9 s para serem lidos antes de sair.
3. Painel "RESULTADO −R$ 303": de 0,7 s para 1,6 s.
4. Cartaz "placa": de 0,8 s para 1,4 s.

Verificação:
- Nova ferramenta `motor/auditar_textos.js`: lista todo texto, balão, painel ou cartaz que fica menos de 0,8 s na tela.
  Antes: 4 casos. Depois: 0.
- Quadros conferidos no vídeo renderizado: "ESPERA…" aparece nos três instantes da fala, junto com os cartões.

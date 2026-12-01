# 0001 — Filtrar por Modo com atributo no `<html>` e CSS

- Status: aceito
- Data: 2026-12-01

## Contexto

O usuário escolhe um **Modo** (Iniciante, Intermediário ou Avançado), e o site esconde da navegação, da lista de músicas, dos licks e da busca os conteúdos de **Nível** acima dele. As 264 páginas do site são geradas estáticas (SSG) para os três idiomas.

## Decisão

O HTML estático marca cada item com o Nível do conteúdo (`data-level="2"`). O Modo fica no `localStorage`. Um script inline mínimo no `<head>` lê o Modo e grava `data-user-level` no `<html>` antes da primeira pintura, e regras de CSS escondem os itens acima do Modo. Sem escolha feita, nada é escondido (Avançado).

## Alternativas consideradas

- **Cookie lido no servidor:** renderiza já filtrado, mas torna todas as páginas dinâmicas e perde o SSG e o cache de CDN.
- **Filtro em React após a hidratação:** continua estático, mas o conteúdo escondido aparece por um instante ao carregar.

## Consequências

- As páginas continuam estáticas e o filtro não "pisca".
- O conteúdo escondido continua no HTML: é ocultação de interface, não controle de acesso (o que está de acordo com a decisão de nunca bloquear conteúdo).
- Contagens como "mais 3 conteúdos de nível acima" precisam vir do HTML (calculadas no build para cada Nível) ou de um pequeno componente cliente, não do servidor.
- Todo componente novo que lista conteúdo precisa emitir `data-level` para respeitar o Modo.

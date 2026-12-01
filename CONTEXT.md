# Music Learnings

Site de estudo de guitarra jazz: lições interativas, músicas analisadas e licks, organizados por tema e graduados por nível.

## Language

**Seção**:
Agrupamento temático de lições na navegação (Fundamentos, Escalas, Arpejos, Harmonia, Linhas de Baixo).
_Avoid_: categoria, módulo

**Lição**:
Uma página de estudo sobre um único assunto, pertencente a exatamente uma Seção.
_Avoid_: aula, artigo, post

**Nível**:
Grau de dificuldade de um conteúdo — 1 Iniciante, 2 Intermediário, 3 Avançado — usado para filtrar, nunca para organizar a navegação.
_Avoid_: dificuldade, estágio

**Modo**:
O Nível que o usuário escolheu para si; decide quais conteúdos aparecem — os do mesmo Nível ou abaixo.
_Avoid_: nível do usuário, perfil

**Aviso de nível**:
A faixa no topo de um conteúdo acima do Modo, aberto por link ou busca, oferecendo ler mesmo assim ou mudar de Modo.
_Avoid_: bloqueio, paywall

**Forma**:
Um dos cinco desenhos CAGED (C, A, G, E, D) de uma escala ou arpejo no braço; nas pentatônicas, cada Forma é um "box" de 2 notas por corda.
_Avoid_: box, shape

**Posição**:
Um desenho de escala com 3 notas por corda (3NPS); só existe para escalas de 7 notas.
_Avoid_: digitação, região

**Campo harmônico**:
Os sete acordes (tríades ou tétrades) construídos sobre cada grau de uma escala, identificados por numeral romano.
_Avoid_: harmonia diatônica (quando se fala da lista de acordes), acordes da escala

**Função**:
O papel de um acorde no tom — Tônica (T), Subdominante (SD) ou Dominante (D).
_Avoid_: categoria, tipo de acorde

**Shell voicing**:
Voicing de três notas com fundamental, 3ª e 7ª (ou 6ª), com a fundamental na corda 6 ou 5.
_Avoid_: acorde reduzido, voicing de 3 notas

## Relationships

- Uma **Seção** contém uma ou mais **Lições** (e pode ter sub-seções, como Escalas → Modos Gregos)
- Toda **Lição** tem exatamente um **Nível**; o **Nível** não altera a **Seção** onde ela mora
- Um conteúdo aparece na navegação quando seu **Nível** é menor ou igual ao **Modo**; acima disso, só por link, com **Aviso de nível**
- Sem escolha feita, o **Modo** é Avançado (tudo aparece)
- Toda escala tem cinco **Formas**; só escalas de 7 notas têm **Posições**
- Cada grau do **Campo harmônico** tem uma **Função** e pode ser tocado como **Shell voicing**

## Example dialogue

> **Dev:** "A lição de pentatônicas vai numa seção 'Iniciante'?"
> **Domain expert:** "Não — ela mora em **Escalas**, como qualquer escala. O **Nível** 1 é o que faz ela aparecer na trilha do iniciante."

## Flagged ambiguities

- Acorde dominante (7) não implica **Função** Dominante: no blues, I7 é Tônica e IV7 é Subdominante — resolvido: a **Função** depende do contexto (blues ou não), não só da qualidade do acorde.

- "nível" e "seção" chegaram a ser propostos como forma de organizar a navegação — resolvido: a navegação é por **Seção** (tema); **Nível** é só filtro.

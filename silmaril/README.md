# Silmaril

A versão do Bernardo do Hermes Desktop: este fork de `NousResearch/hermes-agent`, na branch `silmaril`. Esta pasta guarda só o que é do Silmaril; o resto do repositório segue a Nous.

## Explorar com recarga instantânea

- Atalho na área de trabalho: **Silmaril (exploração)**, ou `silmaril\explorar.cmd` (ou `bash silmaril/explorar.sh`).
- `explorar.cmd <nome>` cria, se preciso, o worktree `.worktrees/<nome>` na branch `explorar/<nome>`, a partir de `silmaril`, e abre a janela nele. Sem nome, usa o próprio clone.
- A janela usa os agentes e as conversas de verdade e guarda os ajustes em `%APPDATA%\Silmaril-exploracao`, então convive com o Hermes oficial e com o Silmaril compilado.
- Mudanças em `apps/desktop/src` aparecem na janela em menos de um segundo. Mudanças em `apps/desktop/electron` pedem fechar e abrir de novo.
- Abrir uma exploração fecha a anterior (a porta 5174 serve uma por vez).
- Para jogar uma exploração fora: `rm -rf .worktrees/<nome>`, `git worktree prune` e `git branch -D explorar/<nome>` (o `git worktree remove` falha nos caminhos longos do `node_modules`).

## Compilar o Silmaril

Em `apps/desktop`, com o node 26 e o pnpm de `%LOCALAPPDATA%\hermes\tools` no PATH: `pnpm run pack`. O app sai em `apps/desktop/release/win-unpacked/Silmaril.exe`. Não use `hermes desktop --build-only`: ele roda o fluxo de atualização no Hermes instalado e procura `Hermes.exe`.

## Novidades da Nous

Toda segunda às 10h o Mecânico junta o `main` da Nous numa branch `sync/<data>` e abre um PR para `silmaril` (rotina `C:/Vaults/scripts/rotinas/silmaril-sync.sh`).

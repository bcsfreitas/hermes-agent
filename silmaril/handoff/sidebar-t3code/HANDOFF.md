# Handoff: sidebar do Silmaril no estilo t3code, no Figma

Parado no PC `strider` em 07/12/2026 porque a memória dele acabou. Continua no gateway `bernardo-endles`.

## Pedido do Bernardo
Desenhar no Figma como ficaria no Hermes/Silmaril uma sidebar de sessões igual à do t3code. Só exploração visual: **ninguém implementa código** enquanto ele explora.

- Arquivo: https://www.figma.com/design/EOdNUoweMLGBFiPfAihNgD/Control-edge-contrast-scale?node-id=11-183 (seção `11:183`, "Section 7").
- Referência do t3code, com medidas e arquivo:linha: `session-sidebar/research/t3code-sidebar.md` no repo `bcsfreitas/hermes-plugins` (branch `main`). O clone do t3code ficava em `C:/Vaults/Personal/apps/t3code`, no `strider`.

## O que já está no Figma (rodada 1, aprovada como ponto de partida, mas incompleta)
Tudo dentro da seção `11:183`:
- `85:149` **"Proposta · sidebar estilo t3code"** (1690×1015, em 7100,200). É um clone da captura `scr_chat` (`47:896`) com a coluna da sidebar (`85:176`, 340 px) refeita: o cabeçalho (`85:2308`) tem a busca sem caixa e os botões de filtrar, novo projeto e nova sessão. A lista (`85:2328`) é agrupada **por pasta de projeto**, com a prateleira "Arquivadas" no fim. O rodapé (`85:2480`) tem configurações e "Arquivada · Desfazer (Ctrl+Z)".
- `83:149` **"t3 · Componentes"** (em 7100,1400):
  - `83:226` "t3 / Linha de sessão": variantes `Estado=Parada|Trabalhando|Aprovação|Concluída|Falhou|Ativa|Hover`, propriedade de texto `Título#83:0` e booleana `Fixada#85:0`. A linha tem 36 px e recuo de 36 px. O slot direito mostra o tempo, o status com ícone e palavra ou as ações do hover.
  - `83:241` "t3 / Pasta de projeto": `Aberta=Sim|Não`, com o texto `Nome#83:8`. Fechada, mostra a contagem e um ponto com o estado mais urgente.
- `85:2505` "Notas · o que veio do t3code" (em 8870,200).
- Cores (escuro): fundo da sidebar `#010409`, texto `#e6edf3`; trabalhando `#8585ff`, aviso `#d2801a`, ok `#3fb27f`, erro `#e5534b`. Fonte SF Pro (Regular/Medium/Semibold). O arquivo tem a coleção de variáveis "genui · Desktop escuro". Ainda não liguei os componentes a ela.
- Ícones: SVG do lucide (o que o t3code usa), não os do Hermes.

## O que o Bernardo pediu agora (rodada 2, a fazer)
A rodada 1 só separa por projeto. Ele quer o comportamento do t3code de verdade:
1. **Ordem por importância (o modo "inbox" do t3code).** O que pede a atenção dele sobe para o topo: aprovação, pedido de resposta, falhou, concluída e não lida. O que está rodando desce para uma prateleira "Trabalhando" embaixo. Depois vêm as prateleiras recolhidas (Arquivadas e, se fizer sentido, Adiadas). Seções e regras: §0, §1, §3.2, §3.3 e §2.3 da pesquisa ("recede", prioridade approval > input > … > ready).
2. **Nova sessão com escolha de lugar.** Ao clicar em "nova sessão", abre um seletor de onde criar: os projetos do gateway atual **e** os projetos de outros gateways conectados (outros computadores, como `strider`, `bernardo-endles` e o servidor `Hermes:9119`), agrupados por gateway.
3. **Gateway de cada sessão.** Cada linha mostra em qual gateway (computador) a sessão está rodando: um selo ou ícone curto com o nome da máquina, sem pesar a linha.

Sugestão de entrega: uma tela nova ao lado da `85:149` ("Proposta 2 · inbox por importância"), com o seletor de nova sessão aberto numa segunda tela ou num estado ao lado, reaproveitando e estendendo os componentes `83:226`/`83:241` (por exemplo, uma variante `Estado=Pede resposta` e uma propriedade `Gateway`). Uma screenshot por tela, e a resposta segue a skill `i-have-adhd`, com uma lista "o que não é exato".

## Contexto das respostas anteriores (para não refazer)
- **A sidebar de Agents do Hermes novo** (o redesign, `PortalSidebar`) perdeu, em relação à clássica: agrupar (data/projeto/status/perfil), ordenar (atualização/criação/tokens/custo/status), filtros (status, perfil, projeto, PR), o estilo de linha com detalhes ("Inbox style") e o botão de ver arquivadas. Rotinas e navegação foram para a barra de ícones. A interface clássica continua em Configurações → Aparência → "Redesigned interface".
- **O plugin `session-sidebar`** (repo `hermes-plugins`) deve carregar no Hermes novo, porque todas as APIs que ele usa existem. Mas a opção "esconder a lista nativa" quebrou: o seletor `[data-tour="sessions-sidebar"] [data-sessions-mode]` não existe no `PortalSidebar` (`portal-sidebar.tsx`). Ele estava desligado no Silmaril (só `genui` e `gmail` em `hermes.desktop.pluginDecisions.v2`), e falta testar ao vivo.

## Para começar no `bernardo-endles`
1. `git fetch origin && git checkout wip/barra-icones-figma` no clone do Silmaril (`bcsfreitas/hermes-agent`), ou clonar se ainda não existir.
2. Ler este arquivo e a pesquisa `t3code-sidebar.md` (clonar `bcsfreitas/hermes-plugins` se preciso).
3. Conferir se o MCP do Figma está ligado nesse gateway e se a seção `11:183` abre, com `get_metadata` só no nó `85:149`. A seção inteira passa de 600 KB.

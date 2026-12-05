# Handoff: layout atual do Silmaril no Figma, pixel perfect

Parado no PC `strider` em 05/12/2026 para continuar na máquina `bernardo-endles`.

## Pedido do Bernardo
Recriar no Figma, dentro da "Section 7", o layout que a janela do Silmaril mostra agora. Comparar tamanhos, cores e detalhes, e só terminar quando estiver pixel perfect.
- **Arquivo atual:** https://www.figma.com/design/EOdNUoweMLGBFiPfAihNgD/Control-edge-contrast-scale?node-id=11-183
- Seção: `11:183` ("Section 7"). O Bernardo copiou para lá o frame `11:184` "Silmaril · layout atual" (2560×1368, em 200,200). É nele que se trabalha.
- Os ids abaixo (`501:…`) e os do `script1.js` são do arquivo antigo (`sXmAh4IjkEYag87h3NshPS`, seção `476:13724`) e **não valem no novo**. Antes de reaproveitar o `script1.js`, gerar de novo o dump dos textos do `11:184` (id, caracteres, segmentos) e recalcular as larguras com o `measure2.js`.
- Decisões dele: o Silmaril passa a usar SF Pro, e o Figma também; a tela é a conversa que estiver aberta na janela.
- Camadas: ele não respondeu se queria a captura corrigida ou camadas montadas à mão. Até agora seguimos com a captura corrigida.

## Estado no Figma
- `501:13724` "Silmaril · layout atual", 2560×1368, dentro da seção em (200, 200). É a captura mais recente, já em SF Pro (`generate_figma_design`), e o único frame que deve ficar na seção. Capturas e sondas anteriores já foram apagadas.
- Já aplicado no 501: o peso exato de cada trecho em SF Pro (`variationSettings: {wght: 400|500|600|700}`).
- **Falta aplicar no 501.** Tudo abaixo foi provado num frame anterior, que depois foi apagado:
  1. **Espaçamento das letras.** O SF Pro do Figma desenha cada texto uns 10 a 15% mais largo que o Chrome. A correção é ajustar o letter-spacing de cada texto até a largura natural bater com a do Chrome e depois fixar cada caixa de uma linha na largura do DOM, apertando 0,05 px até não quebrar. O `script1.js` faz isso com as larguras da captura `501`. O `measure2.js` gera as larguras do Chrome a partir do dump de textos.
  2. **Cor dos ícones.** A captura deixa os ícones em preto. Para cada vetor preto, aplicar a cor e a opacidade do `<svg>` do DOM que o contém (dump `extract_full.js`, campo `color`).
  3. **Ruído** (`portal-noise-dark.png`, hash `274f0161…`) na Sidebar e nos SimplifiedGatewayHeader: preenchimento `TILE` com `scalingFactor` de 128/256.
  4. **Avatares do sprite** (`agent-avatars-sheet.avif`, hash `1f1934c0…`, grade 16×16). Cada um usa `CROP` com `imageTransform [[1/16,0,col/16],[0,1/16,row/16]]`, onde col e row vêm do `background-position` (`pos% × 15 / 100`). A camada de tinta logo acima do sprite usa `blendMode LIGHTEN`.
  5. **Textura CRT** das linhas de agente (hash `5c9d6c61…`): `blendMode COLOR_DODGE`.
  6. **Fades.** Retângulo-máscara com gradiente na lista de agentes (scroll de 310 px de largura, últimos 64 px) e no título de ferramenta truncado (últimos 48 px).
  7. **Medidor de contexto** `[███░░░░░░░] 27%`: os blocos em JetBrains Mono, os colchetes e o número em SF Pro.
  8. **Ícone do rodapé** (`PortalStatusBar`, 13×13, à direita): no app é uma máscara CSS; recriar como vetor pelo SVG do `mask-image`.
  9. **Placeholder "Ask Hermes anything".** A captura juntou espaços aos textos; tirar o espaço e acertar a largura de cada palavra.
- O que ainda difere depois disso: o SF Pro do Figma desenha o semibold mais grosso que o do Chrome (no Windows, o Chrome usa a instância estática do sistema). O letter-spacing compensa a largura, mas não a espessura do traço. Contar isso ao Bernardo como limite, não como erro.

## Mudanças no código (branch `wip/barra-icones-figma`)
- Barra da esquerda só com ícones, sem o logo e sem o botão de busca (`simplified-global-nav.tsx` e o teste).
- Ícones do Pikaicons gratuitos em `apps/desktop/src/components/icons/` e `pikaicons.json`.
- SF Pro no Windows: em `themes/chat-font.ts`, "SF Pro Text/Display" ganha "SF Pro" como alternativa (com teste). Em `styles.css`, `font-synthesis-weight: none` no `html`, porque o Chrome engrossava o SF Pro variável a partir do peso 600.
- O config do Hermes do Bernardo tem `font_family: 'SF Pro Text'`. Na outra máquina, conferir se o SF Pro está instalado (`C:/Windows/Fonts/SF-Pro.ttf`) e se `font_family` está igual no config.

## Como medir (receita)
1. A janela de exploração do Silmaril expõe CDP em `127.0.0.1:9222`. O `cdp.mjs <expr.js> [out.json] [shot.png]` roda uma expressão na página.
2. Captura: baixar `https://mcp.figma.com/mcp/html-to-design/capture.js` e rodar `cap5.mjs <captureId>`. Ele injeta o script, tira o screenshot de referência e o dump do DOM (`ref2.png`, `ref2_dom.json`) no mesmo instante e dispara `captureForDesign` sem esperar a promise. Depois é só consultar o `generate_figma_design` até concluir. Em seguida, remover `#__figma_capture_toolbar_host__`, porque a barra aparece na janela que o Bernardo está usando.
3. O resultado cai na raiz da página: mover para a seção, carregando as fontes antes.
4. Comparar: `get_screenshot` com `maxDimension 2560`, depois `bdiff.py <png> <tag>` (diferença com desfoque, por região) e `crop.py` para ver lado a lado.
- Os scripts usam caminhos fixos `C:/Vaults/Personal/apps/silmaril/.scratch/figma-layout/`. Ajustar se o clone estiver em outro lugar.
- A conversa aberta muda enquanto o agente trabalha (spinner, mensagens novas). Capturar e tirar o screenshot no mesmo instante.

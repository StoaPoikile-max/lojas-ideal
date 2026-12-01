# DESIGN.md — Lojas Ideal

Guia visual do site para qualquer pessoa ou IA que for mexer nele. Siga isto antes de inventar estilo novo.

## Identidade
- Loja de roupas, calçados e presentes da família, no centro de Pojuca (BA). Tom: caloroso, próximo, de cidade pequena — nada de "startup".
- Símbolos: a **logo da coroa** (`fotos/logo-branco.png`) e o **mascote 3D** (menino de óculos, `fotos/mascote.jpg`). Nunca trocar a logo por desenho de coroa genérico.
- Fechamento do site: versículo "Dai graças ao Senhor, pois o seu amor dura para sempre — 2 Crônicas 20:21".

## Cores
| Papel | Token | Valor |
|---|---|---|
| Laranja da marca | `--laranja` | `#F26A1B` |
| Laranja forte (botões, texto em destaque) | `--laranja-forte` | `#C94F08` |
| Sol / dourado | `--sol` | `#FFB21E` |
| Brasa | `--brasa` | `#E4380F` |
| Rosa (acento, pouco) | `--rosa` | `#D93A7C` |
| Degradê principal | `--fogo` | `#FF9A2B → #F26A1B → #E4380F` |
| Texto | `--tinta` | `#211712` |
| Texto secundário | `--mudo` | `#6E5D51` |
| Fundo | `--papel` / `--areia` | `#FFFFFF` / `#FFF2E6` |
| Linhas | `--linha` | `#EADBCD` |
| Sucesso / alerta | `--verde` / `--alerta` | `#0F7A43` / `#A8321C` |

Regra: laranja é a cor dominante só na abertura e nos botões; o resto do site é claro (papel/areia) para o produto aparecer.

## Tipografia
- Títulos: **Bricolage Grotesque** 800 (`--display`), letras levemente apertadas (`letter-spacing:-.02em`).
- Texto: **Instrument Sans** (`--corpo`), 16px, entrelinha 1.5.
- Preço: `--display` 800. Parcelado em destaque no carrossel; preço cheio nas categorias.

## Formas e espaço
- Cantos: `--raio: 14px` nos cartões; botões em pílula (999px).
- Sombras quentes (tom marrom/laranja), nunca cinza puro.
- Celular primeiro: a maioria dos clientes vem do celular. Site **enxuto** no celular — prateleiras deslizantes, "ver mais", nada de blocos longos.

## Movimento
- Abertura: degradê animado em WebGL (`js/degrade.js`, estilo Shader Gradient) sobre o degradê em CSS. No computador, formas 3D por cima (`js/cena3d.min.js`); no celular, **só** o degradê.
- Entradas suaves com GSAP + ScrollTrigger; rolagem suave com Lenis (`js/efeitos.js`).
- Botão principal ganha um reflexo que passa de vez em quando.
- Sempre respeitar "menos movimento" (sistema ou painel Conforto) e o modo economia: sem animação nenhuma.
- Proibido: efeitos que travem a rolagem, autoplay com som, pop-ups.

## Produtos e fotos
- Foto do produto sem preço escrito e sem logo da loja na roupa.
- Peças vendidas juntas ou separadas: um cartão só; ao abrir, o cliente escolhe o conjunto ou a peça.

## Acessibilidade
- Contraste AA no texto; título branco na abertura sempre legível (o degradê escurece à esquerda de propósito).
- Tema escuro e tamanho de texto no painel Conforto.

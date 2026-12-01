# Graph Report - lojas-ideal  (2026-12-01)

## Corpus Check
- 22 files · ~22,298 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .bat 1)

## Summary
- 141 nodes · 181 edges · 15 communities (10 shown, 5 thin omitted)
- Extraction: 85% EXTRACTED · 15% INFERRED · 0% AMBIGUOUS · INFERRED: 27 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `98290e4e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- criar-pagamento.js
- iniciarPresente
- package.json
- Site da Lojas Ideal
- site.js
- iniciar
- updates
- efeitos.js
- conforto.js
- DESIGN.md — Lojas Ideal
- Site da Lojas Ideal — instruções para o Claude
- SECURITY.md
- vercel.json

## God Nodes (most connected - your core abstractions)
1. `Site da Lojas Ideal` - 11 edges
2. `iniciar()` - 9 edges
3. `DESIGN.md — Lojas Ideal` - 8 edges
4. `iniciarPresente()` - 6 edges
5. `adicionar()` - 6 edges
6. `limitar()` - 5 edges
7. `semCache()` - 5 edges
8. `iniciar()` - 5 edges
9. `montarVitrine()` - 5 edges
10. `cliqueVitrine()` - 5 edges

## Surprising Connections (you probably didn't know these)
- `desligar()` --indirect_call--> `quadro()`  [INFERRED]
  ferramentas/cena3d.src.js → js/degrade.js
- `desligar()` --indirect_call--> `quadro()`  [INFERRED]
  ferramentas/cena3d.src.js → js/degrade.js

## Import Cycles
- None detected.

## Communities (15 total, 5 thin omitted)

### Community 0 - "criar-pagamento.js"
Cohesion: 0.14
Nodes (11): cabecalhos(), ITENS, salvarPedido(), MARCAS, assinaturaMercadoPago(), baldes, crypto, limitar() (+3 more)

### Community 1 - "iniciarPresente"
Cohesion: 0.19
Nodes (9): desligar(), iniciarPresente(), desenhar(), desligar(), ligar(), iniciar(), ligar(), quadro() (+1 more)

### Community 2 - "package.json"
Cohesion: 0.20
Nodes (10): description, devDependencies, esbuild@^0.28.2, three@0.187.0, name, private, scripts, cena (+2 more)

### Community 3 - "Site da Lojas Ideal"
Cohesion: 0.17
Nodes (11): Colocar no ar (uma vez só), Como o pedido chega até você, Dia a dia: trocar produtos e preços, Efeitos (rolagem suave, animações e 3D), Integrações, Limites desta versão, Novidades da vitrine, O que protege o site (+3 more)

### Community 4 - "site.js"
Cohesion: 0.12
Nodes (29): abrirDetalhe(), abrirPeloLink(), adicionar(), alvoSacola(), arrumar(), atualizarLinks(), atualizarPecas(), avisar_sacola() (+21 more)

### Community 5 - "iniciar"
Cohesion: 0.29
Nodes (3): iniciar(), desenhar(), ligar()

### Community 6 - "updates"
Cohesion: 0.29
Nodes (6): interval, updates, directory, package-ecosystem, schedule, version

### Community 7 - "efeitos.js"
Cohesion: 0.38
Nodes (3): carregar3D(), pegar3D(), podeTer3D()

### Community 9 - "DESIGN.md — Lojas Ideal"
Cohesion: 0.22
Nodes (8): Acessibilidade, Cores, DESIGN.md — Lojas Ideal, Formas e espaço, Identidade, Movimento, Produtos e fotos, Tipografia

### Community 10 - "Site da Lojas Ideal — instruções para o Claude"
Cohesion: 0.50
Nodes (3): Navegação pelo código (economiza tokens), Regras, Site da Lojas Ideal — instruções para o Claude

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `iniciar()` connect `iniciar` to `iniciarPresente`, `package.json`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `iniciar()` (e.g. with `mover()` and `posicionar()`) actually correct?**
  _`iniciar()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `criar-pagamento.js` be split into smaller, more focused modules?**
  _Cohesion score 0.1422924901185771 - nodes in this community are weakly interconnected._
- **Why does `iniciarPresente()` connect `iniciarPresente` to `package.json`?**
  _High betweenness centrality (0.017) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `iniciarPresente()` (e.g. with `abrir()` and `tamanho()`) actually correct?**
  _`iniciarPresente()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `site.js` be split into smaller, more focused modules?**
  _Cohesion score 0.11553030303030302 - nodes in this community are weakly interconnected._
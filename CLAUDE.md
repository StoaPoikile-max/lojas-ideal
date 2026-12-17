# Site da Lojas Ideal — instruções para o Claude

Site estático (HTML/CSS/JS puros) na Vercel, com funções em `api/` (Mercado Pago) e pedidos no Supabase.
Publicar: commit na branch `main` (a Vercel publica sozinha) ou `publicar.bat` no PC.

## Navegação pelo código (economiza tokens)
Existe um mapa do projeto feito pelo graphify em `graphify-out/`.
1. Antes de abrir arquivos grandes (`index.html`, `site.js`, `loja.js`), consulte o mapa:
   `graphify query "<pergunta>"` ou leia `graphify-out/GRAPH_REPORT.md`.
2. Só leia o arquivo inteiro se o mapa não bastar; prefira `grep` e trechos.
3. Depois de mudar código, rode `graphify update .` (não gasta API) e faça commit junto.

## Regras
- Visual: siga `DESIGN.md`.
- Catálogo e preços: `loja.js` (o servidor usa o mesmo arquivo para conferir preço — nunca confie no preço vindo do navegador).
- Depois de mudar produtos ou preços em `loja.js`, rode `node ferramentas/fichas-produto.js` (atualiza as fichas de produto do Google no `index.html`) e faça commit junto.
- Segurança: nenhuma chave no repositório (só variáveis de ambiente na Vercel). Cabeçalhos em `vercel.json`.
- Celular primeiro e enxuto.

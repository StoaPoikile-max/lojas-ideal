/* Gera as "fichas de produto" (dados estruturados schema.org) que o Google,
   o Bing e o Brave leem para mostrar foto, preço e disponibilidade nas buscas.
   Lê o catálogo de loja.js e reescreve o bloco entre as marcas
   <!--fichas-produto--> e <!--/fichas-produto--> no index.html.

   Rode sempre que mudar produtos ou preços em loja.js:
     node ferramentas/fichas-produto.js
*/
const fs = require("fs");
const path = require("path");

const raiz = path.join(__dirname, "..");
const { LOJA, PRODUTOS } = require(path.join(raiz, "loja.js"));
const SITE = "https://lojasideall.com.br";

// Mesma lista de marcas do feed (api/feed.js), lida do próprio arquivo para não ficar duplicada.
const fonteFeed = fs.readFileSync(path.join(raiz, "api", "feed.js"), "utf8");
const MARCAS = JSON.parse(fonteFeed.match(/const MARCAS = (\[[^\]]*\]);/)[1]);

const marcaDe = (texto) => MARCAS.find((m) => texto.toLowerCase().includes(m.toLowerCase())) || LOJA.nome;
const loja = { "@id": SITE + "/#loja" };

const fichas = PRODUTOS.map((p) => {
  const texto = p.nome + " " + p.desc;
  const ficha = {
    "@type": "Product",
    "@id": SITE + "/#p-" + p.id,
    url: SITE + "/#p-" + p.id,
    sku: p.id,
    name: p.nome + " – " + p.desc,
    image: SITE + "/" + p.foto,
    category: p.categoria + " > " + p.sub,
    brand: { "@type": "Brand", name: marcaDe(texto) },
    offers: {
      "@type": "Offer",
      price: p.preco.toFixed(2),
      priceCurrency: "BRL",
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: loja
    }
  };
  if (p.tamanhos && p.tamanhos.length && !(p.tamanhos.length === 1 && p.tamanhos[0] === "Único")) {
    ficha.size = p.tamanhos.join(", ");
  }
  return ficha;
});

const json = JSON.stringify({ "@context": "https://schema.org", "@graph": fichas }).replace(/</g, "\\u003c");
const bloco = "<!--fichas-produto-->\n<script type=\"application/ld+json\">" + json + "</script>\n<!--/fichas-produto-->";

const arquivo = path.join(raiz, "index.html");
let html = fs.readFileSync(arquivo, "utf8");
if (html.includes("<!--fichas-produto-->")) {
  html = html.replace(/<!--fichas-produto-->[\s\S]*?<!--\/fichas-produto-->/, () => bloco);
} else {
  html = html.replace("</body>", () => bloco + "\n</body>");
}
fs.writeFileSync(arquivo, html);
console.log("Fichas geradas: " + fichas.length + " produtos.");

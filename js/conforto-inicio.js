/* Aplica as escolhas do painel "Conforto" antes de a página aparecer (evita piscar claro→escuro).
   As escolhas ficam só neste aparelho. */
(function () {
  var r = document.documentElement, p = {};
  try { p = JSON.parse(localStorage.getItem("ideal_conforto")) || {}; } catch (e) { p = {}; }
  var tema = p.tema === "escuro" || p.tema === "claro" ? p.tema
    : (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "escuro" : "claro");
  r.setAttribute("data-tema", tema);
  if (p.texto === "1" || p.texto === "2") r.setAttribute("data-texto", p.texto);
  if (p.movimento === "reduzido") r.setAttribute("data-movimento", "reduzido");
  if (p.economia === true) r.setAttribute("data-economia", "sim");
  window.IDEAL_CONFORTO = p;
})();

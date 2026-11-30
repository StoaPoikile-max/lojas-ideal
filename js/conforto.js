/* Painel "Conforto": tema, tamanho do texto, movimento, economia de dados e privacidade.
   As escolhas ficam só neste aparelho (localStorage), nunca vão para servidor nenhum. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var raiz = document.documentElement;
  var CHAVE = "ideal_conforto";
  var p = window.IDEAL_CONFORTO || {};
  var salvar = function () { try { localStorage.setItem(CHAVE, JSON.stringify(p)); } catch (e) {} };
  var escuroSistema = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  var temMedicao = !!(window.LOJA && (LOJA.ga4 || LOJA.pixel));

  function aplicarTema() {
    var t = p.tema === "claro" || p.tema === "escuro" ? p.tema : (escuroSistema && escuroSistema.matches ? "escuro" : "claro");
    raiz.setAttribute("data-tema", t);
    var cor = document.querySelector('meta[name="theme-color"]');
    if (cor) cor.setAttribute("content", t === "escuro" ? "#17110D" : "#F26A1B");
  }
  function aplicarTexto() { if (p.texto === "1" || p.texto === "2") raiz.setAttribute("data-texto", p.texto); else raiz.removeAttribute("data-texto"); }
  if (escuroSistema && escuroSistema.addEventListener) escuroSistema.addEventListener("change", function () { if (!p.tema || p.tema === "auto") aplicarTema(); });
  aplicarTema();

  var dlg = $("conforto"), form = $("form-conforto");
  if (!dlg || !form) return;

  function marcar(nome, valor) { var el = form.querySelector('input[name="' + nome + '"][value="' + valor + '"]'); if (el) el.checked = true; }
  function preencher() {
    marcar("tema", p.tema === "claro" || p.tema === "escuro" ? p.tema : "auto");
    marcar("texto", p.texto === "1" || p.texto === "2" ? p.texto : "0");
    marcar("movimento", p.movimento === "reduzido" ? "reduzido" : "completo");
    marcar("economia", p.economia === true ? "sim" : "nao");
    if (temMedicao) marcar("medicao", p.medicao === true ? "sim" : "nao");
  }

  /* bloco de privacidade: diz a verdade sobre o que o site mede */
  $("conf-priv").innerHTML = temMedicao
    ? '<fieldset><legend>Medição de visitas</legend><div class="seg"><label><input type="radio" name="medicao" value="sim">Permitir</label><label><input type="radio" name="medicao" value="nao">Não permitir</label></div>' +
      '<small>Ajuda a loja a saber quais produtos as pessoas mais olham. Sem sua permissão, nada é medido.</small></fieldset>'
    : '<p class="conf-selo"><b>Sem rastreadores de anúncio.</b> Este site não segue você pela internet. Nome e WhatsApp só são usados para separar seu pedido.</p>';

  $("abrir-conforto").addEventListener("click", function () { preencher(); dlg.showModal(); });
  $("fechar-conforto").addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });

  form.addEventListener("change", function (e) {
    var n = e.target.name, v = e.target.value, recarregar = false;
    if (n === "tema") { p.tema = v; aplicarTema(); }
    else if (n === "texto") { p.texto = v; aplicarTexto(); if (window.ScrollTrigger) setTimeout(function () { ScrollTrigger.refresh(); }, 50); }
    else if (n === "movimento") { p.movimento = v; recarregar = true; }
    else if (n === "economia") { p.economia = v === "sim"; recarregar = true; }
    else if (n === "medicao") { p.medicao = v === "sim"; recarregar = true; }
    salvar();
    if (recarregar) { $("conf-aviso").hidden = false; setTimeout(function () { location.reload(); }, 900); }
  });
  $("conf-padrao").addEventListener("click", function () {
    var med = p.medicao; p = {}; if (med !== undefined) p.medicao = med; salvar(); location.reload();
  });

  /* aviso de medição (LGPD): só aparece se a loja ligar Analytics ou Pixel, com dois botões do mesmo tamanho */
  if (temMedicao && p.medicao === undefined) {
    var av = $("aviso-medicao");
    av.hidden = false;
    av.addEventListener("click", function (e) {
      var b = e.target.closest("[data-medicao]"); if (!b) return;
      p.medicao = b.getAttribute("data-medicao") === "sim"; salvar(); av.hidden = true;
      if (p.medicao) location.reload();
    });
  }
})();

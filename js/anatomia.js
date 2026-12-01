/*
  Figura "O caminho da sua sacola" (estilo Anatomy) na seção Como comprar.
  Só carrega quando a seção chega perto da tela. A sacola anda na esteira de estação em estação
  (com uma mola suave), acende o passo correspondente e para quando sai da tela.
  Toque/clique num passo ou na figura, ou use as setas, para levar a sacola até ele.
  Com "menos movimento", a sacola pula direto de um passo para o outro, sem animação.
*/
(function () {
  "use strict";
  var secao = document.getElementById("como-comprar");
  var lista = secao && secao.querySelector(".passos");
  if (!secao || !lista || !window.fetch) return;
  var conf = window.IDEAL_CONFORTO || {};
  var calmo = (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) || conf.movimento === "reduzido";

  function montar(html) {
    var caixa = document.createElement("div");
    caixa.innerHTML = html;
    lista.parentNode.insertBefore(caixa, lista);
    var palco = caixa.querySelector(".iso-stage");
    if (!palco) return;
    var paradas = palco.dataset.paradas.split(",").map(Number);
    var nomes = palco.dataset.nomes.split("|");
    var ux = Number(palco.dataset.ux), uy = Number(palco.dataset.uy);
    var sacola = palco.querySelector('[data-part="sacola"]');
    var lona = palco.querySelector('[data-part="lona"]');
    var pontos = palco.querySelector('[data-part="pontos"]');
    var marcos = [].slice.call(palco.querySelectorAll("[data-marco]"));
    var leitura = caixa.querySelector("[data-leitura]"), fig = caixa.querySelector("[data-fig]");
    var itens = [].slice.call(lista.children);

    var tocando = false;
    lista.addEventListener("touchstart", function () { tocando = true; passeio = false; }, { passive: true });
    lista.addEventListener("touchend", function () { tocando = false; }, { passive: true });
    var x = paradas[0], v = 0, alvo = 0, passo = -1, visivel = false, quadro = 0, ultimo = 0, relogio = 0, passeio = !calmo, espera = 0;

    function marcar(i) {
      if (i === passo) return;
      passo = i;
      marcos.forEach(function (m, j) { m.classList.toggle("ativo", j === i); });
      itens.forEach(function (li, j) { li.classList.toggle("ativo", j === i); });
      // no celular os passos deslizam de lado: leva o cartão ativo para a vista, sem rolar a página
      if (passeio && !tocando && lista.scrollWidth > lista.clientWidth + 4 && itens[i]) {
        try { lista.scrollTo({ left: itens[i].offsetLeft - lista.offsetLeft, behavior: calmo ? "auto" : "smooth" }); } catch (e) {}
      }
      pontos.classList.toggle("ativo", i === 2);
      leitura.textContent = nomes[i];
      fig.textContent = "Passo " + (i + 1) + " de " + nomes.length;
      palco.setAttribute("aria-valuenow", String(i + 1));
      palco.setAttribute("aria-valuetext", nomes[i]);
    }
    function desenhar() {
      sacola.setAttribute("transform", "translate(" + (ux * x).toFixed(2) + " " + (uy * x).toFixed(2) + ")");
      var deslize = ((x - paradas[0]) % 10 + 10) % 10; // a lona anda junto com a sacola
      lona.setAttribute("transform", "translate(" + (ux * deslize).toFixed(2) + " " + (uy * deslize).toFixed(2) + ")");
      var perto = 0;
      paradas.forEach(function (p, i) { if (Math.abs(p - x) < Math.abs(paradas[perto] - x)) perto = i; });
      if (Math.abs(paradas[perto] - x) < 6) marcar(perto);
    }
    function tique(agora) {
      var dt = ultimo ? Math.min((agora - ultimo) / 1000, 1 / 30) : 1 / 60;
      ultimo = agora;
      if (passeio) { relogio += dt; if (relogio > 2.4) { relogio = 0; alvo = (alvo + 1) % paradas.length; } }
      var destino = paradas[alvo];
      if (calmo) { x = destino; v = 0; }
      else {
        // mola amortecida: chega, passa um tiquinho e assenta, como uma esteira de verdade
        var rigidez = 60, atrito = 13;
        for (var i = 0; i < 4; i++) { v += ((destino - x) * rigidez - v * atrito) * dt / 4; x += v * dt / 4; }
        if (Math.abs(destino - x) < 0.02 && Math.abs(v) < 0.02) { x = destino; v = 0; }
      }
      desenhar();
      var parado = !passeio && x === destino && v === 0;
      quadro = visivel && !parado ? requestAnimationFrame(tique) : 0;
    }
    function rodar() { if (!quadro && visivel) { ultimo = 0; quadro = requestAnimationFrame(tique); } }
    function ir(i) {
      passeio = false; alvo = Math.max(0, Math.min(paradas.length - 1, i));
      clearTimeout(espera);
      if (!calmo) espera = setTimeout(function () { passeio = true; relogio = 0; rodar(); }, 6000);
      if (calmo) { x = paradas[alvo]; desenhar(); } else rodar();
    }
    itens.forEach(function (li, i) {
      li.addEventListener("click", function () { ir(i); });
      li.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") ir(i); });
    });
    palco.addEventListener("click", function (e) {
      var r = palco.getBoundingClientRect();
      ir(Math.floor(((e.clientX - r.left) / r.width) * paradas.length));
    });
    palco.addEventListener("keydown", function (e) {
      var para = null;
      if (e.key === "ArrowRight" || e.key === "ArrowUp") para = alvo + 1;
      if (e.key === "ArrowLeft" || e.key === "ArrowDown") para = alvo - 1;
      if (e.key === "Home") para = 0;
      if (e.key === "End") para = paradas.length - 1;
      if (para === null) return;
      e.preventDefault(); ir(para);
    });
    new IntersectionObserver(function (es) { visivel = es[es.length - 1].isIntersecting; if (visivel) rodar(); }).observe(palco);
    document.addEventListener("visibilitychange", function () { if (document.hidden) { cancelAnimationFrame(quadro); quadro = 0; } else rodar(); });
    marcar(0); desenhar();
  }

  var carregado = false;
  function carregar() {
    if (carregado) return; carregado = true;
    fetch("/js/anatomia/figura.html", { credentials: "same-origin" })
      .then(function (r) { return r.ok ? r.text() : ""; })
      .then(function (t) { if (t) montar(t); })
      .catch(function () {});
  }
  if (window.IntersectionObserver) {
    var obs = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { obs.disconnect(); carregar(); }
    }, { rootMargin: "500px 0px" });
    obs.observe(secao);
    // no computador, carrega também quando o navegador fica livre (rolagem suave pode atrasar o aviso)
    if (matchMedia("(min-width: 821px)").matches) window.addEventListener("load", function () {
      setTimeout(function () { if (!lista.previousElementSibling || !lista.previousElementSibling.querySelector || !lista.previousElementSibling.querySelector(".ideal-fig")) { obs.disconnect(); carregar(); } }, 2500);
    });
  } else carregar();
})();

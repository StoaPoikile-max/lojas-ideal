/*
  Efeitos do site: rolagem suave (Lenis), animações de entrada e de rolagem (GSAP + ScrollTrigger + SplitText)
  e o fundo 3D da abertura (Three.js, carregado só em aparelhos que aguentam).
  Se algo aqui falhar, o site continua funcionando normalmente, só sem os efeitos.
  Quem pediu "menos movimento" no celular ou no computador não recebe nenhum efeito.
*/
(function () {
  "use strict";
  var raiz = document.documentElement;
  var calmo = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (calmo || !window.gsap || !window.ScrollTrigger) { raiz.classList.add("sem-efeitos"); return; }

  var gsap = window.gsap, ST = window.ScrollTrigger, Split = window.SplitText;
  gsap.registerPlugin(ST); if (Split) gsap.registerPlugin(Split);
  var cedo = performance.now() < 1800; /* se os arquivos demoraram, mostra a abertura sem a entrada animada */
  raiz.classList.add("animado");
  var $$ = function (sel, el) { return [].slice.call((el || document).querySelectorAll(sel)); };
  var mouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Lenis: rolagem suave ---------- */
  var lenis = null;
  if (window.Lenis) {
    try {
      lenis = new window.Lenis({
        autoRaf: false, lerp: 0.11, wheelMultiplier: 1,
        anchors: { offset: -76 },
        prevent: function (no) { return !!(no && no.closest && no.closest("dialog,.trilho,[data-lenis-prevent]")); }
      });
      lenis.on("scroll", ST.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
      window.idealLenis = lenis;
      /* com a sacola ou o detalhe abertos, a página de trás não rola */
      var trava = function () { document.querySelector("dialog[open]") ? lenis.stop() : lenis.start(); };
      var mo = new MutationObserver(trava);
      $$("dialog").forEach(function (d) { mo.observe(d, { attributes: true, attributeFilter: ["open"] }); });
    } catch (e) { lenis = null; }
  }

  /* ---------- abertura ---------- */
  var tituloAbertura = document.querySelector(".abertura h1");
  if (cedo) {
    var tl = gsap.timeline({ defaults: { ease: "expo.out", duration: 1 } });
    tl.from(".selo-topo", { y: 18, autoAlpha: 0, duration: .7 });
    if (Split && tituloAbertura) {
      var sp = Split.create(tituloAbertura, { type: "words", mask: "words", wordsClass: "palavra" });
      tl.from(sp.words, { yPercent: 115, rotate: 4, duration: 1.1, stagger: .055 }, "-=.35");
    } else if (tituloAbertura) {
      tl.from(tituloAbertura, { y: 40, autoAlpha: 0 }, "-=.35");
    }
    tl.from(".grifo", { "--risco": 0, duration: .9, ease: "power3.inOut" }, "-=.6")
      .from(".abertura .miolo > div:first-child > p, .abertura .acoes .btn, .abertura .oi", { y: 26, autoAlpha: 0, stagger: .08, duration: .8 }, "-=.8")
      .from(".abertura .cena", { y: 60, scale: .86, rotationY: -18, autoAlpha: 0, duration: 1.4, transformPerspective: 1200 }, .25)
      .from(".abertura .anel", { scale: 0, autoAlpha: 0, stagger: .12, duration: 1.6 }, .1);
  }

  /* a abertura "afunda" enquanto a página sobe */
  gsap.to(".abertura .miolo", { yPercent: 8, autoAlpha: .5, ease: "none", scrollTrigger: { trigger: ".abertura", start: "top top", end: "bottom top", scrub: true } });
  $$(".abertura .anel").forEach(function (a, i) {
    gsap.to(a, { y: (i + 1) * 70, rotation: (i % 2 ? -1 : 1) * 40, ease: "none", scrollTrigger: { trigger: ".abertura", start: "top top", end: "bottom top", scrub: true } });
  });

  /* ---------- títulos letra por letra ---------- */
  if (Split) {
    $$("main section > .miolo > h2, .cab h2, .faixa-loja h2, .insta h2").forEach(function (h) {
      var s = Split.create(h, { type: "words,chars", mask: "words", charsClass: "letra" });
      gsap.from(s.chars, { yPercent: 110, duration: .8, ease: "expo.out", stagger: .018, scrollTrigger: { trigger: h, start: "top 88%", once: true } });
    });
  }

  /* ---------- blocos que surgem ao rolar ---------- */
  function revelar(sel, de) {
    var abaixo = $$(sel).filter(function (el) { return el.getBoundingClientRect().top > window.innerHeight * .92; });
    if (!abaixo.length) return;
    gsap.set(abaixo, Object.assign({ autoAlpha: 0 }, de));
    ST.batch(abaixo, {
      start: "top 90%", once: true,
      onEnter: function (lote) { gsap.to(lote, { autoAlpha: 1, x: 0, y: 0, scale: 1, rotation: 0, duration: .9, ease: "expo.out", stagger: .08, overwrite: true }); }
    });
  }
  revelar(".vantagens li", { y: 30 });
  revelar(".cat", { y: 50, scale: .94 });
  revelar(".passos li", { y: 40, rotation: -2 });
  revelar(".bloco", { y: 40 });
  revelar(".rod-grid > *, .rod-pag, .rod-verso", { y: 30 });

  /* cartões das prateleiras entram da direita, um atrás do outro */
  function animarVitrine(primeira) {
    $$("#vitrine .prateleira, #vitrine .grade").forEach(function (bloco) {
      var cards = $$(".produto", bloco).slice(0, 8);
      if (!cards.length) return;
      var fora = bloco.getBoundingClientRect().top > window.innerHeight * .9;
      if (!primeira || !fora) { gsap.fromTo(cards, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: .6, ease: "power3.out", stagger: .04, overwrite: true }); return; }
      gsap.set(cards, { autoAlpha: 0, x: 60 });
      ST.create({ trigger: bloco, start: "top 88%", once: true, onEnter: function () { gsap.to(cards, { autoAlpha: 1, x: 0, duration: .9, ease: "expo.out", stagger: .06 }); } });
    });
  }
  animarVitrine(true);
  document.addEventListener("ideal:vitrine", function () { animarVitrine(false); ST.refresh(); });

  /* ---------- parallax ---------- */
  gsap.fromTo(".insta img", { y: -50, rotation: -9 }, { y: 50, rotation: 2, ease: "none", scrollTrigger: { trigger: ".insta", start: "top bottom", end: "bottom top", scrub: true } });
  gsap.fromTo(".faixa-loja .retrato", { y: 22 }, { y: -22, ease: "none", scrollTrigger: { trigger: ".faixa-loja", start: "top bottom", end: "bottom top", scrub: true } });

  /* letreiro "ideal" do rodapé sobe letra por letra junto com a rolagem */
  var letreiro = document.querySelector(".rod-letreiro");
  if (Split && letreiro) {
    var sl = Split.create(letreiro, { type: "chars", charsClass: "letra" });
    gsap.from(sl.chars, { yPercent: 90, autoAlpha: 0, stagger: .08, ease: "power2.out", scrollTrigger: { trigger: letreiro, start: "top bottom", end: "bottom 92%", scrub: 1 } });
  }

  /* ---------- topo some ao descer e volta ao subir ---------- */
  var topo = document.getElementById("topo");
  if (topo) {
    ST.create({
      start: 0, end: "max",
      onUpdate: function (s) {
        var y = s.scroll();
        topo.classList.toggle("escondido", s.direction === 1 && y > 420 && !document.querySelector("dialog[open]"));
      }
    });
  }

  /* ---------- botões "magnéticos" (só com mouse) ---------- */
  if (mouse) {
    $$(".abertura .btn, .insta .btn, .btn-sacola").forEach(function (b) {
      var px = gsap.quickTo(b, "x", { duration: .5, ease: "power3.out" }), py = gsap.quickTo(b, "y", { duration: .5, ease: "power3.out" });
      b.addEventListener("pointermove", function (e) { var r = b.getBoundingClientRect(); px((e.clientX - r.left - r.width / 2) * .25); py((e.clientY - r.top - r.height / 2) * .35); });
      b.addEventListener("pointerleave", function () { px(0); py(0); });
    });
  }

  /* as fontes mudam a altura dos blocos: recalcula as posições quando chegarem */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
  window.addEventListener("load", function () { ST.refresh(); });

  /* ---------- fundo 3D (Three.js) ---------- */
  function podeTer3D() {
    var c = navigator.connection;
    if (c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || ""))) return false;
    if ((navigator.deviceMemory || 4) < 4 || (navigator.hardwareConcurrency || 4) < 4) return false;
    try { var t = document.createElement("canvas"); return !!(t.getContext("webgl2") || t.getContext("webgl")); } catch (e) { return false; }
  }
  function carregar3D() {
    var alvo = document.querySelector(".abertura");
    if (!alvo || !podeTer3D()) return;
    var leve = window.matchMedia("(max-width: 820px)").matches || (navigator.deviceMemory || 8) < 8;
    import("/js/cena3d.min.js").then(function (m) { m.iniciar(alvo, { leve: leve, logo: "/fotos/logo-branco.png" }); }).catch(function () {});
  }
  var depois = function () { (window.requestIdleCallback || function (f) { setTimeout(f, 300); })(carregar3D, { timeout: 2500 }); };
  if (document.readyState === "complete") depois(); else window.addEventListener("load", depois);
})();

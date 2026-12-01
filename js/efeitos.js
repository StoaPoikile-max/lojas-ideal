/*
  Efeitos do site: rolagem suave (Lenis), animações de entrada e de rolagem (GSAP + ScrollTrigger + SplitText)
  e o fundo 3D da abertura (Three.js, carregado só em aparelhos que aguentam).
  Se algo aqui falhar, o site continua funcionando normalmente, só sem os efeitos.
  Quem pediu "menos movimento" no celular ou no computador não recebe nenhum efeito.
*/
(function () {
  "use strict";
  var raiz = document.documentElement;
  var conf = window.IDEAL_CONFORTO || {};
  var calmo = (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) || conf.movimento === "reduzido";
  var economia = conf.economia === true;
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
      onEnter: function (lote) { gsap.to(lote, { autoAlpha: 1, x: 0, y: 0, scale: 1, rotation: 0, rotationX: 0, rotationY: 0, duration: .9, ease: "expo.out", stagger: .08, overwrite: true }); }
    });
  }
  revelar(".vantagens li", { y: 30 });
  revelar(".pres-cab, .achador, .pres-mascote", { y: 40 });
  /* passos "viram" em 3D como cartas sobre a mesa */
  revelar(".passos li", { y: 30, rotationX: -80, transformPerspective: 900, transformOrigin: "50% 0%" });
  revelar(".bloco", { y: 40 });
  revelar(".rod-grid > *, .rod-pag, .rod-verso", { y: 30 });

  /* cartões das prateleiras entram da direita, um atrás do outro */
  function animarVitrine(primeira) {
    $$("#vitrine .prateleira, #vitrine .grade").forEach(function (bloco) {
      var cards = $$(".produto", bloco).slice(0, 8);
      if (!cards.length) return;
      var fora = bloco.getBoundingClientRect().top > window.innerHeight * .9;
      if (!primeira || !fora) { gsap.fromTo(cards, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: .6, ease: "power3.out", stagger: .04, overwrite: true }); return; }
      gsap.set(cards, { autoAlpha: 0, x: 60, rotationY: -35, transformPerspective: 900, transformOrigin: "0% 50%" });
      ST.create({ trigger: bloco, start: "top 88%", once: true, onEnter: function () { gsap.to(cards, { autoAlpha: 1, x: 0, rotationY: 0, duration: 1, ease: "expo.out", stagger: .06 }); } });
    });
  }
  animarVitrine(true);
  document.addEventListener("ideal:vitrine", function () { animarVitrine(false); ST.refresh(); });

  /* ---------- coleções: presas na tela, andando para o lado (computador) ---------- */
  var secCol = document.querySelector(".colecoes"), trilhoCol = document.getElementById("cats"), barraCol = document.getElementById("col-progresso");
  if (secCol && trilhoCol) {
    var mm = gsap.matchMedia();
    mm.add("(min-width: 821px)", function () {
      secCol.classList.add("efeito-horizontal");
      var distancia = function () { return Math.max(0, trilhoCol.scrollWidth - window.innerWidth); };
      var anda = gsap.to(trilhoCol, {
        x: function () { return -distancia(); }, ease: "none",
        scrollTrigger: {
          trigger: secCol, pin: true, scrub: 1, refreshPriority: 1, start: "top top", invalidateOnRefresh: true, anticipatePin: 1,
          end: function () { return "+=" + distancia(); },
          onUpdate: function (st) { if (barraCol) barraCol.style.transform = "scaleX(" + Math.max(.08, st.progress) + ")"; }
        }
      });
      /* cada painel inclina e as fotos andam em velocidades diferentes */
      $$(".painel", trilhoCol).forEach(function (pn) {
        gsap.fromTo(pn, { rotationY: -12, scale: .92 }, { rotationY: 8, scale: 1, ease: "none", transformPerspective: 1400,
          scrollTrigger: { trigger: pn, containerAnimation: anda, start: "left right", end: "right left", scrub: true } });
        $$(".painel-fotos img", pn).forEach(function (im, k) {
          gsap.fromTo(im, { xPercent: 18 + k * 14 }, { xPercent: -18 - k * 14, ease: "none",
            scrollTrigger: { trigger: pn, containerAnimation: anda, start: "left right", end: "right left", scrub: true } });
        });
      });
      return function () { secCol.classList.remove("efeito-horizontal"); gsap.set(trilhoCol, { clearProps: "transform" }); };
    });
    /* no celular: os painéis deslizam com o dedo e a barrinha acompanha */
    var janela = secCol.querySelector(".col-janela");
    if (janela && barraCol) janela.addEventListener("scroll", function () {
      if (secCol.classList.contains("efeito-horizontal")) return;
      var m = janela.scrollWidth - janela.clientWidth; barraCol.style.transform = "scaleX(" + Math.max(.08, m ? janela.scrollLeft / m : 0) + ")";
    }, { passive: true });
  }

  /* ---------- faixa que gira: acelera, inverte e entorta com a velocidade da rolagem ---------- */
  var giro = document.getElementById("giro");
  if (giro) {
    var voltas = gsap.to(giro, { xPercent: -50, ease: "none", duration: 38, repeat: -1 });
    var torto = gsap.quickTo(giro, "skewX", { duration: .5, ease: "power3.out" });
    var dirGiro = 1, ultimo = 0;
    ST.create({
      trigger: ".giro-faixa", start: "top bottom", end: "bottom top",
      onToggle: function (st) { st.isActive ? voltas.play() : voltas.pause(); },
      onUpdate: function (st) {
        var v = st.getVelocity(); if (Math.abs(v) > 30) dirGiro = v > 0 ? 1 : -1;
        var agora = performance.now(); if (agora - ultimo < 60) return; ultimo = agora;
        gsap.to(voltas, { timeScale: dirGiro * (1 + Math.min(Math.abs(v) / 260, 6)), duration: .3, overwrite: true });
        gsap.to(voltas, { timeScale: dirGiro, duration: 1.2, delay: .3, overwrite: false });
        torto(gsap.utils.clamp(-12, 12, v / -160));
      }
    });
  }

  /* ---------- parallax ---------- */
  gsap.fromTo(".insta img", { y: -50, rotation: -9 }, { y: 50, rotation: 2, ease: "none", scrollTrigger: { trigger: ".insta", start: "top bottom", end: "bottom top", scrub: true } });
  gsap.fromTo(".faixa-loja .retrato", { y: 22 }, { y: -22, ease: "none", scrollTrigger: { trigger: ".faixa-loja", start: "top bottom", end: "bottom top", scrub: true } });

  /* letreiro "ideal" do rodapé sobe letra por letra junto com a rolagem */
  var letreiro = document.querySelector(".rod-letreiro");
  if (Split && letreiro) {
    var sl = Split.create(letreiro, { type: "chars", charsClass: "letra" });
    /* as letras levantam em 3D, como se estivessem deitadas no chão */
    gsap.from(sl.chars, { rotationX: -95, yPercent: 40, autoAlpha: 0, transformOrigin: "50% 100%", stagger: .08, ease: "power2.out", scrollTrigger: { trigger: letreiro, start: "top bottom", end: "bottom 95%", scrub: 1 } });
    if (mouse) {
      var lx = gsap.quickTo(letreiro, "rotationY", { duration: .8, ease: "power3.out" }), ly = gsap.quickTo(letreiro, "rotationX", { duration: .8, ease: "power3.out" });
      letreiro.parentNode.addEventListener("pointermove", function (e) { var r = letreiro.getBoundingClientRect(); lx(((e.clientX - r.left) / r.width - .5) * 24); ly(((e.clientY - r.top) / r.height - .5) * -18); });
    }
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

  /* ---------- cartões de produto inclinam em 3D seguindo o mouse ---------- */
  if (mouse) {
    var atual = null;
    var soltar = function (c) { if (c) gsap.to(c, { rotationX: 0, rotationY: 0, z: 0, duration: .6, ease: "power3.out" }); };
    document.addEventListener("pointermove", function (e) {
      var c = e.target.closest ? e.target.closest(".produto") : null;
      if (c !== atual) { soltar(atual); atual = c; }
      if (!c) return;
      var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      gsap.to(c, { rotationY: x * 12, rotationX: y * -10, z: 20, transformPerspective: 800, duration: .4, ease: "power2.out", overwrite: "auto" });
      c.style.setProperty("--gx", ((x + .5) * 100).toFixed(0) + "%"); c.style.setProperty("--gy", ((y + .5) * 100).toFixed(0) + "%");
    }, { passive: true });
  }

  /* ---------- menu do topo marca a seção em que a pessoa está ---------- */
  $$(".topo nav a[href^='#']").forEach(function (a) {
    var alvo = document.querySelector(a.getAttribute("href")); if (!alvo) return;
    ST.create({ trigger: alvo, start: "top 45%", end: "bottom 45%", onToggle: function (st) { a.classList.toggle("ativo", st.isActive); } });
  });

  /* ---------- cursor com rótulo (só com mouse) ---------- */
  if (mouse) {
    var cur = document.createElement("div"); cur.className = "cursor"; cur.setAttribute("aria-hidden", "true"); cur.innerHTML = "<span></span>";
    document.body.appendChild(cur);
    var cx = gsap.quickTo(cur, "x", { duration: .35, ease: "power3.out" }), cy = gsap.quickTo(cur, "y", { duration: .35, ease: "power3.out" });
    var ROTULOS = [[".palco", "Arraste"], [".painel", "Abrir"], [".foto,.carta.ativa,.cat", "Ver"]];
    window.addEventListener("pointermove", function (e) {
      cx(e.clientX); cy(e.clientY); cur.classList.add("visivel");
      var t = e.target && e.target.closest ? e.target : null, txt = "";
      if (t && !t.closest("input,select,textarea,dialog")) {
        for (var i = 0; i < ROTULOS.length; i++) { if (t.closest(ROTULOS[i][0])) { txt = ROTULOS[i][1]; if (t.closest(".carta.ativa,.foto")) txt = "Ver"; break; } }
      }
      cur.classList.toggle("grande", !!txt); cur.firstChild.textContent = txt;
      cur.style.display = document.querySelector("dialog[open]") ? "none" : "";
    }, { passive: true });
    document.addEventListener("pointerleave", function () { cur.classList.remove("visivel"); });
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
  var modulo3D = null;
  function pegar3D() { if (!modulo3D) modulo3D = import("/js/cena3d.min.js"); return modulo3D; }
  /* caixa de presente 3D: carrega quando o achador se aproxima da tela */
  var caixa3D = document.getElementById("pres-3d"), presente3D = null, abrirDepois = false;
  if (caixa3D && !economia) {
    ST.create({ trigger: "#presentes", start: "top 160%", once: true, onEnter: function () {
      if (!podeTer3D()) { caixa3D.classList.add("sem3d"); return; }
      pegar3D().then(function (m) {
        presente3D = m.iniciarPresente(caixa3D, { leve: window.matchMedia("(max-width: 820px)").matches });
        if (!presente3D) caixa3D.classList.add("sem3d"); else if (abrirDepois) presente3D.abrir();
      }).catch(function () { caixa3D.classList.add("sem3d"); });
    } });
    document.addEventListener("ideal:presente", function (e) {
      if (!e.detail || !e.detail.achou) return;
      if (presente3D) presente3D.abrir(); else abrirDepois = true;
    });
  } else if (caixa3D) caixa3D.classList.add("sem3d");

  function carregar3D() {
    var alvo = document.querySelector(".abertura");
    if (!alvo || economia) return;
    var celular = window.matchMedia("(max-width: 820px)").matches;
    /* degradê animado em WebGL (leve): vale para todos os aparelhos que têm WebGL */
    if (window.IdealDegrade) { try { window.IdealDegrade.iniciar(alvo, { leve: celular }); } catch (e) {} }
    /* no celular fica só o degradê: as formas 3D pesam ~570 KB e gastam bateria */
    if (celular || !podeTer3D()) return;
    var leve = (navigator.deviceMemory || 8) < 8;
    pegar3D().then(function (m) { m.iniciar(alvo, { leve: leve, logo: "/fotos/logo-branco.png" }); }).catch(function () {});
  }
  var depois = function () { (window.requestIdleCallback || function (f) { setTimeout(f, 300); })(carregar3D, { timeout: 2500 }); };
  if (document.readyState === "complete") depois(); else window.addEventListener("load", depois);
})();

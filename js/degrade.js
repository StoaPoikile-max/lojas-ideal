/*
  Degradê animado da abertura (no estilo "Shader Gradient"), feito em WebGL puro, sem biblioteca.
  Manchas de luz nas cores da Ideal (dourado, laranja, fogo e um toque de rosa) que escorrem devagar.
  - Desenha em resolução reduzida (o degradê é suave, ninguém percebe) e a 30 quadros no celular.
  - Para sozinho quando a abertura sai da tela ou a aba fica escondida.
  - Se o aparelho não tiver WebGL, nada acontece: fica o degradê em CSS que já existe.
  Uso: window.IdealDegrade.iniciar(elemento, { leve: true/false })
*/
(function () {
  "use strict";

  var VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

  var FRAG = [
    "precision mediump float;",
    "uniform vec2 r;uniform float t;uniform float escuro;",
    // ruído simples (value noise) — barato e suficiente para manchas suaves
    "float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}",
    "float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);",
    "return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}",
    "float fbm(vec2 p){float v=0.,a=.5;for(int k=0;k<4;k++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}",
    "void main(){",
    "  vec2 uv=gl_FragCoord.xy/r;vec2 q=uv;q.x*=r.x/r.y;",
    "  float s=t*.06;",
    // distorção em camadas (domain warping): é isso que dá o efeito de seda/líquido
    "  vec2 w=vec2(fbm(q*1.3+vec2(s,-s*.7)),fbm(q*1.3+vec2(-s*.8,s)+4.1));",
    "  float f=fbm(q*1.1+w*1.6+vec2(s*.5,0.));",
    "  float g=fbm(q*.8-w*1.2+vec2(0.,s*.6)+7.3);",
    // paleta da marca
    "  vec3 ouro=vec3(1.,.70,.12),lar=vec3(1.,.56,.14),fogo=vec3(.95,.42,.11),brasa=vec3(.89,.22,.06),rosa=vec3(.85,.23,.49),creme=vec3(1.,.91,.66);",
    "  vec3 c=mix(lar,fogo,smoothstep(.25,.75,f));",
    "  c=mix(c,brasa,smoothstep(.45,.85,g)*.9);",
    "  c=mix(c,rosa,smoothstep(.45,.85,f*g*2.)*.7*(1.15-uv.y));",
    "  c=mix(c,ouro,smoothstep(.42,.8,w.x)*.85*(.35+uv.y));",
    // brilho que passa como um reflexo
    "  float b=smoothstep(.62,.98,fbm(q*2.2+w*2.5-vec2(s*1.4,0.)));",
    "  c=mix(c,creme,b*.4);",
    // escurece um pouco à esquerda, atrás do texto, para manter a leitura do título branco
    "  c*=mix(.86,1.04,smoothstep(.0,.75,uv.x));",
    "  c*=mix(1.,.82,escuro);",
    // granulado leve: tira a cara de degradê de computador
    "  c+=(h(gl_FragCoord.xy+fract(t))-.5)*.035;",
    "  gl_FragColor=vec4(c,1.);",
    "}"
  ].join("\n");

  function shader(gl, tipo, fonte) {
    var s = gl.createShader(tipo);
    gl.shaderSource(s, fonte); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { gl.deleteShader(s); return null; }
    return s;
  }

  function iniciar(alvo, opcoes) {
    opcoes = opcoes || {};
    var leve = !!opcoes.leve;
    var tela = document.createElement("canvas");
    tela.className = "degrade-fundo";
    tela.setAttribute("aria-hidden", "true");
    var gl;
    try { gl = tela.getContext("webgl", { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: "low-power", preserveDrawingBuffer: false }); } catch (e) { gl = null; }
    if (!gl) return null;

    var vs = shader(gl, gl.VERTEX_SHADER, VERT), fs = shader(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return null;
    var prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);

    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var uR = gl.getUniformLocation(prog, "r"), uT = gl.getUniformLocation(prog, "t"), uE = gl.getUniformLocation(prog, "escuro");

    alvo.prepend(tela);

    var escala = leve ? 0.35 : 0.5; // resolução interna: o degradê é suave, então pode ser baixa
    function medir() {
      var w = Math.max(1, Math.round(alvo.clientWidth * escala)), hgt = Math.max(1, Math.round(alvo.clientHeight * escala));
      if (tela.width !== w || tela.height !== hgt) { tela.width = w; tela.height = hgt; gl.viewport(0, 0, w, hgt); }
      gl.uniform2f(uR, w, hgt);
    }
    medir();
    var ro = window.ResizeObserver ? new ResizeObserver(medir) : null;
    if (ro) ro.observe(alvo); else window.addEventListener("resize", medir, { passive: true });

    var visivel = true, aba = !document.hidden, rodando = false, ultimo = 0, inicio = performance.now() - 8000;
    var passo = leve ? 1000 / 30 : 1000 / 45;
    function quadro(agora) {
      if (!(visivel && aba)) { rodando = false; return; }
      requestAnimationFrame(quadro);
      if (agora - ultimo < passo) return;
      ultimo = agora;
      gl.uniform1f(uT, (agora - inicio) / 1000);
      gl.uniform1f(uE, document.documentElement.getAttribute("data-tema") === "escuro" ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!tela.classList.contains("pronta")) tela.classList.add("pronta");
    }
    function ligar() { if (!rodando && visivel && aba) { rodando = true; requestAnimationFrame(quadro); } }

    if (window.IntersectionObserver) {
      new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; ligar(); }).observe(alvo);
    }
    document.addEventListener("visibilitychange", function () { aba = !document.hidden; ligar(); });
    tela.addEventListener("webglcontextlost", function (e) { e.preventDefault(); visivel = false; tela.remove(); });
    ligar();
    return { tela: tela };
  }

  window.IdealDegrade = { iniciar: iniciar };
})();

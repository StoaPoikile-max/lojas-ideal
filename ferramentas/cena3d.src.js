/*
  Fundo 3D da abertura (Three.js).
  Formas brilhantes nas cores da Ideal flutuando atrás do texto, com moedas da coroa.
  Segue o mouse/dedo e reage à rolagem. Só desenha enquanto a abertura está na tela.
  Gerado para js/cena3d.min.js com: npm run cena (dentro de ferramentas/)
*/
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Color, MathUtils,
  TorusGeometry, IcosahedronGeometry, SphereGeometry, CapsuleGeometry, CylinderGeometry, TorusKnotGeometry,
  MeshPhysicalMaterial, MeshStandardMaterial, HemisphereLight, DirectionalLight, PMREMGenerator,
  CanvasTexture, SRGBColorSpace, ACESFilmicToneMapping,
  BoxGeometry, InstancedMesh, Object3D, Vector3
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export function iniciar(alvo, opcoes) {
  opcoes = opcoes || {};
  var leve = !!opcoes.leve;
  var renderer;
  try {
    renderer = new WebGLRenderer({ antialias: !leve, alpha: true, powerPreference: "low-power" });
  } catch (e) { return null; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, leve ? 1 : 1.5));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  var tela = renderer.domElement;
  tela.setAttribute("aria-hidden", "true");
  tela.className = "cena3d";
  alvo.prepend(tela);

  var cena = new Scene();
  var camera = new PerspectiveCamera(35, 1, 0.1, 60);
  camera.position.set(0, 0, 10);

  var pmrem = new PMREMGenerator(renderer);
  cena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  cena.add(new HemisphereLight(0xfff1dc, 0x8a2a08, 1.1));
  var sol = new DirectionalLight(0xffffff, 2.2); sol.position.set(4, 6, 8); cena.add(sol);

  var CORES = ["#FFB21E", "#FF9A2B", "#F26A1B", "#E4380F", "#D93A7C", "#FFE7A8", "#FFFFFF"];
  function material(cor, vidro) {
    return new MeshPhysicalMaterial({
      color: new Color(cor), roughness: vidro ? 0.08 : 0.28, metalness: vidro ? 0 : 0.15,
      clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.4, sheenColor: new Color("#FFE7A8"),
      transmission: vidro && !leve ? 0.6 : 0, thickness: 0.8, ior: 1.4
    });
  }

  /* moeda com a coroa: textura desenhada num canvas com o logo branco */
  function moeda(img) {
    var c = document.createElement("canvas"); c.width = c.height = 256;
    var g = c.getContext("2d");
    var gr = g.createLinearGradient(0, 0, 256, 256);
    gr.addColorStop(0, "#FFB21E"); gr.addColorStop(.5, "#F26A1B"); gr.addColorStop(1, "#E4380F");
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 8; g.beginPath(); g.arc(128, 128, 112, 0, Math.PI * 2); g.stroke();
    if (img && img.naturalWidth) {
      var r = Math.min(150 / img.naturalWidth, 150 / img.naturalHeight);
      var w = img.naturalWidth * r, h = img.naturalHeight * r;
      g.drawImage(img, 128 - w / 2, 128 - h / 2, w, h);
    }
    var t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace;
    var face = new MeshStandardMaterial({ map: t, roughness: .35, metalness: .25 });
    var borda = new MeshStandardMaterial({ color: "#FFB21E", roughness: .25, metalness: .7 });
    var m = new Mesh(new CylinderGeometry(0.62, 0.62, 0.12, leve ? 32 : 64), [borda, face, face]);
    m.rotation.x = Math.PI / 2;
    var gp = new Group(); gp.add(m); return gp;
  }

  var FORMAS = [
    function () { return new TorusGeometry(0.55, 0.22, leve ? 20 : 36, leve ? 48 : 96); },
    function () { return new IcosahedronGeometry(0.62, leve ? 1 : 4); },
    function () { return new SphereGeometry(0.5, leve ? 24 : 48, leve ? 16 : 32); },
    function () { return new CapsuleGeometry(0.28, 0.7, leve ? 6 : 12, leve ? 12 : 24); },
    function () { return new TorusKnotGeometry(0.4, 0.13, leve ? 64 : 160, leve ? 10 : 20); }
  ];

  /* posições em coordenadas da tela (-1 a 1), longe do centro do texto */
  var VAGAS = [
    [-.96, .82, -2.5], [-.9, -.88, -1.5], [-.2, .95, -5], [.1, -.92, -3], [.97, .78, -1.5],
    [.96, -.6, -.5], [.58, .97, -5.5], [-.99, .02, -6], [.42, -.98, -1.8], [-.42, .62, -9],
    [.72, .12, -7], [-.68, -.4, -8], [.05, -.25, -11]
  ];
  /* no celular o texto ocupa a largura toda: só quatro peças pequenas, nos cantos e bem ao fundo */
  if (leve) VAGAS = [[-1.02, .9, -4], [1.16, .58, -3], [-1.02, -.3, -5], [1.02, -.75, -4]];

  var grupo = new Group(); cena.add(grupo);
  var pecas = [];
  VAGAS.forEach(function (v, i) {
    var obj = (leve ? i === 1 : i % 5 === 3) ? null : new Mesh(FORMAS[i % FORMAS.length](), material(CORES[i % CORES.length], i % 4 === 1));
    if (!obj) { obj = moeda(null); obj.userData.moeda = true; }
    var s = (0.5 + ((i * 37) % 10) / 22) * (leve ? .7 : 1);
    obj.scale.setScalar(s);
    obj.userData.vaga = v;
    obj.userData.fase = i * 1.7;
    obj.userData.giro = [((i * 13) % 7 - 3) * 0.06, ((i * 7) % 5 - 2) * 0.09];
    obj.rotation.set(i, i * 0.5, 0);
    grupo.add(obj); pecas.push(obj);
  });

  /* troca a face das moedas pelo logo quando ele carregar */
  if (opcoes.logo) {
    var img = new Image();
    img.onload = function () {
      pecas.forEach(function (p, k) {
        if (!p.userData.moeda) return;
        var nova = moeda(img); nova.scale.copy(p.scale); nova.rotation.copy(p.rotation);
        Object.assign(nova.userData, p.userData);
        grupo.remove(p); limpar(p); grupo.add(nova); pecas[k] = nova;
      });
    };
    img.src = opcoes.logo;
  }

  function posicionar() {
    var w = alvo.clientWidth || 1, h = alvo.clientHeight || 1;
    renderer.setSize(w, h, false);
    tela.style.width = w + "px"; tela.style.height = h + "px";
    camera.aspect = w / h; camera.updateProjectionMatrix();
    pecas.forEach(function (p) {
      var v = p.userData.vaga, d = camera.position.z - v[2];
      var meiaAltura = Math.tan(MathUtils.degToRad(camera.fov / 2)) * d;
      p.userData.base = [v[0] * meiaAltura * camera.aspect * 0.98, v[1] * meiaAltura * 0.92, v[2]];
    });
  }

  var mx = 0, my = 0, cx = 0, cy = 0, rodando = false, visivel = true, t0 = performance.now(), quadro = 0;
  function mover(e) {
    var r = alvo.getBoundingClientRect();
    mx = ((e.clientX - r.left) / r.width - .5) * 2;
    my = ((e.clientY - r.top) / r.height - .5) * 2;
  }
  window.addEventListener("pointermove", mover, { passive: true });

  function desenhar(agora) {
    if (!rodando) return;
    quadro = requestAnimationFrame(desenhar);
    var t = (agora - t0) / 1000;
    var rol = Math.min(1, (window.scrollY || 0) / Math.max(1, alvo.clientHeight));
    cx += (mx - cx) * 0.05; cy += (my - cy) * 0.05;
    camera.position.x = cx * 0.6; camera.position.y = -cy * 0.4;
    camera.lookAt(0, 0, -2);
    grupo.rotation.z = rol * 0.35;
    pecas.forEach(function (p) {
      var b = p.userData.base, f = p.userData.fase, gi = p.userData.giro;
      p.position.set(
        b[0] + Math.sin(t * 0.45 + f) * 0.18,
        b[1] + Math.cos(t * 0.6 + f) * 0.22 + rol * (2.2 + b[2] * -0.25),
        b[2]
      );
      if (p.userData.moeda) { p.rotation.y = t * 0.9 + f; p.rotation.x = Math.sin(t * 0.5 + f) * 0.35; }
      else { p.rotation.x += 0.004 + gi[0] * 0.05 + rol * 0.01; p.rotation.y += 0.006 + gi[1] * 0.05 + rol * 0.01; }
    });
    renderer.render(cena, camera);
  }
  function ligar() { if (rodando || !visivel || document.hidden) return; rodando = true; quadro = requestAnimationFrame(desenhar); }
  function desligar() { rodando = false; cancelAnimationFrame(quadro); }

  var io = new IntersectionObserver(function (es) { visivel = es[0].isIntersecting; visivel ? ligar() : desligar(); });
  io.observe(alvo);
  document.addEventListener("visibilitychange", function () { document.hidden ? desligar() : ligar(); });
  var ro = new ResizeObserver(posicionar); ro.observe(alvo);
  tela.addEventListener("webglcontextlost", function (e) { e.preventDefault(); desligar(); tela.remove(); });

  function limpar(o) {
    o.traverse(function (n) {
      if (n.geometry) n.geometry.dispose();
      var ms = Array.isArray(n.material) ? n.material : (n.material ? [n.material] : []);
      ms.forEach(function (m) { if (m.map) m.map.dispose(); m.dispose(); });
    });
  }

  posicionar(); ligar();
  requestAnimationFrame(function () { tela.classList.add("pronta"); });
  return { parar: function () { desligar(); io.disconnect(); ro.disconnect(); window.removeEventListener("pointermove", mover); limpar(cena); renderer.dispose(); tela.remove(); } };
}

/*
  Caixa de presente 3D do "Achador de presentes".
  Fica girando devagar; quando o achador mostra resultados, a tampa pula e sai confete.
*/
export function iniciarPresente(alvo, opcoes) {
  opcoes = opcoes || {};
  var leve = !!opcoes.leve;
  var renderer;
  try { renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" }); } catch (e) { return null; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, leve ? 1.5 : 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  var tela = renderer.domElement; tela.setAttribute("aria-hidden", "true");
  alvo.appendChild(tela);

  var cena = new Scene();
  var camera = new PerspectiveCamera(32, 1, 0.1, 40);
  camera.position.set(0, 2.1, 6.4); camera.lookAt(0, 0.35, 0);
  var pmrem = new PMREMGenerator(renderer);
  cena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; pmrem.dispose();
  cena.add(new HemisphereLight(0xfff1dc, 0x8a2a08, 1.2));
  var luz = new DirectionalLight(0xffffff, 2.4); luz.position.set(3, 6, 5); cena.add(luz);

  var caixaMat = new MeshPhysicalMaterial({ color: new Color("#F26A1B"), roughness: .32, clearcoat: 1, clearcoatRoughness: .15, sheen: .5, sheenColor: new Color("#FFE7A8") });
  var tampaMat = new MeshPhysicalMaterial({ color: new Color("#E4380F"), roughness: .3, clearcoat: 1, clearcoatRoughness: .12 });
  var fitaMat = new MeshPhysicalMaterial({ color: new Color("#FFC23D"), roughness: .18, metalness: .55, clearcoat: 1 });

  var presente = new Group(); cena.add(presente);
  var corpo = new Mesh(new BoxGeometry(1.6, 1.15, 1.6), caixaMat); corpo.position.y = .575; presente.add(corpo);
  var f1 = new Mesh(new BoxGeometry(.3, 1.17, 1.62), fitaMat); f1.position.y = .575; presente.add(f1);
  var f2 = new Mesh(new BoxGeometry(1.62, 1.17, .3), fitaMat); f2.position.y = .575; presente.add(f2);

  var tampa = new Group(); tampa.position.y = 1.15 + .15; presente.add(tampa);
  tampa.add(new Mesh(new BoxGeometry(1.76, .3, 1.76), tampaMat));
  var t1 = new Mesh(new BoxGeometry(.32, .32, 1.78), fitaMat); tampa.add(t1);
  var t2 = new Mesh(new BoxGeometry(1.78, .32, .32), fitaMat); tampa.add(t2);
  var laco = new Group(); laco.position.y = .3; tampa.add(laco);
  [-1, 1].forEach(function (lado) {
    var a = new Mesh(new TorusGeometry(.26, .085, 16, 40), fitaMat);
    a.position.set(lado * .26, .12, 0); a.rotation.set(0, lado * .5, lado * .55); laco.add(a);
  });
  laco.add(new Mesh(new SphereGeometry(.13, 24, 16), fitaMat));

  /* confete */
  var N = leve ? 40 : 70;
  var confete = new InstancedMesh(new BoxGeometry(.07, .12, .015), new MeshStandardMaterial({ roughness: .5, metalness: .2 }), N);
  var CORES = ["#FFB21E", "#F26A1B", "#D93A7C", "#17A058", "#FFFFFF", "#FFE7A8"];
  var aux = new Object3D(), cor = new Color(), parts = [];
  for (var i = 0; i < N; i++) {
    confete.setColorAt(i, cor.set(CORES[i % CORES.length]));
    parts.push({ p: new Vector3(0, -50, 0), v: new Vector3(), r: new Vector3(Math.random() * 6, Math.random() * 6, 0), vivo: 0 });
    aux.position.set(0, -50, 0); aux.updateMatrix(); confete.setMatrixAt(i, aux.matrix);
  }
  confete.frustumCulled = false; cena.add(confete);

  var abrindo = 0, alturaTampa = 0, giroTampa = 0;
  function abrir() {
    if (abrindo > 0) return;
    abrindo = 1.6;
    parts.forEach(function (q) {
      var ang = Math.random() * Math.PI * 2, f = 1.4 + Math.random() * 2.2;
      q.p.set((Math.random() - .5) * .6, 1.3, (Math.random() - .5) * .6);
      q.v.set(Math.cos(ang) * f * .55, 3.6 + Math.random() * 3, Math.sin(ang) * f * .55);
      q.vivo = 2.4;
    });
  }

  function tamanho() { var w = alvo.clientWidth || 1, h = alvo.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  var mx = 0, my = 0;
  window.addEventListener("pointermove", function (e) { mx = e.clientX / window.innerWidth - .5; my = e.clientY / window.innerHeight - .5; }, { passive: true });

  var rodando = false, visivel = true, quadro = 0, antes = performance.now(), t = 0;
  function desenhar(agora) {
    if (!rodando) return;
    quadro = requestAnimationFrame(desenhar);
    var dt = Math.min(.05, (agora - antes) / 1000); antes = agora; t += dt;
    presente.rotation.y += dt * .5 + mx * dt * .8;
    presente.rotation.x = my * .2;
    presente.position.y = Math.sin(t * 1.6) * .06;
    if (abrindo > 0) {
      abrindo -= dt;
      var k = 1.6 - abrindo;
      alturaTampa = k < .35 ? (k / .35) * 1.1 : Math.max(0, 1.1 - (k - .35) * 1.0);
      giroTampa = k < 1.2 ? Math.sin(k / 1.2 * Math.PI) * .7 : 0;
    } else { alturaTampa *= .85; giroTampa *= .85; }
    tampa.position.y = 1.3 + alturaTampa; tampa.rotation.z = giroTampa * .5; tampa.rotation.x = -giroTampa * .35;
    var algum = false;
    parts.forEach(function (q, i) {
      if (q.vivo > 0) {
        algum = true; q.vivo -= dt; q.v.y -= 9.8 * dt; q.v.multiplyScalar(.985); q.p.addScaledVector(q.v, dt);
        q.r.x += dt * 9; q.r.y += dt * 7;
        aux.position.copy(q.p); aux.rotation.set(q.r.x, q.r.y, 0); aux.scale.setScalar(q.vivo > .4 ? 1 : q.vivo / .4);
      } else { aux.position.set(0, -50, 0); aux.scale.setScalar(0); }
      aux.updateMatrix(); confete.setMatrixAt(i, aux.matrix);
    });
    confete.instanceMatrix.needsUpdate = true;
    renderer.render(cena, camera);
  }
  function ligar() { if (rodando || !visivel || document.hidden) return; rodando = true; antes = performance.now(); quadro = requestAnimationFrame(desenhar); }
  function desligar() { rodando = false; cancelAnimationFrame(quadro); }
  new IntersectionObserver(function (es) { visivel = es[0].isIntersecting; visivel ? ligar() : desligar(); }).observe(alvo);
  document.addEventListener("visibilitychange", function () { document.hidden ? desligar() : ligar(); });
  new ResizeObserver(tamanho).observe(alvo);
  tela.addEventListener("webglcontextlost", function (e) { e.preventDefault(); desligar(); alvo.classList.add("sem3d"); });
  tamanho(); ligar();
  return { abrir: abrir };
}

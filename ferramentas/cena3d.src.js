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
  CanvasTexture, SRGBColorSpace, ACESFilmicToneMapping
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

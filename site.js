(function(){
  "use strict";
  var $ = function(id){ return document.getElementById(id); };
  var real = function(v){ return v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"}); };
  var zap = function(texto){ return "https://wa.me/" + LOJA.whatsapp + "?text=" + encodeURIComponent(texto); };
  var esc = function(s){ return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];}); };
  var semAcento = function(s){ return String(s).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase(); };
  var conforto = window.IDEAL_CONFORTO || {};
  var calmo = (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) || conforto.movimento==="reduzido";
  var economia = conforto.economia===true;
  /* rola até um ponto da página; usa a rolagem suave (js/efeitos.js) quando ela estiver ligada */
  var rolar = function(alvo){
    if(window.idealLenis){ window.idealLenis.scrollTo(alvo===0?0:alvo,{offset:alvo===0?0:-76}); return; }
    if(alvo===0) window.scrollTo({top:0,behavior:calmo?"auto":"smooth"}); else alvo.scrollIntoView({behavior:calmo?"auto":"smooth"});
  };
  /* índice de tudo que pode ir para a sacola: produtos simples e peças de conjuntos */
  var ITENS = Object.create(null);
  PRODUTOS.forEach(function(p){
    ITENS[p.id]=p;
    (p.pecas||[]).forEach(function(x){ ITENS[x.id]={id:x.id,nome:x.nome,desc:x.desc,categoria:p.categoria,sub:p.sub,parcelas:x.parcelas,parcela:x.parcela,preco:x.preco,tamanhos:x.tamanhos,foto:p.foto,nota:p.nota,pai:p.id}; });
  });
  var produto = function(id){ return ITENS[id]; };
  var menorPeca = function(p){ return Math.min.apply(null,p.pecas.map(function(x){return x.preco;})); };
  var parcelado = function(p){ return p.pecas ? "ou peças a partir de "+real(menorPeca(p)) : (p.parcelas>1 ? "ou "+p.parcelas+"x de "+real(p.parcela) : "à vista"); };
  var temTam = function(p){ return !(p.tamanhos.length===1 && p.tamanhos[0]==="Único"); };

  /* medição de visitas e vendas: só liga se LOJA.ga4 ou LOJA.pixel estiverem preenchidos em loja.js */
  function carregar(src){ var sc=document.createElement("script"); sc.async=true; sc.src=src; document.head.appendChild(sc); }
  /* LGPD: medição só liga depois que a pessoa permitir no aviso ou no painel Conforto */
  var permitiu = conforto.medicao===true;
  if(LOJA.ga4 && permitiu){ window.dataLayer=window.dataLayer||[]; window.gtag=function(){ window.dataLayer.push(arguments); }; window.gtag("js",new Date()); window.gtag("config",LOJA.ga4); carregar("https://www.googletagmanager.com/gtag/js?id="+encodeURIComponent(LOJA.ga4)); }
  if(LOJA.pixel && permitiu){ var f=window.fbq=function(){ f.callMethod ? f.callMethod.apply(f,arguments) : f.queue.push(arguments); }; f.push=f; f.loaded=true; f.version="2.0"; f.queue=[]; carregar("https://connect.facebook.net/en_US/fbevents.js"); f("init",LOJA.pixel); f("track","PageView"); }
  function evento(nome,p,qtd){
    try{
      var item={item_id:p.id,item_name:p.nome,item_category:p.categoria,price:p.preco,quantity:qtd||1};
      if(window.gtag) window.gtag("event",nome,{currency:"BRL",value:p.preco*(qtd||1),items:[item]});
      if(window.fbq){ var n={view_item:"ViewContent",add_to_cart:"AddToCart"}[nome]; if(n) window.fbq("track",n,{content_ids:[p.id],content_type:"product",value:p.preco,currency:"BRL"}); }
    }catch(e){}
  }

  /* links fixos */
  document.querySelectorAll("[data-zap]").forEach(function(a){ a.href = zap(a.getAttribute("data-zap")); });
  $("link-mapa").href = LOJA.mapa; $("link-mapa2").href = LOJA.mapa; $("link-mapa3").href = LOJA.mapa;

  /* aberta ou fechada agora (horário da Bahia) */
  (function(){
    try{
      var partes = new Intl.DateTimeFormat("en-US",{timeZone:"America/Bahia",weekday:"short",hour:"2-digit",minute:"2-digit",hour12:false}).formatToParts(new Date());
      var pega = function(t){ return partes.find(function(x){return x.type===t;}).value; };
      var dias = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"], nomes = ["domingo","segunda","terça","quarta","quinta","sexta","sábado"];
      var hoje = dias.indexOf(pega("weekday")), agora = (parseInt(pega("hour"),10)%24)*60 + parseInt(pega("minute"),10);
      var hora = function(m){ return Math.floor(m/60) + "h" + (m%60 ? String(m%60).padStart(2,"0") : ""); };
      var h = LOJA.horarios[dias[hoje]], el = $("estado");
      if(h && agora >= h[0] && agora < h[1]){ el.textContent = "Aberta agora · fecha às " + hora(h[1]); return; }
      el.classList.add("fechada");
      if(h && agora < h[0]){ el.textContent = "Fechada agora · abre hoje às " + hora(h[0]); return; }
      for(var i=1;i<=7;i++){ var d=(hoje+i)%7, hh=LOJA.horarios[dias[d]]; if(hh){ el.textContent = "Fechada agora · abre " + (i===1?"amanhã":nomes[d]) + " às " + hora(hh[0]); return; } }
    }catch(e){}
  })();

  /* inclinação 3D que segue o dedo ou o mouse */
  function inclinar(area, corpo){
    if(calmo) return;
    area.addEventListener("pointermove",function(e){
      var r=corpo.getBoundingClientRect(), x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
      x=Math.max(0,Math.min(1,x)); y=Math.max(0,Math.min(1,y));
      corpo.style.transform="rotateY("+((x-.5)*18).toFixed(1)+"deg) rotateX("+((.5-y)*14).toFixed(1)+"deg) translateZ(18px)";
      corpo.parentNode.style.setProperty("--gx",(x*100).toFixed(0)+"%"); corpo.parentNode.style.setProperty("--gy",(y*100).toFixed(0)+"%");
      corpo.style.setProperty("--gx",(x*100).toFixed(0)+"%"); corpo.style.setProperty("--gy",(y*100).toFixed(0)+"%");
    });
    area.addEventListener("pointerleave",function(){ corpo.style.transform=""; });
  }

  /* palco: carrossel 3D dos destaques */
  (function(){
    var lista=(LOJA.destaques||[]).map(produto).filter(Boolean);
    if(!lista.length) lista=PRODUTOS.slice(0,8);
    var palco=$("palco"), ativo=0, n=lista.length, timer=null;
    palco.innerHTML=lista.map(function(p,i){
      return '<button type="button" class="carta" data-i="'+i+'" aria-label="'+esc(p.nome+", "+(p.parcelas>1?p.parcelas+"x de "+real(p.parcela):real(p.preco)))+'">'+
        '<div class="corpo"><img src="'+esc(p.foto)+'" alt="" '+(i>1?'loading="lazy"':'')+'><div class="leg"><strong>'+esc(p.nome)+'</strong><span>'+esc(p.desc)+'</span></div><div class="brilho"></div></div>'+
        '<div class="selo-preco num">'+(p.parcelas>1 ? p.parcelas+'x de '+real(p.parcela)+'<small>total '+real(p.preco)+'</small>' : real(p.preco)+'<small>à vista</small>')+'</div></button>';
    }).join("");
    $("pontos").innerHTML=lista.map(function(){return "<i></i>";}).join("");
    var cartas=[].slice.call(palco.children), pontos=[].slice.call($("pontos").children);
    function arrumar(){
      var passo=Math.min(190, palco.clientWidth*0.36);
      cartas.forEach(function(c,i){
        var o=i-ativo; if(o>n/2) o-=n; if(o<-n/2) o+=n;
        var a=Math.abs(o);
        c.style.transform="translateX("+(o*passo)+"px) translateZ("+(-a*170)+"px) rotateY("+(o*-28)+"deg)";
        c.style.opacity=a>2?0:1; c.style.zIndex=String(20-a); c.style.pointerEvents=a>2?"none":"auto";
        c.classList.toggle("ativa",o===0); c.tabIndex=o===0?0:-1;
        if(o!==0) c.firstChild.style.transform="";
      });
      pontos.forEach(function(p,i){ p.className=i===ativo?"on":""; });
    }
    function ir(d){ ativo=(ativo+d+n)%n; arrumar(); }
    function tocar(){ parar(); if(!calmo && !economia) timer=setInterval(function(){ ir(1); },4500); }
    function parar(){ if(timer){ clearInterval(timer); timer=null; } }
    cartas.forEach(function(c){ inclinar(c,c.firstChild); });
    palco.addEventListener("click",function(e){
      var c=e.target.closest(".carta"); if(!c) return;
      var i=+c.getAttribute("data-i");
      if(i===ativo) abrirDetalhe(lista[i].id); else { ativo=i; arrumar(); }
    });
    $("palco-ant").addEventListener("click",function(){ ir(-1); tocar(); });
    $("palco-prox").addEventListener("click",function(){ ir(1); tocar(); });
    palco.addEventListener("keydown",function(e){ if(e.key==="ArrowLeft"){ ir(-1); } else if(e.key==="ArrowRight"){ ir(1); } });
    var x0=null;
    palco.addEventListener("pointerdown",function(e){ x0=e.clientX; });
    palco.addEventListener("pointerup",function(e){ if(x0===null) return; var dx=e.clientX-x0; x0=null; if(Math.abs(dx)>40){ ir(dx<0?1:-1); tocar(); } });
    palco.addEventListener("pointerenter",parar); palco.addEventListener("pointerleave",tocar);
    palco.addEventListener("focusin",parar); palco.addEventListener("focusout",tocar);
    window.addEventListener("resize",arrumar);
    arrumar(); tocar();
  })();

  /* sacola */
  var CHAVE = "ideal_sacola", sacola = [];
  try{ sacola = JSON.parse(localStorage.getItem(CHAVE)) || []; }catch(e){ sacola = []; }
  sacola = (Array.isArray(sacola)?sacola:[]).filter(function(i){ var p=i&&typeof i.id==="string"?produto(i.id):null; return p && !p.pecas && p.tamanhos.indexOf(i.tam)>=0; })
    .slice(0,30).map(function(i){ var n=Math.floor(Number(i.qtd)); return {id:i.id,tam:i.tam,qtd:n>=1?Math.min(20,n):1}; });
  var salvar = function(){ try{ localStorage.setItem(CHAVE, JSON.stringify(sacola)); }catch(e){} };
  var totalSacola = function(){ return sacola.reduce(function(s,i){ return s + produto(i.id).preco*i.qtd; },0); };
  /* a foto "voa" até a sacola e aparece um aviso; a pessoa continua olhando a loja */
  function alvoSacola(){ var b=$("barra-sacola"); return (b && b.offsetParent) ? b : $("abrir-sacola"); }
  function voar(img){
    var alvo=alvoSacola();
    if(alvo){ alvo.classList.remove("pulou"); void alvo.offsetWidth; alvo.classList.add("pulou"); }
    if(!img || calmo || !window.gsap || !alvo) return;
    var r=img.getBoundingClientRect(), a=alvo.getBoundingClientRect(); if(!r.width) return;
    var c=img.cloneNode(); c.removeAttribute("id"); c.className="voando"; c.alt="";
    c.style.cssText="left:"+r.left+"px;top:"+r.top+"px;width:"+r.width+"px;height:"+r.height+"px";
    document.body.appendChild(c);
    var dx=a.left+a.width/2-(r.left+r.width/2), dy=a.top+a.height/2-(r.top+r.height/2);
    window.gsap.timeline({onComplete:function(){ c.remove(); }})
      .to(c,{x:dx,duration:.75,ease:"power1.inOut"},0)
      .to(c,{y:dy,duration:.75,ease:"back.in(1.4)"},0)
      .to(c,{scale:.12,rotation:14,borderRadius:"50%",opacity:.6,duration:.75,ease:"power2.in"},0);
  }
  var timerAviso=null;
  function avisar_sacola(texto){
    var t=$("aviso-sacola"); if(!t) return;
    $("aviso-sacola-txt").textContent=texto;
    t.hidden=false; t.classList.remove("saindo");
    clearTimeout(timerAviso); timerAviso=setTimeout(function(){ t.classList.add("saindo"); setTimeout(function(){ t.hidden=true; },300); },4000);
  }
  function adicionar(id,tam,semAbrir,img){
    /* Só entra na sacola um tamanho que existe no catálogo (o valor guardado é o do catálogo). */
    var pr=produto(id), pos=pr&&!pr.pecas ? pr.tamanhos.indexOf(String(tam)) : -1;
    if(pos<0) return;
    tam=pr.tamanhos[pos];
    var ja=sacola.find(function(i){return i.id===id && i.tam===tam;});
    if(ja) ja.qtd=Math.min(20,ja.qtd+1); else sacola.push({id:id,tam:tam,qtd:1});
    salvar(); evento("add_to_cart",produto(id));
    if(!semAbrir){ desenharSacola(); voar(img); var pz=produto(id); avisar_sacola(pz.nome+(tam!=="Único"?" (tam. "+tam+")":"")+" está na sacola."); }
  }

  /* vitrine */
  var ORDEM=["Infantil","Feminino","Masculino","Calçados","Tênis","Bolsas e Carteiras","Perfumes","Relógios"];
  var categorias = PRODUTOS.map(function(p){return p.categoria;}).filter(function(c,i,a){return a.indexOf(c)===i;})
    .sort(function(a,b){ return (ORDEM.indexOf(a)+1||99)-(ORDEM.indexOf(b)+1||99); });
  var filtro = "Todos", sub = "Todos", termo = "";
  function cartao(p){
    if(p.pecas) return '<article class="produto">'+
      '<button type="button" class="foto" data-ver="'+p.id+'" aria-label="Ver '+esc(p.nome)+' de perto"><img src="'+esc(p.foto)+'" alt="'+esc(p.nome+", "+p.desc)+'" loading="lazy"></button>'+
      '<div class="info"><div><h3>'+esc(p.nome)+'</h3><span class="pub">'+esc(p.desc)+'</span></div>'+
      '<div class="preco num">'+real(p.preco)+'<small>conjunto · '+esc(parcelado(p))+'</small></div>'+
      '<div class="linha-compra"><button type="button" data-ver="'+p.id+'">Escolher conjunto ou peça</button></div></div></article>';
    var sel = temTam(p) ? '<select id="tam-'+p.id+'" aria-label="Tamanho de '+esc(p.nome)+'">'+p.tamanhos.map(function(t){return '<option value="'+esc(t)+'">'+esc(t)+'</option>';}).join("")+'</select>' : '';
    return '<article class="produto">'+
      '<button type="button" class="foto" data-ver="'+p.id+'" aria-label="Ver '+esc(p.nome)+' de perto"><img src="'+esc(p.foto)+'" alt="'+esc(p.nome+", "+p.desc)+'" loading="lazy"></button>'+
      '<div class="info"><div><h3>'+esc(p.nome)+'</h3><span class="pub">'+esc(p.desc)+'</span></div>'+
      '<div class="preco num">'+real(p.preco)+'<small>'+esc(parcelado(p))+'</small></div>'+
      '<div class="linha-compra">'+sel+'<button type="button" data-add="'+p.id+'">Adicionar</button></div></div></article>';
  }
  function desenharFiltros(){
    $("filtros").innerHTML = ["Todos"].concat(categorias).map(function(c){
      return '<button type="button" aria-pressed="'+(c===filtro)+'" data-cat="'+esc(c)+'">'+esc(c)+'</button>';
    }).join("");
    var subs = filtro==="Todos" ? [] : PRODUTOS.filter(function(p){return p.categoria===filtro;}).map(function(p){return p.sub;}).filter(function(c,i,a){return a.indexOf(c)===i;});
    $("subfiltros").hidden = subs.length<2;
    $("subfiltros").innerHTML = subs.length<2 ? "" : ["Todos"].concat(subs).map(function(c){
      return '<button type="button" aria-pressed="'+(c===sub)+'" data-sub="'+esc(c)+'">'+esc(c)+'</button>';
    }).join("");
  }
  var avisarVitrine=function(){ try{ document.dispatchEvent(new CustomEvent("ideal:vitrine")); }catch(e){} };
  function desenharVitrine(){ montarVitrine(); avisarVitrine(); }
  function montarVitrine(){
    var v=$("vitrine"), t=semAcento(termo.trim());
    if(t){
      var r=buscar(t);
      v.innerHTML = r.lista.length
        ? (r.aprox?'<p class="aplicado">Não achei “'+esc(termo.trim())+'”. Mostrando o mais parecido.</p>':'<p class="aplicado">'+r.lista.length+(r.lista.length===1?' resultado':' resultados')+' para “<b>'+esc(termo.trim())+'</b>” <button type="button" data-limpar>✕ Limpar</button></p>')+'<div class="grade">'+ordenar(r.lista).map(cartao).join("")+'</div>'
        : '<p class="vazio">Não achei nada com esse nome. Tente outra palavra ou pergunte no WhatsApp.</p>';
      return;
    }
    if(filtro==="Todos"){
      /* no celular mostra 3 prateleiras e um botão para o resto, para a página não ficar comprida */
      var celular=window.matchMedia && window.matchMedia("(max-width: 720px)").matches;
      var mostrar=celular && !todasPrateleiras ? categorias.slice(0,3) : categorias;
      v.innerHTML = mostrar.map(function(c,k){
        var itens=PRODUTOS.filter(function(p){return p.categoria===c;});
        return '<section class="prateleira" aria-label="'+esc(c)+'"><header><h3>'+esc(c)+'</h3><span>'+itens.length+(itens.length===1?" produto":" produtos")+'</span>'+
          '<button type="button" class="ver" data-cat="'+esc(c)+'">Ver todos</button>'+
          '<div class="setas"><button type="button" data-rolar="-1" data-k="'+k+'" aria-label="Voltar em '+esc(c)+'">‹</button><button type="button" data-rolar="1" data-k="'+k+'" aria-label="Avançar em '+esc(c)+'">›</button></div></header>'+
          '<div class="trilho" id="trilho-'+k+'">'+ordenar(itens).slice(0,celular?10:14).map(cartao).join("")+
          (celular&&itens.length>10?'<button type="button" class="ver-mais-card" data-cat="'+esc(c)+'">Ver todos os '+itens.length+' →</button>':'')+'</div></section>';
      }).join("") + (mostrar.length<categorias.length ? '<button type="button" class="btn btn-escuro mais-prateleiras" id="mais-prateleiras">Ver mais '+(categorias.length-mostrar.length)+' categorias: '+esc(categorias.slice(mostrar.length).join(", "))+'</button>' : "");
      return;
    }
    var lista=PRODUTOS.filter(function(p){ return p.categoria===filtro && (sub==="Todos" || p.sub===sub); });
    v.innerHTML='<p class="aplicado">Mostrando <b>'+esc(filtro)+(sub!=="Todos"?" › "+esc(sub):"")+'</b> · '+lista.length+(lista.length===1?' produto':' produtos')+' <button type="button" data-limpar>✕ Ver tudo</button></p><div class="grade">'+ordenar(lista).map(cartao).join("")+'</div>';
  }
  var ordem="", todasPrateleiras=false;
  /* busca: todas as palavras, em qualquer ordem; se não achar, aceita um erro de digitação por palavra */
  function textoBusca(p){ return semAcento(p.nome+" "+p.desc+" "+p.categoria+" "+p.sub+" "+(p.pecas||[]).map(function(x){return x.nome+" "+x.desc;}).join(" ")); }
  function distancia(a,b){
    if(Math.abs(a.length-b.length)>2) return 9;
    var d=[],i,j; for(i=0;i<=a.length;i++){ d[i]=[i]; } for(j=0;j<=b.length;j++) d[0][j]=j;
    for(i=1;i<=a.length;i++) for(j=1;j<=b.length;j++) d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
    return d[a.length][b.length];
  }
  function buscar(t){
    var termos=t.split(/[^a-z0-9]+/).filter(function(w){ return w.length>1; });
    if(!termos.length) termos=[t];
    var exata=PRODUTOS.filter(function(p){ var x=textoBusca(p); return termos.every(function(w){ return x.indexOf(w)>=0; }); });
    if(exata.length) return {lista:exata,aprox:false};
    var aprox=PRODUTOS.filter(function(p){
      var pal=textoBusca(p).split(/[^a-z0-9]+/);
      return termos.every(function(w){ var lim=w.length>=7?2:(w.length>=4?1:0); return pal.some(function(q){ return q.indexOf(w)===0 || (lim && distancia(w,q.slice(0,Math.max(w.length,q.length)))<=lim); }); });
    });
    return {lista:aprox,aprox:true};
  }
  function ordenar(l){
    l=l.slice();
    if(ordem==="menor") l.sort(function(a,b){return a.preco-b.preco;});
    else if(ordem==="maior") l.sort(function(a,b){return b.preco-a.preco;});
    else if(ordem==="az") l.sort(function(a,b){return a.nome.localeCompare(b.nome,"pt-BR");});
    return l;
  }
  $("ordem").addEventListener("change",function(){ ordem=this.value; if(ordem && filtro==="Todos" && !termo.trim()){ /* nas prateleiras a ordem vale dentro de cada categoria */ } desenharVitrine(); });
  function escolher(c){ filtro=c; sub="Todos"; termo=""; $("busca").value=""; desenharFiltros(); desenharVitrine(); }
  $("filtros").addEventListener("click",function(e){ var b=e.target.closest("[data-cat]"); if(b) escolher(b.getAttribute("data-cat")); });
  $("subfiltros").addEventListener("click",function(e){ var b=e.target.closest("[data-sub]"); if(!b) return; sub=b.getAttribute("data-sub"); desenharFiltros(); desenharVitrine(); });
  $("busca").addEventListener("input",function(){ termo=this.value; desenharVitrine(); });
  $("busca").addEventListener("keydown",function(e){ if(e.key==="Enter"){ e.preventDefault(); this.blur(); rolar($("vitrine")); } });
  $("buscar-btn").addEventListener("click",function(){ var c=$("busca"); if(!c.value.trim()){ c.focus(); return; } termo=c.value; desenharVitrine(); c.blur(); rolar($("vitrine")); });
  (function(){
    var barra=$("barra-app"); if(!barra) return;
    $("barra-sacola").addEventListener("click",function(){ desenharSacola(); $("sacola").showModal(); });
    $("barra-busca").addEventListener("click",function(){ rolar($("produtos")); setTimeout(function(){ try{ $("busca").focus({preventScroll:true}); }catch(e){ $("busca").focus(); } }, calmo?50:900); });
    $("aviso-sacola-ver").addEventListener("click",function(){ $("aviso-sacola").hidden=true; desenharSacola(); $("sacola").showModal(); });
    /* destaca na barra a parte da página onde a pessoa está */
    var abas={inicio:barra.querySelector('[data-aba="inicio"]'),presentes:barra.querySelector('[data-aba="presentes"]'),produtos:barra.querySelector('[data-aba="produtos"]')};
    var marcar=function(k){ Object.keys(abas).forEach(function(x){ if(abas[x]) abas[x].toggleAttribute("aria-current",x===k); }); };
    if("IntersectionObserver" in window){
      var io2=new IntersectionObserver(function(es){ es.forEach(function(en){ if(en.isIntersecting) marcar(en.target.getAttribute("data-zona")); }); },{rootMargin:"-45% 0px -50% 0px"});
      [["inicio",".abertura"],["presentes","#presentes"],["produtos","#produtos"],["inicio","#categorias"],["",".faixa"]].forEach(function(z){ var el=document.querySelector(z[1]); if(el){ el.setAttribute("data-zona",z[0]); io2.observe(el); } });
    }
    marcar("inicio");
  })();
  function cliqueVitrine(e){
    var b;
    if(e.target.closest("#mais-prateleiras")){ todasPrateleiras=true; desenharVitrine(); return; }
    if(e.target.closest("[data-limpar]")){ escolher("Todos"); return; }
    if((b=e.target.closest("[data-add]"))){ var id=b.getAttribute("data-add"), lc=b.closest(".linha-compra"), s=lc?lc.querySelector("select"):null, card=b.closest(".produto"); adicionar(id, s?s.value:"Único", false, card?card.querySelector(".foto img"):null); }
    else if((b=e.target.closest("[data-ver]"))){ abrirDetalhe(b.getAttribute("data-ver")); }
    else if((b=e.target.closest("[data-cat]"))){ escolher(b.getAttribute("data-cat")); rolar($("produtos")); }
    else if((b=e.target.closest("[data-rolar]"))){ var tr=$("trilho-"+b.getAttribute("data-k")); tr.scrollBy({left:(+b.getAttribute("data-rolar"))*tr.clientWidth*0.8,behavior:calmo?"auto":"smooth"}); }
  }
  $("vitrine").addEventListener("click",cliqueVitrine);

  /* detalhe */
  var detId=null;
  function abrirDetalhe(id){
    var p=produto(id); if(!p) return; if(p.pai) p=produto(p.pai); detId=p.id;
    $("det-img").src=p.foto; $("det-img").alt=p.nome+", "+p.desc;
    $("det-cat").textContent=p.categoria+" · "+p.sub; $("det-nome").textContent=p.nome; $("det-desc").textContent=p.desc;
    $("det-preco").innerHTML=real(p.preco)+"<small>"+esc(parcelado(p))+"</small>";
    $("det-pecas-box").hidden=!p.pecas;
    if(p.pecas){
      $("det-pecas").innerHTML='<label><input type="radio" name="det-op" value="todas" checked>Conjunto completo</label>'+p.pecas.map(function(x){ return '<label><input type="radio" name="det-op" value="'+esc(x.id)+'">Só '+esc(x.curto||x.nome)+'</label>'; }).join("");
      $("det-pecas-tams").innerHTML=p.pecas.map(function(x){ return '<label class="campo" data-peca="'+esc(x.id)+'">Tamanho d'+esc(x.curto||(" "+x.nome))+'<select id="det-tam-'+esc(x.id)+'">'+x.tamanhos.map(function(t){return '<option value="'+esc(t)+'">'+esc(t)+'</option>';}).join("")+'</select></label>'; }).join("");
      atualizarPecas();
    }
    $("det-tams-box").hidden=!!p.pecas || !temTam(p);
    $("det-tams").innerHTML=p.tamanhos.map(function(t,i){ return '<label><input type="radio" name="det-tam" value="'+esc(t)+'"'+(i===0?" checked":"")+'>'+esc(t)+'</label>'; }).join("");
    $("det-nota").textContent=(p.nota?p.nota+". ":"")+((p.pecas||temTam(p))?"Confirmamos a numeração disponível no WhatsApp.":"");
    $("det-zap").href=zap("Olá, Lojas Ideal! Vi no site: "+p.nome+" ("+p.desc+"), "+real(p.preco)+". Ainda tem?");
    var link=location.href.split("#")[0]+"#p-"+p.id;
    $("det-enviar").href="https://wa.me/?text="+encodeURIComponent("Olha o que eu vi na Lojas Ideal: "+p.nome+" ("+p.desc+"), "+(p.parcelas>1?p.parcelas+"x de "+real(p.parcela):real(p.preco))+"\n"+link);
    $("det-copiar").textContent="Copiar link"; $("det-copiar").onclick=function(){ var b=this; try{ navigator.clipboard.writeText(link).then(function(){ b.textContent="Link copiado"; },function(){ b.textContent="Não deu para copiar"; }); }catch(e){ b.textContent="Não deu para copiar"; } };
    if(!p.pecas) $("det-add").textContent="Adicionar à sacola";
    $("detalhe").showModal(); evento("view_item",p);
  }
  function pecasEscolhidas(){
    var p=produto(detId), m=document.querySelector('input[name="det-op"]:checked'), v=m?m.value:"todas";
    return p.pecas.filter(function(x){ return v==="todas" || x.id===v; });
  }
  function atualizarPecas(){
    var p=produto(detId); if(!p || !p.pecas) return;
    var esc_=pecasEscolhidas(), total=esc_.reduce(function(s,x){return s+x.preco;},0);
    var linha = esc_.length===1 ? (esc_[0].parcelas>1 ? "ou "+esc_[0].parcelas+"x de "+real(esc_[0].parcela) : "à vista")
      : esc_.map(function(x){ return x.nome+" "+real(x.preco); }).join(" + ");
    $("det-preco").innerHTML=real(total)+"<small>"+esc(linha)+"</small>";
    [].forEach.call($("det-pecas-tams").children,function(el){ el.hidden=!esc_.some(function(x){return x.id===el.getAttribute("data-peca");}); });
    $("det-add").textContent = esc_.length>1 ? "Adicionar o conjunto à sacola" : "Adicionar "+(esc_[0].curto||esc_[0].nome)+" à sacola";
  }
  $("det-pecas").addEventListener("change",atualizarPecas);
  function abrirPeloLink(){ var h=decodeURIComponent(location.hash||""); if(h.indexOf("#p-")===0 && produto(h.slice(3))) abrirDetalhe(h.slice(3)); }
  window.addEventListener("hashchange",abrirPeloLink);
  inclinar($("det-foto"), $("det-foto").firstChild);
  $("det-fechar").addEventListener("click",function(){ $("detalhe").close(); });
  $("detalhe").addEventListener("click",function(e){ if(e.target===$("detalhe")) $("detalhe").close(); });
  $("det-add").addEventListener("click",function(){
    var p=produto(detId);
    if(p.pecas){
      var escolhidas=pecasEscolhidas(), img=$("det-img");
      escolhidas.forEach(function(x){ adicionar(x.id, $("det-tam-"+x.id).value, true); });
      desenharSacola(); voar(img); $("detalhe").close();
      avisar_sacola((escolhidas.length>1?"Conjunto "+p.nome:escolhidas[0].nome)+" está na sacola."); return;
    }
    var m=document.querySelector('input[name="det-tam"]:checked'), im=$("det-img");
    adicionar(detId, m?m.value:"Único", false, im); $("detalhe").close();
  });

  /* gaveta */
  function rotulo(i){ var p=produto(i.id); return p.nome+" ("+p.desc+(i.tam!=="Único"?", tam. "+i.tam:"")+")"; }
  function textoPedido(){
    var linhas = sacola.map(function(i){ var p=produto(i.id); return "• "+i.qtd+"x "+rotulo(i)+" — "+real(p.preco*i.qtd); });
    var entrega = $("rec-entrega").checked;
    var t = "Olá, Lojas Ideal! Quero fechar este pedido do site:\n"+linhas.join("\n")+"\nTotal dos produtos: "+real(totalSacola())+"\n";
    t += entrega ? "Recebimento: entrega em "+($("endereco").value.trim()||"(vou informar o endereço)")+". Quero combinar o frete.\n" : "Recebimento: retirada na loja.\n";
    if($("nome").value.trim()) t += "Nome: "+$("nome").value.trim();
    return t;
  }
  function atualizarLinks(){ $("pedir-zap").href = zap(textoPedido()); $("campo-endereco").hidden = !$("rec-entrega").checked; }
  function desenharSacola(){
    var n = sacola.reduce(function(s,i){return s+i.qtd;},0);
    $("contador").textContent = n; if($("contador-bar")){ $("contador-bar").textContent = n; $("contador-bar").hidden = !n; }
    var vazia = !sacola.length;
    $("dados").hidden = vazia; $("rodape").hidden = vazia;
    /* Montado com createElement/textContent: nada digitado ou guardado no navegador vira HTML. */
    var caixa=$("itens"); caixa.textContent="";
    var no=function(tag,classe,texto){ var e=document.createElement(tag); if(classe) e.className=classe; if(texto!==undefined) e.textContent=texto; return e; };
    if(vazia){ caixa.appendChild(no("p","vazia","Sua sacola está vazia. Escolha uma peça na vitrine.")); }
    sacola.forEach(function(i,k){
      var p=produto(i.id), item=no("div","item"), esq=no("div");
      esq.appendChild(no("strong","",p.nome));
      esq.appendChild(no("div","det",p.desc+(i.tam!=="Único"?" · tam. "+i.tam:"")));
      var qtds=no("div","qtds"), menos=no("button","","−"), mais=no("button","","+");
      menos.type="button"; menos.setAttribute("data-menos",String(k)); menos.setAttribute("aria-label","Diminuir quantidade");
      mais.type="button"; mais.setAttribute("data-mais",String(k)); mais.setAttribute("aria-label","Aumentar quantidade");
      qtds.appendChild(menos); qtds.appendChild(no("span","num",String(i.qtd))); qtds.appendChild(mais);
      item.appendChild(esq); item.appendChild(no("strong","num",real(p.preco*i.qtd))); item.appendChild(qtds);
      caixa.appendChild(item);
    });
    $("total").textContent = real(totalSacola());
    atualizarLinks();
  }
  $("itens").addEventListener("click",function(e){
    var m=e.target.closest("[data-mais]"), d=e.target.closest("[data-menos]");
    if(m){ var i=sacola[+m.getAttribute("data-mais")]; i.qtd=Math.min(20,i.qtd+1); }
    else if(d){ var k=+d.getAttribute("data-menos"); sacola[k].qtd--; if(sacola[k].qtd<1) sacola.splice(k,1); }
    else return;
    salvar(); desenharSacola();
  });
  $("abrir-sacola").addEventListener("click",function(){ desenharSacola(); $("sacola").showModal(); });
  $("fechar-sacola").addEventListener("click",function(){ $("sacola").close(); });
  $("sacola").addEventListener("click",function(e){ if(e.target===$("sacola")) $("sacola").close(); });
  $("form-pedido").addEventListener("input",atualizarLinks);
  $("form-pedido").addEventListener("change",atualizarLinks);

  /* CEP: preenche rua, bairro e cidade */
  $("cep").addEventListener("input",function(){
    var d=this.value.replace(/\D/g,"").slice(0,8); this.value=d.length>5?d.slice(0,5)+"-"+d.slice(5):d;
    if(d.length!==8) return;
    var msg=$("cep-msg"); msg.textContent="Buscando o CEP…";
    fetch("https://viacep.com.br/ws/"+d+"/json/").then(function(r){ return r.json(); }).then(function(e){
      if(!e || e.erro) throw new Error();
      $("endereco").value=(e.logradouro?e.logradouro+", nº ":"")+"\n"+[e.bairro,e.localidade+" – "+e.uf,"CEP "+$("cep").value].filter(Boolean).join(", ");
      msg.textContent="Achei. Complete com o número e, se tiver, o complemento."; atualizarLinks(); $("endereco").focus();
    }).catch(function(){ msg.textContent="Não consegui buscar esse CEP. Escreva o endereço completo abaixo."; });
  });

  /* pagamento */
  function avisar(t){ $("msg").textContent=t; $("msg").hidden=!t; }
  $("form-pedido").addEventListener("submit",function(e){
    e.preventDefault(); avisar("");
    var nome=$("nome").value.trim(), tel=$("telefone").value.replace(/\D/g,""), entrega=$("rec-entrega").checked, end=$("endereco").value.trim();
    if(nome.length<3){ avisar("Escreva seu nome para a gente separar o pedido."); $("nome").focus(); return; }
    if(tel.length<10){ avisar("Informe seu WhatsApp com DDD."); $("telefone").focus(); return; }
    if(entrega && end.length<8){ avisar("Informe o endereço de entrega."); $("endereco").focus(); return; }
    var pedido={ itens:sacola, cliente:{nome:nome,whatsapp:tel}, recebimento:entrega?"entrega":"retirada", endereco:end, resumo:textoPedido(), total:totalSacola() };
    try{ localStorage.setItem("ideal_pedido", JSON.stringify(pedido)); }catch(err){}
    try{ if(window.gtag) window.gtag("event","begin_checkout",{currency:"BRL",value:totalSacola()}); if(window.fbq) window.fbq("track","InitiateCheckout",{value:totalSacola(),currency:"BRL"}); }catch(err){}
    var botao=$("pagar"); botao.disabled=true; botao.textContent="Abrindo pagamento…";
    fetch("/api/criar-pagamento",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({itens:pedido.itens,cliente:pedido.cliente,recebimento:pedido.recebimento,endereco:pedido.endereco})})
      .then(function(r){ return r.json().then(function(d){ if(!r.ok||!d.url) throw new Error(d.erro||""); return d; }); })
      .then(function(d){ var u; try{ u=new URL(d.url); }catch(e2){ u=null; } if(!u || u.protocol!=="https:" || !/(^|\.)mercadopago\.com(\.br)?$/.test(u.hostname)) throw new Error(""); window.location.href=d.url; })
      .catch(function(err){
        botao.disabled=false; botao.textContent="Pagar com Pix, cartão ou boleto";
        avisar((err && err.message && !/fetch|JSON|token/i.test(err.message) ? err.message+" " : "O pagamento online ainda não está ativo neste endereço. ")+"Use o botão verde para fechar o pedido pelo WhatsApp.");
      });
  });

  /* categorias com foto, rodapé e topo */
  /* coleções: um painel por categoria, com três fotos e o menor preço */
  $("cats").innerHTML = categorias.map(function(c,k){
    var itens=PRODUTOS.filter(function(p){return p.categoria===c;});
    var dest=(LOJA.destaques||[]).map(produto).filter(function(p){return p && (p.categoria===c || (p.pai && produto(p.pai).categoria===c));});
    var fotos=dest.concat(itens).map(function(p){return p.foto;}).filter(function(f,i,a){return a.indexOf(f)===i;}).slice(0,3);
    var menor=Math.min.apply(null,itens.map(function(p){return p.pecas?menorPeca(p):p.preco;}));
    return '<button type="button" class="painel" data-ir="'+esc(c)+'" aria-label="'+esc(c+", "+itens.length+" produtos")+'">'+
      '<span class="painel-num num" aria-hidden="true">'+String(k+1).padStart(2,"0")+'</span>'+
      '<span class="painel-fotos" aria-hidden="true">'+fotos.map(function(f,i){return '<img src="'+esc(f)+'" alt="" loading="lazy" class="pf'+i+'">';}).join("")+'</span>'+
      '<span class="painel-txt"><b class="painel-nome">'+esc(c)+'</b><small>'+itens.length+(itens.length===1?" produto":" produtos")+' · a partir de '+real(menor)+'</small><i class="painel-ver">Ver tudo →</i></span></button>';
  }).join("");
  $("rod-cats").innerHTML = categorias.map(function(c){ return '<li><a href="#produtos" data-ir="'+esc(c)+'">'+esc(c)+'</a></li>'; }).join("");
  document.addEventListener("click",function(e){
    var b=e.target.closest("[data-ir]"); if(!b) return;
    e.preventDefault(); escolher(b.getAttribute("data-ir")); rolar($("produtos"));
  });
  window.addEventListener("scroll",function(){ var y=window.scrollY||0; $("topo").classList.toggle("rolou",y>40); $("subir").hidden=y<900; },{passive:true});
  $("subir").addEventListener("click",function(){ rolar(0); });

  /* achador de presentes: para quem, quanto e que tipo */
  (function(){
    var caixa=$("achador"); if(!caixa) return;
    var GRUPOS={
      ela:function(p){ return p.categoria==="Feminino" || /Femin/.test(p.sub) && p.categoria!=="Infantil" || (p.categoria==="Bolsas e Carteiras") || p.sub==="Smartwatch"; },
      ele:function(p){ return p.categoria==="Masculino" || /Mascul/.test(p.sub) || p.sub==="Carteiras" || p.sub==="Mochilas" || p.sub==="Smartwatch"; },
      crianca:function(p){ return p.categoria==="Infantil" || (p.categoria==="Calçados" && p.sub==="Infantil"); }
    };
    var TIPOS={
      roupa:function(p){ return ["Infantil","Feminino","Masculino"].indexOf(p.categoria)>=0; },
      calcado:function(p){ return p.categoria==="Calçados" || p.categoria==="Tênis"; },
      acessorio:function(p){ return ["Bolsas e Carteiras","Perfumes","Relógios"].indexOf(p.categoria)>=0; },
      todos:function(){ return true; }
    };
    var FAIXAS={ "100":[0,100], "200":[100,200], "400":[200,400], "mais":[400,1e9], "todos":[0,1e9] };
    var NOMES={ela:"ela",ele:"ele",crianca:"a criança"};
    var FRASES={ "100":"de até R$ 100", "200":"entre R$ 100 e R$ 200", "400":"entre R$ 200 e R$ 400", "mais":"acima de R$ 400", "todos":"" };
    function valor(nome){ var m=caixa.querySelector('input[name="'+nome+'"]:checked'); return m?m.value:""; }
    function mostrar(){
      var quem=valor("pq-quem"), quanto=valor("pq-quanto")||"todos", tipo=valor("pq-tipo")||"todos";
      var res=$("achador-res"), fala=$("achador-fala");
      if(!quem){ res.innerHTML=""; fala.textContent="Me conta para quem é o presente que eu separo as melhores opções da loja."; return; }
      var f=FAIXAS[quanto];
      var lista=PRODUTOS.filter(function(p){ var v=p.pecas?menorPeca(p):p.preco; return GRUPOS[quem](p) && TIPOS[tipo](p) && v>f[0] && v<=f[1]; });
      var meio=(f[0]+Math.min(f[1],f[0]+300))/2;
      lista.sort(function(a,b){ var da=(LOJA.destaques||[]).indexOf(a.id)>=0?-1:0, db=(LOJA.destaques||[]).indexOf(b.id)>=0?-1:0; return (da-db) || (Math.abs(a.preco-meio)-Math.abs(b.preco-meio)); });
      var achou=lista.length;
      lista=lista.slice(0,8);
      fala.textContent = achou
        ? "Achei "+achou+(achou===1?" opção ":" opções ")+"para "+NOMES[quem]+(FRASES[quanto]?" "+FRASES[quanto]:"")+". "+(achou>8?"Separei as 8 que eu mais gosto.":"Olha só:")
        : "Nessa faixa não achei nada para "+NOMES[quem]+". Tente outro valor ou me chama no WhatsApp que a gente procura na loja.";
      res.innerHTML = achou ? '<div class="trilho achados">'+lista.map(cartao).join("")+'</div>' : "";
      try{ document.dispatchEvent(new CustomEvent("ideal:presente",{detail:{achou:achou}})); }catch(e){}
      avisarVitrine();
    }
    caixa.addEventListener("change",mostrar);
    $("achador-res").addEventListener("click",cliqueVitrine);
    mostrar();
  })();

  desenharFiltros(); montarVitrine(); desenharSacola(); abrirPeloLink();
  window.IDEAL={ abrirDetalhe:abrirDetalhe, rolar:rolar };

  /* entrada suave ao rolar */
  /* sem js/efeitos.js (GSAP), usa a entrada simples de antes */
  if(!calmo && !window.gsap && "IntersectionObserver" in window){
    var io=new IntersectionObserver(function(es){ es.forEach(function(en){ if(en.isIntersecting){ en.target.classList.remove("espera"); io.unobserve(en.target); } }); },{rootMargin:"0px 0px -8% 0px"});
    [].forEach.call(document.querySelectorAll(".cat,.vantagens li,.passos li,.bloco,.prateleira,.insta .miolo > *,.rod-grid > *,.rod-verso"),function(el,i){
      el.classList.add("surge");
      if(el.getBoundingClientRect().top > window.innerHeight){ el.style.transitionDelay=(i%4*70)+"ms"; el.classList.add("espera"); io.observe(el); }
    });
  }
})();

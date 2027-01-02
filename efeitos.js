/* Efeitos de rolagem da pagina da GARANTIA SOLUCOES (30/11/2026; mesma base da pagina do Sentinela). Nao muda texto nenhum da pagina: so anima o que ja existe.
   A pagina e montada por um "motor" que redesenha o conteudo (#dc-root) o tempo todo (relogio, calculadora, estados):
   a cada redesenho ele tira as classes que nao estao no modelo. Por isso os efeitos:
   - so usam CLASSES e variaveis de estilo (nada de elemento novo dentro do conteudo), reaplicadas na mesma hora
     (MutationObserver, antes da tela ser pintada, sem ler medidas no meio) - assim nada pisca nem reinicia;
   - o que precisa de elemento novo (botao "role para ver", barra de progresso) fica fora, no <body>.
   O botao nunca fica em cima do video: some enquanto o video esta na parte de baixo da tela ou tocando. */
(function(){
  "use strict";
  if(!("IntersectionObserver" in window)||!("MutationObserver" in window)||window.__fxSentinela)return;
  window.__fxSentinela=1;
  var calmo=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  var html=document.documentElement;html.classList.add("fx-on");
  function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
  var raiz=document.querySelector("main")||document.body;
  var VIS=new WeakSet(),OBS=new WeakSet(),aplicando=false,CORES=null,IMGS=null;
  var obs=new IntersectionObserver(function(es){es.forEach(function(e){var el=e.target;
    if(e.isIntersecting){VIS.add(el);el.classList.add("vis");}else{VIS.delete(el);el.classList.remove("vis");}});},
    {threshold:.12,rootMargin:"0px 0px -5% 0px"});
  function marcar(el,cls,atraso){
    var l=el.classList;if(!l.contains("fx"))l.add("fx");cls.split(" ").forEach(function(c){if(c&&!l.contains(c))l.add(c);});
    if(VIS.has(el)&&!l.contains("vis"))l.add("vis");
    var d=atraso?atraso+"ms":"";if(d&&el.style.transitionDelay!==d)el.style.transitionDelay=d;
    if(!OBS.has(el)){OBS.add(el);obs.observe(el);}}
  function secoes(){return{pg:raiz,secs:$$("section",raiz)};}
  // medidas lidas UMA vez (nunca durante a reaplicacao, para nao reiniciar as animacoes)
  function medir(){var x=secoes();
    CORES=x.secs.map(function(s){var c=getComputedStyle(s).backgroundColor;return(!c||c==="rgba(0, 0, 0, 0)"||c==="transparent")?getComputedStyle(document.body).backgroundColor:c;});
    IMGS={};$$("section img",x.pg).forEach(function(img,i){if(!img.closest("#topo")&&img.offsetWidth>160)IMGS[i]=1;});}
  function aplicar(){
    if(aplicando||!CORES)return;aplicando=true;
    try{
      var x=secoes(),lado=0,jeitos=["fx-gira","fx-monta","fx-desfoca"];
      var t1=x.pg.querySelector("section.abertura h1")||x.pg.querySelector("h1");if(t1&&!calmo)marcar(t1,"fx-titulo");
      x.secs.forEach(function(s,i){
        if(i&&CORES[i-1]&&CORES[i]&&CORES[i-1]!==CORES[i]){if(!s.classList.contains("fx-onda"))s.classList.add("fx-onda");
          if(i%2&&!s.classList.contains("fx-onda2"))s.classList.add("fx-onda2");
          if(s.style.getPropertyValue("--fx-ant")!==CORES[i-1])s.style.setProperty("--fx-ant",CORES[i-1]);}
        if(s.classList.contains("abertura"))return;
        $$(".h2,h2",s).forEach(function(el){marcar(el,lado++%2?"fx-lado dir":"fx-lado");});
        var n=0;
        $$(".alerta,.sub,.txt,.nota,.cab>p,.passos-tit,.btn-grande,details,blockquote,table",s).forEach(function(el){
          if(el.closest(".faixa")||el.matches(".h2,h2")||(el.parentElement&&el.parentElement.closest(".fx-sobe")))return;
          marcar(el,"fx-sobe",Math.min(n++,6)*90);});
      });
      // cartoes dos servicos giram em 3D (alternando o lado); passos entram de lado
      $$(".servico",x.pg).forEach(function(c,i){marcar(c,i%2?"fx-gira dir":"fx-gira");});
      $$(".passos>li",x.pg).forEach(function(c,i){marcar(c,i%2?"fx-lado dir":"fx-lado",i*120);});
      $$(".numeros>li",x.pg).forEach(function(c,i){marcar(c,"fx-monta",300+i*150);});
      if(!calmo&&matchMedia("(hover:hover)").matches)$$(".servico",x.pg).forEach(function(c){if(!c.classList.contains("fx-tilt"))c.classList.add("fx-tilt");});
    }finally{aplicando=false;}
  }
  medir();aplicar();
  addEventListener("load",function(){medir();aplicar();});
  // o motor redesenhou: reaplica JA (o MutationObserver roda antes da tela ser pintada)
  new MutationObserver(function(){if(!aplicando)aplicar();}).observe(raiz,{subtree:true,childList:true,attributes:true,attributeFilter:["class","style"]});
  // cartoes com tela inclinam com o mouse (computador)
  if(!calmo&&matchMedia("(hover:hover)").matches){
    raiz.addEventListener("mousemove",function(e){var c=e.target.closest&&e.target.closest(".servico");if(!c)return;
      var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      c.style.setProperty("--fx-ry",(x*8).toFixed(2)+"deg");c.style.setProperty("--fx-rx",(-y*8).toFixed(2)+"deg");});
    raiz.addEventListener("mouseout",function(e){var c=e.target.closest&&e.target.closest(".servico");
      if(c&&!c.contains(e.relatedTarget)){c.style.removeProperty("--fx-ry");c.style.removeProperty("--fx-rx");}});
  }
  // botao "tem mais embaixo" + barra de progresso (fora do conteudo montado pelo motor)
  var barra=document.createElement("div");barra.className="fx-barra";document.body.appendChild(barra);
  var bt=document.createElement("button");bt.type="button";bt.className="fx-desca some";bt.setAttribute("aria-label","Rolar para ver o resto da página");
  bt.innerHTML='<span>Role para ver como funciona</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
  function topo(){return raiz.querySelector("section.abertura")||raiz.querySelector("section");}
  bt.addEventListener("click",function(){var t=topo(),alvo=t&&t.nextElementSibling;while(alvo&&alvo.tagName!=="SECTION")alvo=alvo.nextElementSibling;
    if(alvo)alvo.scrollIntoView({behavior:calmo?"auto":"smooth"});});
  document.body.appendChild(bt);
  var pedido=false;
  function rolou(){pedido=false;var y=scrollY||pageYOffset,h=document.documentElement.scrollHeight-innerHeight,t=topo();
    barra.style.transform="scaleX("+(h>0?Math.min(1,y/h):0)+")";
    var v=t&&t.querySelector("video"),rv=v&&v.getBoundingClientRect(),zona=innerHeight-130;
    var sobreVideo=!!rv&&rv.top<innerHeight&&rv.bottom>zona,tocando=!!v&&!v.paused&&!v.ended;
    bt.classList.toggle("some",!t||t.getBoundingClientRect().bottom<innerHeight*.85||sobreVideo||tocando);
    html.style.setProperty("--fx-y",(y%2400/24).toFixed(1)+"%");}
  addEventListener("scroll",function(){if(!pedido){pedido=true;requestAnimationFrame(rolou);}},{passive:true});
  addEventListener("resize",function(){medir();rolou();});rolou();
  ["play","pause","ended"].forEach(function(ev){document.addEventListener(ev,function(e){if(e.target&&e.target.tagName==="VIDEO")rolou();},true);});
})();

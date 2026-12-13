(function(){
"use strict";
var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var $=function(s,c){return (c||document).querySelector(s)};
var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};

/* grain tile */
(function(){
  var g=$(".grain"); if(!g) return;
  var c=document.createElement("canvas"); c.width=c.height=160;
  var x=c.getContext("2d"), d=x.createImageData(160,160);
  for(var i=0;i<d.data.length;i+=4){var v=Math.random()*255|0;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}
  x.putImageData(d,0,0); g.style.backgroundImage="url("+c.toDataURL("image/png")+")";
})();

/* hero background: drifting light blobs rendered at low-res, blurred by CSS */
(function(){
  var cv=$("#bg"); if(!cv) return;
  var ctx=cv.getContext("2d"), w=0,h=0, scale=7;
  function size(){var r=cv.getBoundingClientRect(); w=cv.width=Math.max(60,Math.round(r.width/scale)); h=cv.height=Math.max(60,Math.round(r.height/scale))}
  size(); window.addEventListener("resize",size);
  var blobs=[
    {c:"255,90,44",  r:.55, sx:.17, sy:.23, px:0,   py:.2, a:.95},
    {c:"122,43,209", r:.6,  sx:.12, sy:.19, px:2.1, py:1.1,a:.75},
    {c:"20,112,127", r:.5,  sx:.21, sy:.14, px:4.2, py:2.4,a:.6},
    {c:"242,184,75", r:.28, sx:.27, sy:.31, px:1.3, py:5.1,a:.55},
    {c:"194,24,91",  r:.45, sx:.15, sy:.11, px:3.3, py:.4, a:.55}
  ];
  var mx=0,my=0,tx=0,ty=0;
  window.addEventListener("pointermove",function(e){tx=e.clientX/window.innerWidth-.5;ty=e.clientY/window.innerHeight-.5},{passive:true});
  function draw(t){
    mx+=(tx-mx)*.04; my+=(ty-my)*.04;
    ctx.globalCompositeOperation="source-over"; ctx.fillStyle="#0b0a09"; ctx.fillRect(0,0,w,h);
    ctx.globalCompositeOperation="lighter";
    var m=Math.max(w,h);
    for(var i=0;i<blobs.length;i++){
      var b=blobs[i];
      var x=w*(.5+.38*Math.sin(t*b.sx+b.px)) + mx*w*.12*(i%2?1:-1);
      var y=h*(.5+.34*Math.cos(t*b.sy+b.py)) + my*h*.12*(i%2?1:-1);
      var r=m*b.r, g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,"rgba("+b.c+","+(b.a*.55)+")"); g.addColorStop(.5,"rgba("+b.c+","+(b.a*.18)+")"); g.addColorStop(1,"rgba("+b.c+",0)");
      ctx.fillStyle=g; ctx.fillRect(0,0,w,h);
    }
  }
  var vis=true, raf=0, t0=performance.now();
  function loop(now){ if(vis&&!document.hidden){draw((now-t0)/1000)} raf=requestAnimationFrame(loop) }
  if(reduce){draw(4.2)} else {
    new IntersectionObserver(function(es){vis=es[0].isIntersecting}).observe(cv.parentNode);
    raf=requestAnimationFrame(loop);
  }
})();

/* timecode */
(function(){
  var el=$("#tc"); if(!el||reduce) return;
  var s=performance.now();
  function p(n,l){n=String(n);while(n.length<(l||2))n="0"+n;return n}
  setInterval(function(){
    var f=Math.floor((performance.now()-s)/1000*24), fr=f%24, sec=Math.floor(f/24), m=Math.floor(sec/60), h=Math.floor(m/60);
    el.textContent=p(h)+":"+p(m%60)+":"+p(sec%60)+":"+p(fr);
  },42);
})();

/* reveal on scroll */
(function(){
  var els=$$(".reveal");
  if(reduce||!("IntersectionObserver" in window)){els.forEach(function(e){e.classList.add("in")});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{rootMargin:"0px 0px -8% 0px",threshold:.08});
  // stagger siblings
  $$(".grid, .rows, .contact-actions").forEach(function(p){$$(".reveal",p).forEach(function(c,i){c.style.setProperty("--d",(i*.09)+"s")})});
  els.forEach(function(e){io.observe(e)});
})();

/* manifesto word-by-word */
(function(){
  var m=$("#manifesto"); if(!m) return;
  var text=m.textContent.trim().split(/\s+/);
  m.textContent="";
  var words=text.map(function(t,i){var s=document.createElement("span");s.className="w";s.textContent=t;m.appendChild(s);if(i<text.length-1)m.appendChild(document.createTextNode(" "));return s});
  if(reduce){words.forEach(function(w){w.classList.add("on")});return}
  function upd(){
    var r=m.getBoundingClientRect(), vh=window.innerHeight;
    var start=vh*.85, end=vh*.3;
    var p=(start-r.top)/((start-end)+r.height*.6);
    p=Math.max(0,Math.min(1,p));
    var n=Math.round(p*words.length*1.02);
    for(var i=0;i<words.length;i++){words[i].classList.toggle("on",i<n)}
  }
  window.addEventListener("scroll",upd,{passive:true}); window.addEventListener("resize",upd); upd();
})();

/* parallax + card art */
(function(){
  if(reduce) return;
  var hero=$(".hero-inner"), streak=$(".streak"), arts=$$(".thumb-art"), ticking=false;
  function frame(){
    ticking=false;
    var y=window.scrollY, vh=window.innerHeight;
    if(y<vh*1.2){
      if(hero){hero.style.transform="translate3d(0,"+(y*.14).toFixed(1)+"px,0)";hero.style.opacity=Math.max(0,1-y/(vh*.9)).toFixed(3)}
      if(streak) streak.style.transform="translate3d(0,"+(y*-.18).toFixed(1)+"px,0)";
    }
    arts.forEach(function(a){
      var r=a.parentNode.getBoundingClientRect();
      if(r.bottom<-50||r.top>vh+50) return;
      var p=((r.top+r.height/2)-vh/2)/vh;
      a.style.setProperty("--py",(p*-26).toFixed(1)+"px");
    });
  }
  function req(){if(!ticking){ticking=true;requestAnimationFrame(frame)}}
  window.addEventListener("scroll",req,{passive:true}); window.addEventListener("resize",req); frame();
})();

/* card spotlight */
$$(".card-link").forEach(function(a){
  a.addEventListener("pointermove",function(e){var r=a.querySelector(".thumb").getBoundingClientRect();a.style.setProperty("--mx",(e.clientX-r.left)+"px");a.style.setProperty("--my",(e.clientY-r.top)+"px")});
});

/* magnetic buttons (fine pointers only) */
(function(){
  if(reduce||!window.matchMedia("(hover:hover) and (pointer:fine)").matches) return;
  $$(".hero .btn, .btn-ink").forEach(function(b){
    b.addEventListener("pointermove",function(e){var r=b.getBoundingClientRect();var x=(e.clientX-r.left-r.width/2)*.18,y=(e.clientY-r.top-r.height/2)*.28;b.style.transform="translate("+x.toFixed(1)+"px,"+y.toFixed(1)+"px)"});
    b.addEventListener("pointerleave",function(){b.style.transform=""});
  });
})();

/* newsletter (concept only) */
(function(){
  var f=$("#news"), msg=$("#form-msg"), inp=$("#email"); if(!f) return;
  f.addEventListener("submit",function(e){
    e.preventDefault();
    if(!inp.value||!inp.checkValidity()){msg.textContent="Add a valid email and try again.";inp.focus();return}
    msg.textContent="Nice. (Concept only: this form is not connected to a list yet.)";
    inp.value="";
  });
})();
})();

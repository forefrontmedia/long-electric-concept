const $=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>[...r.querySelectorAll(s)];
const nav=$("nav"),menu=$("#menu");menu.onclick=()=>{const o=nav.classList.toggle("open");menu.setAttribute("aria-expanded",o);menu.textContent=o?"Close":"Menu"};
document.addEventListener("keydown",e=>{if(e.key=="Escape"&&nav.classList.contains("open")){menu.click();menu.focus()}});
const hv=$(".rip video"),pb=$("#pause");if(hv){const say=()=>{pb.setAttribute("aria-label",hv.paused?"Play video":"Pause video");pb.classList.toggle("off",hv.paused)};hv.onplay=hv.onpause=say;pb.onclick=()=>hv.paused?hv.play():hv.pause();if(matchMedia("(prefers-reduced-motion:reduce)").matches){hv.autoplay=false;hv.pause()}else hv.play().catch(say);say()}
all(".ba").forEach(b=>{const r=$("input",b);r.oninput=()=>b.style.setProperty("--x",r.value+"%")});
// fill every row of a photo wall edge to edge
const fit=w=>{const W=Math.floor(w.getBoundingClientRect().width),g=8,T=innerWidth<820?150:290,b=all("button:not([hidden])",w),r=b.map(x=>parseFloat(x.style.getPropertyValue("--r")));if(!W||!b.length)return;w.classList.add("fit");let rows=[],cur=[],sum=0;r.forEach((v,i)=>{cur.push(i);sum+=v;if((W-g*(cur.length-1))/sum<=T){rows.push(cur);cur=[];sum=0}});
if(cur.length){const h=(W-g*(cur.length-1))/sum;if(rows.length&&h>T*1.55){const m=rows.pop().concat(cur),half=Math.ceil(m.length/2);if(m.length>3)rows.push(m.slice(0,half),m.slice(half));else rows.push(m)}else rows.push(cur)}
rows.forEach(o=>{const s=o.reduce((a,i)=>a+r[i],0),h=Math.min((W-g*(o.length-1))/s,T*2.2);o.forEach(i=>{b[i].style.width=Math.floor(h*r[i]*100)/100-.02+"px";b[i].style.height=h+"px"})})};
const fitAll=()=>all(".wall").forEach(fit);fitAll();const ro=new ResizeObserver(es=>es.forEach(e=>{const w=e.target,n=Math.floor(e.contentRect.width);if(w._w!=n){w._w=n;fit(w)}}));all(".wall").forEach(w=>ro.observe(w));
// photos and videos open in one full-screen viewer
let set=[],at=0;const box=$("#box");
const show=()=>{const s=set[at],m=$("#media");m.innerHTML="";const e=document.createElement(s.v?"video":"img");if(s.v){e.src=s.v;e.poster=s.p;e.controls=e.playsInline=e.autoplay=true}else{e.src=s.src;e.alt=s.alt}m.append(e);all(".pv,.nx",box).forEach(x=>x.hidden=set.length<2);if(!box.open)box.showModal();if(s.v)e.play().catch(()=>{})};
const go=n=>{at=(at+n+set.length)%set.length;show()};
const shut=()=>{all("video",box).forEach(v=>v.pause());$("#media").innerHTML="";if(box.open)box.close()};box.addEventListener("cancel",e=>{e.preventDefault();shut()});
$(".x",box).onclick=shut;$(".pv",box).onclick=()=>go(-1);$(".nx",box).onclick=()=>go(1);
box.onclick=e=>{if(e.target==box||e.target.id=="media")shut()};
box.addEventListener("keydown",e=>{if(set.length>1&&e.key=="ArrowRight")go(1);if(set.length>1&&e.key=="ArrowLeft")go(-1)});
let tx=null;box.addEventListener("touchstart",e=>tx=e.touches[0].clientX,{passive:true});box.addEventListener("touchend",e=>{if(tx===null||set.length<2)return;const d=e.changedTouches[0].clientX-tx;tx=null;if(Math.abs(d)>50)go(d<0?1:-1)});
document.addEventListener("click",e=>{const f=e.target.closest(".film"),w=e.target.closest(".wall button");
if(f){set=[{v:f.dataset.v,p:$("img",f).src}];at=0;show()}
if(w){const L=all("button:not(.out)",w.closest(".wall")).filter(b=>b.dataset.full);set=L.map(b=>({src:b.dataset.full,alt:$("img",b).alt}));at=L.indexOf(w);show()}});
all("[data-more]").forEach(b=>b.onclick=()=>{all("[hidden]",$("#"+b.dataset.more)).forEach(x=>x.hidden=false);fitAll();b.remove()});
all(".chips button").forEach(b=>b.onclick=()=>{all(".chips button").forEach(x=>x.setAttribute("aria-pressed",x==b));all("#more button").forEach(x=>{const o=b.dataset.k!="all"&&x.dataset.k!=b.dataset.k;x.hidden=o;x.classList.toggle("out",o)});fitAll()});
const q=$("#quote");if(q){const w=new URLSearchParams(location.search).get("for");all("[name=work]",q).forEach(i=>i.checked=i.value==w);q.onsubmit=e=>{e.preventDefault();q.reset();$("#sent").textContent="This is a concept, so nothing was sent. On the live site this goes straight to the office."}}

all(".breakers button").forEach(b=>b.onclick=()=>{all(".breakers button").forEach(x=>{const on=x==b;x.setAttribute("aria-pressed",on);$("#"+x.getAttribute("aria-controls")).hidden=!on})});

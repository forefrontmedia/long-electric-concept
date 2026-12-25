const $=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>[...r.querySelectorAll(s)];
const still=matchMedia("(prefers-reduced-motion:reduce)").matches,doc=document.documentElement;
doc.classList.add("js");

// menu
const nav=$("#nav"),menu=$("#menu");
menu.onclick=()=>{const o=nav.classList.toggle("open");menu.setAttribute("aria-expanded",o);menu.textContent=o?"Close":"Menu"};
document.addEventListener("keydown",e=>{if(e.key=="Escape"&&nav.classList.contains("open")){menu.click();menu.focus()}});

// rooms. on = what the visitor or the scroll asked for; out = the power is out everywhere
const rooms=all("[data-room]").map(el=>({el,on:still,touched:false,lamps:all('[data-act=lamp]',el)}));
let out=false;
const draw=()=>{
  rooms.forEach(r=>{
    const live=r.on&&!out;
    if(r.lamps.length){
      let n=0;
      r.lamps.forEach(b=>{const on=live&&!b.dataset.off;n+=on;b.setAttribute("aria-checked",on);
        const k=b.dataset.key,d=$(".dim."+k+", ."+k+" .dim",r.el);d.classList.toggle("off",!on)});
      r.el.dataset.n=n;r.el.classList.toggle("dark",!n);
    }else r.el.classList.toggle("dark",!live);
    all('[data-act=room],[data-act=power]',r.el).forEach(b=>b.setAttribute("aria-checked",live));
  });
  all('[data-act=house]').forEach(b=>b.setAttribute("aria-checked",!out&&rooms.find(r=>r.el.contains(b)).on));
};
const light=(r,on)=>{r.on=on;if(on)r.lamps.forEach(b=>delete b.dataset.off);draw()};
// lamps in one room come on one after the other
const arrive=r=>{
  if(r.touched||r.on)return;
  if(!r.lamps.length||still)return light(r,true);
  r.lamps.forEach(b=>b.dataset.off=1);r.on=true;draw();
  r.lamps.forEach((b,i)=>setTimeout(()=>{if(!r.touched){delete b.dataset.off;draw()}},250+i*420));
};
// the power goes out, then the generator starts on its own
const gen=rooms.find(r=>r.el.classList.contains("gen"));let busy=false,had=false;
const cut=()=>{
  if(busy)return;busy=true;had=true;out=true;gen.on=true;draw();
  setTimeout(()=>{gen.el.classList.remove("dark");$("[data-act=power]",gen.el).setAttribute("aria-checked",true)},1500);
  setTimeout(()=>{out=false;busy=false;draw()},2100);
};
document.addEventListener("click",e=>{
  const b=e.target.closest(".rocker");if(!b||busy)return;
  const r=rooms.find(x=>x.el.contains(b)),a=b.dataset.act;r.touched=true;
  if(a=="power")return cut();
  if(a=="room")return light(r,!r.on);
  if(a=="lamp"){const on=b.getAttribute("aria-checked")=="true";
    if(!r.on){r.on=true;r.lamps.forEach(x=>x.dataset.off=1)}
    if(on)b.dataset.off=1;else delete b.dataset.off;return draw()}
  const on=!r.on;rooms.forEach(x=>{x.touched=true;x.on=on;if(on)x.lamps.forEach(l=>delete l.dataset.off)});if(!on)had=true;draw();
});
draw();
if(!still){
  setTimeout(()=>arrive(rooms[0]),1100);
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);arrive(rooms.find(r=>r.el==e.target))}}),{rootMargin:"0px 0px -38% 0px"});
  rooms.slice(1).forEach(r=>io.observe(r.el));
  let wait; // only for someone who stops to read, never for a fast scroll past
  const g=new IntersectionObserver(es=>{clearTimeout(wait);if(had||gen.touched)return g.disconnect();if(es[0].isIntersecting)wait=setTimeout(cut,700)},{rootMargin:"-45% 0px -45% 0px"});
  g.observe($(".gen .tx"));
}

// silent loop
const v=$(".loop video"),p=$("#pause");let held=still;
const say=()=>{p.setAttribute("aria-label",v.paused?"Play video":"Pause video");p.classList.toggle("off",v.paused)};
v.onplay=v.onpause=say;p.onclick=()=>{held=!v.paused;v.paused?v.play().catch(say):v.pause()};
if(still){v.autoplay=false;v.pause()}
new IntersectionObserver(es=>{if(es[0].isIntersecting){if(!held)v.play().catch(say)}else v.pause()}).observe(v);say();

// films
const box=$("#box"),media=$("#media");
const shut=()=>{const f=$("video",media);if(f)f.pause();media.innerHTML="";if(box.open)box.close()};
all(".film").forEach(a=>a.onclick=e=>{e.preventDefault();media.innerHTML="";const f=document.createElement("video");f.src=a.href;f.poster=$("img",a).currentSrc||$("img",a).src;f.controls=f.playsInline=true;media.append(f);box.showModal();f.play().catch(()=>{})});
$(".x",box).onclick=shut;box.addEventListener("cancel",e=>{e.preventDefault();shut()});box.onclick=e=>{if(e.target==box)shut()};

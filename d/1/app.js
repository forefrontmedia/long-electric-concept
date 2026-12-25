const $=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches;

// menu, background film, video player
const nav=$("#nav"),menu=$("#menu");
menu.onclick=()=>{const o=nav.classList.toggle("open");menu.setAttribute("aria-expanded",o);menu.textContent=o?"Close":"Menu"};
document.addEventListener("keydown",e=>{if(e.key=="Escape"&&nav.classList.contains("open")){menu.click();menu.focus()}});
const hv=$(".film-bg video"),pb=$("#pause");
const say=()=>{pb.setAttribute("aria-label",hv.paused?"Play video":"Pause video");pb.classList.toggle("off",hv.paused)};
hv.onplay=hv.onpause=say;pb.onclick=()=>hv.paused?hv.play():hv.pause();
if(calm){hv.autoplay=false;hv.pause()}else hv.play().catch(say);say();
const box=$("#box"),media=$("#media");
const shut=()=>{all("video",box).forEach(v=>v.pause());media.innerHTML="";if(box.open)box.close()};
all(".film").forEach(b=>b.onclick=()=>{const v=document.createElement("video");v.src=b.dataset.v;v.poster=b.dataset.p;v.controls=v.playsInline=v.autoplay=true;media.replaceChildren(v);box.showModal();v.play().catch(()=>{})});
$(".x").onclick=shut;box.addEventListener("cancel",e=>{e.preventDefault();shut()});box.onclick=e=>{if(e.target==box||e.target==media)shut()};

/* The cables.
   Nine run together down the page. Eight leave one at a time, each to its own job, and meet the real cable,
   rod or panel in that photo. The ninth goes on to the quote button.
   SLOPE is the long edge of the bolt in the company logo, measured from logo.png: 260 down for 590 across. */
const SLOPE=260/590,A=Math.atan(SLOPE),HAIR=Math.tan((Math.PI-A)/2);
const INK="#180f17",OR="#fe7026",WH="#fff";
const COLOR=[INK,OR,WH,INK,WH,OR,INK,OR,WH];
const main=$("#main"),svg=$("#cables");
// Draw a polyline [x,y,radius] with rounded corners, moved sideways by d. All cables share each bend's center, so they stay parallel.
function route(P,d){
  const f=n=>n.toFixed(1);let s="",U=[];
  for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;U.push([(b[0]-a[0])/l,(b[1]-a[1])/l])}
  const N=u=>[u[1],-u[0]],at=(p,u)=>[p[0]+N(u)[0]*d,p[1]+N(u)[1]*d];
  let q=at(P[0],U[0]);s=`M${f(q[0])} ${f(q[1])}`;
  for(let i=1;i<P.length-1;i++){const u=U[i-1],v=U[i],n=N(u),m=N(v),R=P[i][2]||20,c=Math.max(-1,Math.min(1,u[0]*v[0]+u[1]*v[1])),turn=Math.acos(c);
    if(turn<.01)continue;
    const t=R*Math.tan(turn/2),k=v[0]*n[0]+v[1]*n[1]>0?1:-1,C=[P[i][0]-u[0]*t+k*R*n[0],P[i][1]-u[1]*t+k*R*n[1]],r=Math.max(.1,R-k*d);
    s+=`L${f(C[0]-k*n[0]*r)} ${f(C[1]-k*n[1]*r)}A${f(r)} ${f(r)} 0 0 ${k>0?0:1} ${f(C[0]-k*m[0]*r)} ${f(C[1]-k*m[1]*r)}`}
  q=at(P[P.length-1],U[U.length-1]);return s+`L${f(q[0])} ${f(q[1])}`}
const NS="http://www.w3.org/2000/svg";let w=5;
function stroke(d,color,run,g=svg){const put=(c,W)=>{const e=document.createElementNS(NS,"path");e.setAttribute("d",d);e.setAttribute("stroke",c);e.setAttribute("stroke-width",W);if(run){e.setAttribute("pathLength",1);e.classList.add("run")}g.append(e);return e};
  return color==WH?[put(INK,w),put(WH,w-(w>7?4:2.6))]:[put(color,w)]}
const seen=new Set();let io;
function draw(){
  const o=main.getBoundingClientRect(),W=o.width,phone=W<900,cs=getComputedStyle(document.documentElement);
  const px=v=>{const i=document.createElement("i");i.style.cssText="position:absolute;width:"+v;main.append(i);const n=i.getBoundingClientRect().width;i.remove();return n};
  const p=px("var(--p)"),x0=px("var(--x0)")+p/2,half=4*p,R=half+(phone?9:p*1.4);
  w=phone?4.6:p*.66;
  const box=e=>{const b=e.getBoundingClientRect();return{x:b.left-o.left,y:b.top-o.top,w:b.width,h:b.height}};
  svg.replaceChildren();svg.setAttribute("width",W);svg.setAttribute("height",o.height);if(io)io.disconnect();
  const X=x0+half;                                    // center of the run at the left edge
  // the bolt: down the long edge, back along the notch, down the long edge again
  const bolt=(top,c1,c2,r,end)=>{const a=c1-HAIR*r,b=c2+HAIR*r,y=top+(W-a)*SLOPE;return[[W+90,y-(W+90-a)*SLOPE],[a,y,r],[b,y,r],[end,y+(b-end)*SLOPE,r]]};
  const h=box($("#bolt1")),c1=phone?16+R+half:W*.475+R+half,c2=phone?c1+W*.27:c1+W*.02;
  const top=h.y+(phone?half+14:-W*.012),B=bolt(top,c1,c2,R,X),heroEnd=B[3][1]+R+20;
  const foot=[X,h.y+h.h];
  $("#bolt1").style.clipPath=`path("${route([...B,[X,h.h+h.y+400]].map(q=>[q[0],q[1]-h.y,q[2]]),0)}L${W+400} ${h.h+400}L${W+400} ${-400}Z")`;
  // where the run shifts across the page on wide screens
  let T=[...B];const mid=W*.46+half;
  if(!phone){const a=box($("#jog1")),b=box($("#jog2")),ya=a.y+a.h*.5,yb=b.y-W*.01;T.push([X,ya,R],[mid,ya,R],[mid,yb,R],[X,yb+(mid-X)*SLOPE,R])}
  const jobs=all("[data-k]").map(e=>({e,k:+e.dataset.k,b:box(e),fx:+e.dataset.x,fy:+(e.dataset.y||0),side:e.dataset.in})).sort((a,b)=>b.k-a.k);
  const r=phone?16:p*2.2,obs=[];
  const cut=(y)=>{const i=T.findIndex((q,n)=>n>2&&q[1]>y);return(i<0?T:T.slice(0,i))};
  const trunk=(k,y)=>{const Q=cut(y),lx=Q[Q.length-1][0],d=(k-4)*p;
    const x=(Math.abs(lx-X)<1?X:mid);
    stroke(route([...B,[X,heroEnd]],d),COLOR[k],true).forEach(e=>{if(!calm&&!seen.has("hero")){e.classList.add("off");e.style.transitionDuration=1.5+(8-k)*.07+"s";requestAnimationFrame(()=>requestAnimationFrame(()=>e.classList.remove("off")))}});
    stroke(route([[X,heroEnd-1],...Q.slice(4),[x,y]],d),COLOR[k]);return x+d};
  for(const j of jobs){
    const tx=j.b.x+j.b.w*j.fx,ty=j.b.y+j.b.h*j.fy,y=j.side=="top"?j.b.y-(phone?34:W*.034):ty,off=r+(phone?26:60);
    const x=trunk(j.k,y-off),P=j.side=="top"?[[x,y-off-1],[x,y,r],[tx,y,r],[tx,ty+1]]:[[x,y-off-1],[x,y,r],[tx,ty]];
    const parts=stroke(route(P,0),COLOR[j.k],true);
    if("ring"in j.e.dataset||(j.side=="left")){const c=document.createElementNS(NS,"circle");for(const[a,v]of Object.entries({cx:tx,cy:ty,r:w*1.15,fill:COLOR[j.k],stroke:COLOR[j.k]==WH?INK:WH,"stroke-width":w*.45}))c.setAttribute(a,v);c.classList.add("hot");svg.append(c);parts.push(c)}
    if(!calm&&!seen.has(j.k)&&"IntersectionObserver"in window){parts.forEach(e=>e.classList.add("off"));obs.push([j,parts])}}
  io=new IntersectionObserver(es=>es.forEach(n=>{if(!n.isIntersecting)return;const m=obs.find(q=>q[0].e==n.target);seen.add(m[0].k);m[1].forEach(e=>e.classList.remove("off"));io.unobserve(n.target)}),{rootMargin:"0px 0px -22% 0px"});
  obs.forEach(q=>io.observe(q[0].e));
  // the last cable: off the right edge, back as the bolt over the reviews, then down to the quote button
  const last=jobs[jobs.length-1],y1=last.b.y+last.b.h*.5,v=$("#bolt2"),b=box(v),rr=phone?14:p*1.7,x=x0;
  trunk(0,y1);
  const cc=W*(phone?.2:.17),Z=bolt(b.y+(phone?10:0),cc,cc+W*(phone?.34:.22),rr,x).slice(1),edge=W+HAIR*rr+60;
  // where the long edge meets the line that left the page
  const Zt=[edge,Z[0][1]-(edge-Z[0][0])*SLOPE,rr];
  const plug=box($("#plug")),py=plug.y+plug.h/2;
  const kitB=box($(".kit"));
  const leave=Math.max(Zt[1],kitB.y+kitB.h+(phone?26:W*.02));
  const L=[[x,y1-1],[x,leave,r],[W+60,leave]];
  stroke(route(L,0),INK);
  stroke(route([[W+90,Z[0][1]-(W+90-Z[0][0])*SLOPE],...Z,[x,py,r],[plug.x+4,py]],0),INK);
  v.style.clipPath=`path("${route([[W+90,Z[0][1]-(W+90-Z[0][0])*SLOPE],...Z,[x,b.y+b.h+300]].map(q=>[q[0],q[1]-b.y,q[2]]),0).replace(/L[^LA]*$/,"")}L${x} ${Z[2][1]-b.y+rr}L0 ${Z[2][1]-b.y+rr+x*SLOPE}L0 ${b.h}L${W} ${b.h}Z")`;
  seen.add("hero")}
let last="";const again=()=>{const s=main.clientWidth+"x"+main.scrollHeight;if(s!=last){last=s;draw()}};
again();new ResizeObserver(again).observe(main);
if(document.fonts)document.fonts.ready.then(again);

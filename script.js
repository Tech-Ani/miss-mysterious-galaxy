const pages=[...document.querySelectorAll(".story-page")];
let current=0;
const currentLabel=document.getElementById("current-page");
const dots=[...document.querySelectorAll(".dot")];
const prev=document.getElementById("prev-btn");
const next=document.getElementById("next-btn");
function showPage(index){
  current=Math.max(0,Math.min(pages.length-1,index));
  pages.forEach((p,i)=>p.classList.toggle("active",i===current));
  dots.forEach((d,i)=>d.classList.toggle("active",i===current));
  currentLabel.textContent=String(current+1).padStart(2,"0");
  prev.disabled=current===0;
  next.disabled=current===pages.length-1;
  window.scrollTo({top:0,behavior:"smooth"});
}
document.querySelectorAll("[data-next]").forEach(b=>b.addEventListener("click",()=>showPage(current+1)));
prev.addEventListener("click",()=>showPage(current-1));
next.addEventListener("click",()=>showPage(current+1));
document.getElementById("restart-btn").addEventListener("click",()=>showPage(0));
document.getElementById("yes-btn").addEventListener("click",()=>{
  document.getElementById("answer-message").textContent="That would make me really happy. Let's plan it whenever you're comfortable. ✦";
  setTimeout(()=>showPage(3),1100);
});
document.getElementById("no-btn").addEventListener("click",()=>{
  document.getElementById("answer-message").textContent="That's completely okay. I'm glad you explored my little surprise. ✦";
});
const audio=document.getElementById("background-music");
const musicButton=document.getElementById("music-toggle");
let musicOn=false;
musicButton.addEventListener("click",async()=>{
  if(!audio.querySelector("source") && !audio.src && !audio.currentSrc){
    audio.src="assets/music.mp3";
  }
  try{
    if(!musicOn){await audio.play();musicOn=true;musicButton.querySelector("span").textContent="Music: on";}
    else{audio.pause();musicOn=false;musicButton.querySelector("span").textContent="Music: off";}
  }catch(e){musicButton.querySelector("span").textContent="Add music.mp3 first";}
});
// Canvas starfield: one consistent, slowly drifting galaxy behind every page.
const canvas=document.getElementById("starfield"),ctx=canvas.getContext("2d");
let stars=[],w=0,h=0;
function resize(){
  const dpr=Math.min(window.devicePixelRatio||1,2);
  w=window.innerWidth;h=window.innerHeight;
  canvas.width=w*dpr;canvas.height=h*dpr;canvas.style.width=w+"px";canvas.style.height=h+"px";
  ctx.setTransform(dpr,0,0,dpr,0,0);
  stars=Array.from({length:Math.min(260,Math.floor(w*h/3300))},()=>({
    x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.15+.15,
    a:Math.random()*.65+.2,s:Math.random()*.16+.025,p:Math.random()*Math.PI*2
  }));
}
function draw(){
  ctx.clearRect(0,0,w,h);
  for(const s of stars){
    s.p+=.012;
    const alpha=s.a*(.72+.28*Math.sin(s.p));
    ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);
    ctx.fillStyle=`rgba(226,230,245,${alpha})`;ctx.fill();
    s.y+=s.s*.12;if(s.y>h+2){s.y=-2;s.x=Math.random()*w;}
  }
  requestAnimationFrame(draw);
}
window.addEventListener("resize",resize);resize();draw();
// Photo wall: add images named photo-01.jpg ... photo-06.jpg to assets/photos.
// When present, they replace the sample placeholders automatically.
(async()=>{
  const wall=document.getElementById("photo-wall");
  const figures=[...wall.querySelectorAll("figure")];
  figures.forEach((fig,i)=>{
    const img=new Image();
    img.onload=()=>{const ph=fig.querySelector(".photo-placeholder");if(ph)ph.replaceWith(img);};
    img.src=`assets/photos/photo-${String(i+1).padStart(2,"0")}.jpg`;
  });
})();
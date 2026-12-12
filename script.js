const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];

const nav = $("#mainNav");
$("#menuToggle").addEventListener("click", () => nav.classList.toggle("open"));
$$('#mainNav a').forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));
$$("[data-go]").forEach(btn => btn.addEventListener("click", () => {
  const target = btn.dataset.go;
  document.getElementById(target)?.scrollIntoView({behavior:"smooth"});
}));

// Decorative synthetic waveform: it is not a recording of neural activity.
function drawWave(canvas, active=false, phase=0) {
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const w = Math.max(260, rect.width), h = Math.max(50, rect.height);
  canvas.width = w*dpr; canvas.height = h*dpr;
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr,dpr);
  ctx.clearRect(0,0,w,h);
  ctx.strokeStyle = "rgba(255,115,185,.10)";
  ctx.lineWidth=1;
  for(let y=10;y<h;y+=22){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
  for(let x=0;x<w;x+=35){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}
  ctx.beginPath();
  for(let x=0;x<w;x++){
    const t=x/w*Math.PI*15;
    const envelope=active ? 1+0.65*Math.sin(t*.19+phase) : .55;
    const y=h/2 + Math.sin(t+phase)*8*envelope + Math.sin(t*2.7+phase)*3.5 + Math.sin(t*.43)*4;
    if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
  }
  ctx.strokeStyle="#ff78bd";ctx.lineWidth=1.8;ctx.shadowColor="#ff4ca9";ctx.shadowBlur=8;ctx.stroke();ctx.shadowBlur=0;
}
let wavePhase=0;
function refreshWaves(){drawWave($("#miniWave"),true,wavePhase);drawWave($("#signalCanvas"),false,wavePhase);}
refreshWaves();
window.addEventListener("resize",refreshWaves);
setInterval(()=>{wavePhase+=.28;refreshWaves();},180);

let selectedIntent="right";
$$(".intent-choice").forEach(btn=>btn.addEventListener("click",()=>{
  $$(".intent-choice").forEach(b=>b.classList.remove("active"));
  btn.classList.add("active");selectedIntent=btn.dataset.intent;
}));
const intentInfo={
  right:{label:"RIGHT-HAND IMAGERY",confidence:87,x:105,y:0,message:"The illustrative classifier selected a rightward command. A real system would need training and validation for each user."},
  left:{label:"LEFT-HAND IMAGERY",confidence:82,x:-105,y:0,message:"The illustrative classifier selected a leftward command. Actual neural patterns vary and may be difficult to classify reliably."},
  rest:{label:"REST / BASELINE",confidence:94,x:0,y:0,message:"The illustrative classifier selected the baseline state. Real systems compare activity against defined signal features and thresholds."}
};
$("#runBCI").addEventListener("click",()=>{
  const info=intentInfo[selectedIntent];
  $("#signalState").textContent="PROCESSING SIMULATION…";
  $("#decodedIntent").textContent="Analyzing signal…";
  $("#confidenceValue").textContent="—";
  $("#confidenceBar").style.width="0%";
  $("#bciMessage").textContent="A simplified model is processing the selected synthetic pattern.";
  drawWave($("#signalCanvas"),true,Math.random()*4);
  setTimeout(()=>{
    $("#signalState").textContent="MODEL OUTPUT GENERATED";
    $("#decodedIntent").textContent=info.label;
    $("#confidenceValue").textContent=info.confidence+"%";
    $("#confidenceBar").style.width=info.confidence+"%";
    $("#cursor").style.transform=`translate(${info.x}px, ${info.y}px)`;
    $("#bciMessage").textContent=info.message;
  },650);
});

// Ethics scenario: responses invite reflection rather than scoring morality.
const feedback={
  share:{title:"A benefit can still carry a cost.",text:"What exactly is collected? Could the data be re-identified? Can you withdraw consent later? Would the same choice feel acceptable if the data were used for a different purpose?"},
  decline:{title:"Privacy is a legitimate priority.",text:"Could refusing data sharing limit access to useful improvements? Should essential features be available without data donation? What protections would make participation safer?"},
  conditions:{title:"Consent needs meaningful safeguards.",text:"Who independently checks the safeguards? Are purposes limited and understandable? Can data be deleted, and can the company prove that it has been deleted?"}
};
$$(".ethics-option").forEach(btn=>btn.addEventListener("click",()=>{
  $$(".ethics-option").forEach(b=>b.classList.remove("selected"));
  btn.classList.add("selected");
  const f=feedback[btn.dataset.answer];
  $("#ethicsFeedback").innerHTML=`<span>${f.title.toUpperCase()}</span><p>${f.text}</p>`;
}));
$("#resetEthics").addEventListener("click",()=>{
  $$(".ethics-option").forEach(b=>b.classList.remove("selected"));
  $("#ethicsFeedback").innerHTML="<span>YOUR DECISION MATTERS</span><p>Choose an option to reveal questions that could shape your decision. There is no single correct answer.</p>";
});

// Reveal future scenario implications.
$$(".future-more").forEach(btn=>btn.addEventListener("click",()=>{
  const detail=$("#detail-"+btn.dataset.future);
  const isOpen=detail.classList.toggle("open");
  btn.textContent=isOpen?"CLOSE IMPLICATIONS ↑":"EXPLORE IMPLICATIONS ↗";
}));

// Respect reduced-motion preferences for in-page navigation.
if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){
  document.documentElement.style.scrollBehavior="auto";
}

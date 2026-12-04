// PERSONALIZE A CHAVE PIX E O NOME ABAIXO ANTES DE PUBLICAR
const PIX_KEY = "wilyan.al@hotmail.com";
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const $ = id => document.getElementById(id);
const W=360,H=640;
let player, items, score, coins, lives, running, frame, level, spawnTimer, lastTime;
let moveDir=0, pointerDown=false, dragging=false;

function reset(){
  player={x:180,y:555,w:34,h:42};
  items=[];score=0;coins=0;lives=3;frame=0;level=1;spawnTimer=0;running=true;lastTime=0;
  updateHud();$("levelLabel").textContent="FASE 01";
}
function updateHud(){
  $("score").textContent=String(score).padStart(3,"0");
  $("coins").textContent=coins;
  $("lives").textContent="♥ ".repeat(lives).trim()||"—";
}
function rounded(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function drawBackground(){
  ctx.fillStyle="#13243a";ctx.fillRect(0,0,W,H);
  ctx.fillStyle="#1b304b";for(let y=0;y<H;y+=48){ctx.fillRect(0,y,W,1)}
  ctx.fillStyle="#203a58";for(let x=20;x<W;x+=64){ctx.fillRect(x,0,1,H)}
  // faixa de rua
  ctx.fillStyle="#26364b";ctx.fillRect(22,0,316,H);
  ctx.strokeStyle="#53657a";ctx.setLineDash([18,18]);ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(180,0);ctx.lineTo(180,H);ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle="#314a67";ctx.font="bold 10px system-ui";ctx.fillText("SOBREVIVA AO ANIVERSÁRIO",72,25);
}
function drawPlayer(){
  // personagem: vigilante/desenvolvedor
  rounded(player.x-17,player.y-18,34,38,8,"#2787ff");
  rounded(player.x-12,player.y-27,24,19,7,"#f0bd91");
  rounded(player.x-13,player.y-30,26,9,4,"#17243a");
  ctx.fillStyle="#101827";ctx.fillRect(player.x-8,player.y-20,16,4);
  ctx.fillStyle="#fff";ctx.font="bold 8px system-ui";ctx.textAlign="center";ctx.fillText("WL",player.x,player.y+5);
  ctx.font="18px sans-serif";ctx.fillText("👟",player.x,player.y+31);ctx.textAlign="left";
}
function drawItem(o){
  ctx.textAlign="center";ctx.font="25px sans-serif";ctx.fillText(o.type==="coin"?"🪙":o.type==="bug"?"🐛":o.type==="bill"?"🧾":o.type==="car"?"🚗":"🔧",o.x,o.y);
  ctx.textAlign="left";
}
function spawn(){
  const r=Math.random(), type=r<.25?"coin":r<.48?"bug":r<.73?"bill":r<.9?"tool":"car";
  items.push({x:38+Math.random()*284,y:-25,type,speed:2.2+Math.random()*1.7+level*.25});
}
function hit(a,b){return Math.abs(a.x-b.x)<25 && Math.abs(a.y-b.y)<25}
function finish(){
  running=false;
  $("endText").textContent=`Você fez ${score} pontos e juntou ${coins} moedas. Os bugs foram derrotados. Os boletos continuam, mas hoje é dia de festa!`;
  $("pixKey").textContent=PIX_KEY;
  $("endOverlay").classList.remove("hidden");
}
function gameOver(){finish()}
function update(dt){
  frame++;
  if(moveDir)player.x+=moveDir*4.2*(dt/16.67);
  player.x=Math.max(25,Math.min(W-25,player.x));
  spawnTimer+=dt;if(spawnTimer>Math.max(330,720-level*55)){spawn();spawnTimer=0}
  for(let i=items.length-1;i>=0;i--){
    const o=items[i];o.y+=o.speed*(dt/16.67);
    if(hit(player,o)){
      if(o.type==="coin"){coins++;score+=25}
      else {lives--;score+=5}
      items.splice(i,1);updateHud();
      if(lives<=0){gameOver();return}
    }else if(o.y>H+30){items.splice(i,1);if(o.type==="coin"){}else score+=3}
  }
  score+=1;
  if(score>0&&score%350===0&&level<3){level++;$("levelLabel").textContent=`FASE 0${level}`}
  updateHud();
}
function draw(){
  drawBackground();
  items.forEach(drawItem);drawPlayer();
  ctx.fillStyle="#d9e7f8";ctx.font="bold 10px system-ui";ctx.fillText(["FASE 1: TURNO DO VIGILANTE","FASE 2: CAÇA AOS BUGS","FASE 3: PALIO SUSPEITO"][level-1],14,615);
  ctx.fillStyle="#ffd34e";ctx.fillText("PEGUE 🪙  •  DESVIE 🐛 🧾 🚗",14,598);
}
function loop(t){
  if(!running)return;
  const dt=Math.min(40,t-(lastTime||t));lastTime=t;
  update(dt);draw();
  if(running)requestAnimationFrame(loop);
}
function start(){
  $("startOverlay").classList.add("hidden");$("endOverlay").classList.add("hidden");
  reset();draw();requestAnimationFrame(loop);
}
$("startBtn").addEventListener("click",start);
$("againBtn").addEventListener("click",start);
$("copyPix").addEventListener("click",async()=>{
  try{await navigator.clipboard.writeText(PIX_KEY);$("copyStatus").textContent="Chave copiada! Agora é só colar no app do banco."}
  catch(e){$("copyStatus").textContent="Copie a chave manualmente acima."}
});
document.querySelectorAll(".move").forEach(btn=>{
  const dir=Number(btn.dataset.dir);
  btn.addEventListener("pointerdown",e=>{e.preventDefault();moveDir=dir;btn.setPointerCapture(e.pointerId)});
  ["pointerup","pointercancel","lostpointercapture"].forEach(ev=>btn.addEventListener(ev,()=>{if(moveDir===dir)moveDir=0}));
});
canvas.addEventListener("pointerdown",e=>{pointerDown=true;dragging=true;moveToPointer(e)});
canvas.addEventListener("pointermove",e=>{if(pointerDown&&dragging)moveToPointer(e)});
["pointerup","pointercancel","pointerleave"].forEach(ev=>canvas.addEventListener(ev,()=>{pointerDown=false;dragging=false}));
function moveToPointer(e){const r=canvas.getBoundingClientRect();player.x=(e.clientX-r.left)/r.width*W}
$("pixKey").textContent=PIX_KEY;
drawBackground();drawPlayer();

const $ = (id) => document.getElementById(id);
const state = { occasion: "christmas", theme: "midnight", link: "" };
const templates = {
  christmas: {
    warm: "May your Christmas be filled with warmth, laughter and the people who make life beautiful. I hope this season brings you peace, sweet memories and countless reasons to smile. Merry Christmas!",
    romantic: "You make every season brighter, and I’m grateful to have you in my life. May your Christmas be as beautiful, warm and special as the happiness you bring me. Merry Christmas, my love. ❤️",
    funny: "May your Christmas be full of food, laughter, gifts and absolutely no stressful family questions! Eat well, laugh loudly and save me some treats. Merry Christmas! 😂",
    prayerful: "May God’s love surround you this Christmas. May your home be filled with peace, your heart with gratitude and the coming days with favour, good health and renewed hope. Merry Christmas. 🙏",
    professional: "Wishing you and your loved ones a joyful Christmas and a peaceful holiday season. Thank you for being part of this year. May the season bring happiness and renewed success."
  },
  newyear: {
    warm: "As a new year begins, I wish you fresh hope, beautiful opportunities and the courage to chase every good thing your heart desires. May this year bring you more reasons to smile. Happy New Year!",
    romantic: "Another year, another chance to make beautiful memories with you. I’m grateful for every moment we share, and I can’t wait for all that is ahead. Here’s to us. Happy New Year, my love. ❤️",
    funny: "New year, fresh goals, bigger dreams… and hopefully better money management! 😂 May your problems be small, your wins be huge and your food never finish. Happy New Year!",
    prayerful: "May God guide your steps in this new year, bless the work of your hands and fill your days with peace, strength and favour. May every month bring a testimony. Happy New Year. 🙏",
    professional: "Wishing you a successful and fulfilling New Year. May the year ahead bring meaningful progress, rewarding opportunities and continued growth. Thank you for your support."
  }
};
const occasionText = () => state.occasion === "christmas" ? ["A SEASON OF JOY","Merry Christmas","❄️"] : ["A NEW BEGINNING","Happy New Year","🎆"];
function showToast(message){const t=$("toast");t.textContent=message;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2300)}
function render(){
  const [top,title,art]=occasionText();
  $("cardOccasion").textContent=top;$("cardTitle").textContent=title;$("cardArt").textContent=art;
  $("cardTo").textContent="To "+($("toName").value.trim()||"someone special");
  $("cardFrom").innerHTML="With love, <b></b>";$("cardFrom").querySelector("b").textContent=$("fromName").value.trim()||"Your name";
  $("cardMessage").textContent=$("message").value||"May your days be filled with warmth, laughter and the people who make life beautiful. Wishing you a season full of little joys and lovely memories.";
  $("charCount").textContent=$("message").value.length+" / 900";
  $("greetingCard").className="greeting-card "+state.theme;
}
function setOccasion(value){
  state.occasion=value;document.querySelectorAll(".occasion").forEach(b=>b.classList.toggle("active",b.dataset.occasion===value));
  $("message").value="";$("sharePanel").hidden=true;render();
}
function personalise(text){
  const to=$("toName").value.trim(),from=$("fromName").value.trim();
  return text.replace(/\bMerry Christmas\b/g,state.occasion==="christmas"?"Merry Christmas":"Happy New Year")
    .replace(/^/,to?`Dear ${to},\n\n`:"").replace(/!$/,from?`\n\nWith love,\n${from}!`:"!");
}
async function generateWish(){
  const btn=$("generateBtn");btn.disabled=true;btn.textContent="Creating your wish…";
  const payload={occasion:state.occasion,tone:$("tone").value,relationship:$("relationship").value,to:$("toName").value.trim(),from:$("fromName").value.trim()};
  try{
    const res=await fetch("/api/generate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
    if(!res.ok)throw new Error("AI service not configured");
    const data=await res.json();if(!data.message)throw new Error("No message returned");
    $("message").value=data.message;
  }catch(e){
    const base=templates[state.occasion][$("tone").value]||templates[state.occasion].warm;
    $("message").value=personalise(base);
    showToast("Using a ready-made wish. Connect AI to enable AI writing.");
  }
  render();btn.disabled=false;btn.textContent="✦ Generate a wish";
}
function useTemplate(){const base=templates[state.occasion][$("tone").value]||templates[state.occasion].warm;$("message").value=personalise(base);render();showToast("Template added — make it your own!")}
function encodeGreeting(){
  const data={o:state.occasion,t:state.theme,f:$("fromName").value.trim(),n:$("toName").value.trim(),m:$("message").value};
  return location.origin+location.pathname+"?g="+btoa(unescape(encodeURIComponent(JSON.stringify(data)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}
function createLink(){if(!$("message").value.trim()){useTemplate()}state.link=encodeGreeting();$("sharePanel").hidden=false;$("whatsappLink").href="https://wa.me/?text="+encodeURIComponent("I made a greeting for you 💌 "+state.link);$("sharePanel").scrollIntoView({behavior:"smooth",block:"nearest"});showToast("Your greeting link is ready!")}
async function copyLink(){try{await navigator.clipboard.writeText(state.link);showToast("Link copied!")}catch(e){const input=document.createElement("textarea");input.value=state.link;document.body.appendChild(input);input.select();document.execCommand("copy");input.remove();showToast("Link copied!")}}
function loadShared(){
  const q=new URLSearchParams(location.search).get("g");if(!q)return;
  try{const raw=q.replace(/-/g,"+").replace(/_/g,"/");const d=JSON.parse(decodeURIComponent(escape(atob(raw))));if(!["christmas","newyear"].includes(d.o)||typeof d.m!=="string")return;
    state.occasion=d.o;state.theme=["midnight","snow","berry","pine"].includes(d.t)?d.t:"midnight";
    $("fromName").value=d.f||"";$("toName").value=d.n||"";$("message").value=d.m;
    document.querySelectorAll(".occasion").forEach(b=>b.classList.toggle("active",b.dataset.occasion===state.occasion));
    document.querySelectorAll(".swatch").forEach(b=>b.classList.toggle("selected",b.dataset.theme===state.theme));
    $("editorPanel")?.classList.add("shared-view");render();showToast("A greeting was shared with you!");
  }catch(e){console.warn("Could not read greeting link",e)}
}
document.querySelectorAll(".occasion").forEach(b=>b.addEventListener("click",()=>setOccasion(b.dataset.occasion)));
document.querySelectorAll(".swatch").forEach(b=>b.addEventListener("click",()=>{state.theme=b.dataset.theme;document.querySelectorAll(".swatch").forEach(x=>x.classList.toggle("selected",x===b));render()}));
["fromName","toName","message"].forEach(id=>$(id).addEventListener("input",render));
$("generateBtn").addEventListener("click",generateWish);$("templateBtn").addEventListener("click",useTemplate);$("createLinkBtn").addEventListener("click",createLink);$("copyLinkBtn").addEventListener("click",copyLink);
$("emojiBtn").addEventListener("click",()=>{const ta=$("message");ta.value+=(ta.value?" ":"")+"✨";render();ta.focus()});
$("year").textContent=new Date().getFullYear();loadShared();render();

// Seasonal ambience: falling snow for Christmas and animated fireworks for New Year.
(()=>{const canvas=document.getElementById('celebrationCanvas');if(!canvas)return;const ctx=canvas.getContext('2d');let w=0,h=0,rockets=[],sparks=[],last=0;function resize(){w=canvas.width=innerWidth*devicePixelRatio;h=canvas.height=innerHeight*devicePixelRatio}resize();addEventListener('resize',resize);function launch(){rockets.push({x:Math.random()*w,y:h,vx:(Math.random()-.5)*1.5,vy:-(7+Math.random()*5)*devicePixelRatio,life:65})}function burst(x,y){for(let i=0;i<85;i++){let a=Math.PI*2*i/85,s=(1+Math.random()*4)*devicePixelRatio;sparks.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:55+Math.random()*30,max:85,hue:Math.random()*360})}}function frame(t){ctx.clearRect(0,0,w,h);if(document.body.classList.contains('newyear')){if(t-last>700){launch();last=t}rockets.forEach((r,i)=>{r.x+=r.vx;r.y+=r.vy;r.vy+=.08*devicePixelRatio;r.life--;ctx.fillStyle='#fff0a6';ctx.beginPath();ctx.arc(r.x,r.y,3*devicePixelRatio,0,7);ctx.fill();if(r.vy>-.4||r.life<=0){burst(r.x,r.y);rockets.splice(i,1)}});sparks.forEach((p,i)=>{p.x+=p.vx;p.y+=p.vy;p.vx*=.985;p.vy*=.985;p.life--;ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=`hsl(${p.hue},100%,65%)`;ctx.beginPath();ctx.arc(p.x,p.y,2*devicePixelRatio,0,7);ctx.fill();if(p.life<=0)sparks.splice(i,1)});ctx.globalAlpha=1}else{rockets=[];sparks=[]}requestAnimationFrame(frame)}requestAnimationFrame(frame)})();

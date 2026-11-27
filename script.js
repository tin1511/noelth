// ===== CHỈNH Ở ĐÂY =====
const CONFIG = {
  herName: "Anh yêu",
  coverTitle: "Anh yêu vừa nhắn cho em",
  status: "Đang hoạt động", // dòng nhỏ dưới tên
  avatar: "", // link ảnh đại diện, để trống dùng icon
  avatarEmoji: "💗",
  // Chỉ có tin của anh yêu (bên trái). Khi em bấm 💗 sẽ hiện cây thông, ảnh và thư
  messages: [
    {side:"me", text:"Em ơi, anh có điều muốn nói 🥺"},
    {side:"me", text:"Anh làm trang này riêng cho em đó"},
    {side:"me", text:"Cảm ơn em vì đã xuất hiện trong cuộc đời anh"},
    {side:"me", text:"Mỗi ngày có em là một ngày đáng nhớ"},
    {side:"me", text:"Giáng Sinh này anh muốn ở cạnh em 🎄"},
    {side:"me", text:"Anh yêu em nhiều lắm ❤️"}
  ],
  delay: 1300, // thời gian "đang nhập" (ms)
  // Thêm link ảnh hoặc đường dẫn ảnh vào đây. Để trống thì dùng ảnh mẫu.
  photos: [],
  photoCount: 8, // số ảnh mẫu khi photos để trống
  adminPass: "1234", // mật khẩu khung quản lý, để "" nếu không cần
  letterTitle: "Gửi em,",
  letterBody: "Cảm ơn em vì đã ở bên anh.\nGiáng Sinh này, anh chỉ mong được cùng em đón những điều bình yên nhất.\n\nYêu em nhiều lắm ❤️\n— Anh —"
};
// =======================
try{const s=JSON.parse(localStorage.getItem('gift_cfg')||'null');if(s){Object.assign(CONFIG,s.o||{});if(s.m&&s.m.length)CONFIG.messages=s.m.map(t=>({side:'me',text:t}))}}catch(e){}
const chat=document.getElementById('chat');
document.getElementById('herName').textContent=CONFIG.herName;
document.getElementById('cvTitle').textContent=CONFIG.coverTitle;
document.getElementById('status').textContent=CONFIG.status;
document.getElementById('avaEmoji').textContent=CONFIG.avatarEmoji;
if(CONFIG.avatar){const a=document.getElementById('ava');a.style.backgroundImage='url("'+CONFIG.avatar+'")';a.classList.add('img');document.getElementById('avaEmoji').hidden=true}
const pad=n=>String(n).padStart(2,'0');
const now=new Date();
document.getElementById('clock').textContent=pad(now.getHours())+':'+pad(now.getMinutes());
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function add(cls,text){const d=document.createElement('div');d.className=cls;if(text)d.textContent=text;chat.appendChild(d);chat.scrollTop=chat.scrollHeight;return d}
async function play(){
  add('time','Hôm nay '+pad(now.getHours())+':'+pad(now.getMinutes()));
  for(const m of CONFIG.messages){
    if(m.side==='me'){
      const t=add('typing');t.innerHTML='<span></span><span></span><span></span>';
      await sleep(CONFIG.delay);t.remove();
    } else {await sleep(700)}
    add('msg '+m.side,m.text.normalize('NFC'));
    await sleep(500);
  }
  heart.classList.add('pulse');
}
function goFull(){
  const el=document.documentElement,f=el.requestFullscreen||el.webkitRequestFullscreen;
  if(f){try{const p=f.call(el);if(p&&p.catch)p.catch(()=>{})}catch(e){}}
}
['click','touchend'].forEach(ev=>document.addEventListener(ev,goFull,{once:true,capture:true}));
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
document.getElementById('openBtn').onclick=()=>{
  goFull();
  document.getElementById('cover').classList.add('hide');
  setTimeout(play,500);
};
const fx=document.getElementById('fx'),cv=document.getElementById('cv'),ph=document.getElementById('photos'),lt=document.getElementById('letter'),heart=document.getElementById('heart'),inp=document.getElementById('inp');
let raf,timers=[];
function geo(W,H){return{cx:W/2,top:H*.18,bot:H*.62,mw:Math.min(W*.4,150)}}
function treePts(W,H){
  const g=geo(W,H),pts=[];
  for(let i=0;i<650;i++){
    const y=g.top+Math.random()*(g.bot-g.top),k=(y-g.top)/(g.bot-g.top);
    const hw=k*g.mw*(.78+.22*Math.abs(Math.sin(k*3*Math.PI)));
    const x=g.cx+(Math.random()*2-1)*hw,r=Math.random();
    pts.push({tx:x,ty:y,c:r<.08?'#ff4d6d':r<.16?'#ffd166':'hsl('+(120+Math.random()*30)+',70%,'+(35+Math.random()*20)+'%)',s:1+Math.random()*1.4});
  }
  for(let i=0;i<50;i++)pts.push({tx:g.cx+(Math.random()*2-1)*9,ty:g.bot+Math.random()*H*.05,c:'#8b5a2b',s:1.6});
  for(let i=0;i<40;i++){const a=Math.random()*6.28,d=Math.random()*11;pts.push({tx:g.cx+Math.cos(a)*d,ty:g.top-10+Math.sin(a)*d,c:'#ffe066',s:2})}
  return pts;
}
function runTree(W,H){
  cv.width=W;cv.height=H;const ctx=cv.getContext('2d');
  const P=treePts(W,H).map(p=>({...p,x:Math.random()*W,y:Math.random()*H,o:Math.random()*6}));
  cancelAnimationFrame(raf);
  (function f(now){
    ctx.clearRect(0,0,W,H);
    for(const p of P){
      p.x+=(p.tx-p.x)*.035;p.y+=(p.ty-p.y)*.035;
      ctx.globalAlpha=.55+.45*Math.sin(now/300+p.o);
      ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.s,0,6.28);ctx.fill();
    }
    raf=requestAnimationFrame(f);
  })(0);
}
function later(fn,ms){timers.push(setTimeout(fn,ms))}
function start(){
  timers.forEach(clearTimeout);timers=[];
  lt.classList.remove('show');ph.innerHTML='';
  fx.classList.add('on');
  const W=fx.clientWidth,H=fx.clientHeight,g=geo(W,H);
  runTree(W,H);
  const list=CONFIG.photos.length?CONFIG.photos:Array.from({length:CONFIG.photoCount},(_,i)=>null);
  const n=list.length;
  list.forEach((src,i)=>{
    const k=.2+.7*(i+.5)/n,y=g.top+k*(g.bot-g.top),hw=k*g.mw*.55,side=i%2?1:-1;
    const d=document.createElement('div');d.className='ph';
    d.style.left=(g.cx+side*hw-27)+'px';d.style.top=(y-27)+'px';
    if(src)d.style.backgroundImage='url("'+src+'")';
    else{d.style.background='linear-gradient(135deg,hsl('+(i*47%360)+',80%,70%),hsl('+((i*47+60)%360)+',80%,60%))';d.textContent='💗'}
    d.style.transform='translate('+((Math.random()-.5)*W*1.6)+'px,'+((Math.random()-.3)*H)+'px) scale(.2) rotate('+(Math.random()*180-90)+'deg)';
    ph.appendChild(d);
    later(()=>{d.style.opacity=1;d.style.transform='rotate('+((Math.random()-.5)*20)+'deg)'},3000+i*600);
  });
  later(()=>{
    document.getElementById('lt').textContent=CONFIG.letterTitle.normalize('NFC');
    document.getElementById('lb').textContent=CONFIG.letterBody.normalize('NFC');
    lt.classList.add('show');
  },3000+n*600+2800);
}
heart.onclick=start;
inp.addEventListener('keydown',e=>{if(e.key==='Enter')start()});
document.getElementById('lc').onclick=()=>{
  lt.classList.remove('show');fx.classList.remove('on');inp.value='';
  timers.forEach(clearTimeout);timers=[];
  setTimeout(()=>cancelAnimationFrame(raf),900);
};
const adm=document.getElementById('adm'),$=id=>document.getElementById(id);
function fill(){
  $('f_name').value=CONFIG.herName;$('f_cover').value=CONFIG.coverTitle;
  $('f_status').value=CONFIG.status;$('f_emoji').value=CONFIG.avatarEmoji;AV=CONFIG.avatar||'';drawAva();
  $('f_msgs').value=CONFIG.messages.map(m=>m.text).join('\n');
  $('f_lt').value=CONFIG.letterTitle;$('f_lb').value=CONFIG.letterBody;
  PH=CONFIG.photos.slice();draw();
}
function openAdm(){
  adm.classList.add('on');
  const ok=!CONFIG.adminPass;$('lock').hidden=ok;$('form').hidden=!ok;
  if(ok)fill();
}
$('pwb').onclick=()=>{
  if($('pw').value===CONFIG.adminPass){$('lock').hidden=true;$('form').hidden=false;$('pw').value='';fill()}
  else{$('pw').value='';$('pw').placeholder='Sai mật khẩu'}
};
let PH=[],AV='';
function drawAva(){const p=$('avaPrev');p.style.backgroundImage=AV?'url("'+AV+'")':'';p.textContent=AV?'':($('f_emoji').value||'💗')}
$('f_ava').onchange=async e=>{const f=e.target.files[0];if(f){const u=await shrink(f);if(u){AV=u;drawAva()}}e.target.value=''};
$('avaDel').onclick=()=>{AV='';drawAva()};
$('f_emoji').oninput=drawAva;
function draw(){
  const g=$('grid');g.innerHTML='';
  PH.forEach((s,i)=>{
    const d=document.createElement('div');d.style.backgroundImage='url("'+s+'")';
    const x=document.createElement('b');x.textContent='✕';x.onclick=()=>{PH.splice(i,1);draw()};
    d.appendChild(x);g.appendChild(d);
  });
}
function shrink(f){return new Promise(res=>{
  const r=new FileReader();
  r.onload=()=>{const im=new Image();
    im.onload=()=>{const k=Math.min(1,320/Math.max(im.width,im.height)),c=document.createElement('canvas');
      c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);
      c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.82))};
    im.onerror=()=>res(null);im.src=r.result};
  r.onerror=()=>res(null);r.readAsDataURL(f);
})}
$('f_file').onchange=async e=>{for(const f of e.target.files){const u=await shrink(f);if(u)PH.push(u)}e.target.value='';draw()};
const lines=v=>v.split('\n').map(s=>s.trim()).filter(Boolean);
function data(){return{o:{herName:$('f_name').value,coverTitle:$('f_cover').value,status:$('f_status').value,avatarEmoji:$('f_emoji').value||'💗',avatar:AV,letterTitle:$('f_lt').value,letterBody:$('f_lb').value,photos:PH},m:lines($('f_msgs').value)}}
$('sv').onclick=()=>{try{localStorage.setItem('gift_cfg',JSON.stringify(data()))}catch(e){$('sv').textContent='Bộ nhớ đầy, hãy bớt ảnh';return}location.reload()};
$('cp').onclick=async()=>{try{await navigator.clipboard.writeText(JSON.stringify(data(),null,1));$('cp').textContent='Đã sao chép'}catch(e){$('cp').textContent='Không sao chép được'}};
$('rs').onclick=()=>{try{localStorage.removeItem('gift_cfg')}catch(e){}location.reload()};
$('ad_close').onclick=()=>adm.classList.remove('on');
// Phím M
document.addEventListener('keydown',e=>{
  if((e.key==='m'||e.key==='M')&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){
    adm.classList.contains('on')?adm.classList.remove('on'):openAdm();
  }
});
// Vẽ chữ T: một nét ngang rồi một nét dọc đi xuống giữa nét ngang
let strokes=[],cur=null;
const gs=(x,y)=>{cur=[{x,y,t:Date.now()}]};
const gm=(x,y)=>{if(cur)cur.push({x,y,t:Date.now()})};
function ge(){
  if(!cur)return;const s=cur;cur=null;
  if(s.length<3)return;
  const xs=s.map(p=>p.x),ys=s.map(p=>p.y),l=s[s.length-1];
  const b={x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys),sx:s[0].x,sy:s[0].y,ey:l.y,t:l.t};
  strokes.push(b);strokes=strokes.filter(k=>b.t-k.t<2500).slice(-2);
  if(strokes.length<2||adm.classList.contains('on'))return;
  const h=strokes[0],v=strokes[1],hw=h.x1-h.x0,vh=v.y1-v.y0;
  const isH=hw>70&&(h.y1-h.y0)<hw*.4,isV=vh>70&&(v.x1-v.x0)<vh*.4;
  const mid=v.sx>h.x0+hw*.25&&v.sx<h.x1-hw*.25;
  if(isH&&isV&&mid&&v.ey>v.sy&&Math.abs(v.sy-(h.y0+h.y1)/2)<60){strokes=[];openAdm()}
}
document.addEventListener('touchstart',e=>gs(e.touches[0].clientX,e.touches[0].clientY),{passive:true});
document.addEventListener('touchmove',e=>gm(e.touches[0].clientX,e.touches[0].clientY),{passive:true});
document.addEventListener('touchend',ge,{passive:true});
document.addEventListener('mousedown',e=>gs(e.clientX,e.clientY));
document.addEventListener('mousemove',e=>{if(e.buttons)gm(e.clientX,e.clientY)});
document.addEventListener('mouseup',ge);

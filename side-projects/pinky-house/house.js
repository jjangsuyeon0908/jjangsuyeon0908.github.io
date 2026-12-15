const $ = id=>document.getElementById(id);
const stage=$('stage'), scene=$('scene');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const rooms={
 house:['핑크빛 인형의 집','현관을 누르면 집이 펼쳐져요.',[
  ['open','현관 열기',50,74,21,30],['jewel','보석 반짝이기',50,9,14,16],
  ['light','창문 조명',35,48,10,15],['light','창문 조명',65,48,10,15]]],
 open:['펼쳐진 인형의 집','가고 싶은 층을 골라 보세요.',[
  ['desk','3층 다락방',50,28,38,18],['bed','2층 침실',50,50,44,21],
  ['living','1층 거실',50,75,44,24],['house','집 닫기',80,57,11,52]]],
 living:['1층 거실','곰인형, 샹들리에, 벽난로를 눌러 보세요.',[
  ['bear','곰인형',50,61,11,19],['light','샹들리에',50,15,16,21],
  ['fire','벽난로',20,66,9,15],['cake','딸기 케이크',28,73,10,14]]],
 bed:['2층 침실','옷장과 향수, 침대 옆 오르골을 찾아보세요.',[
  ['closet','옷장',83,50,25,43],['perfume','향수',20,52,8,12],
  ['tune','오르골',63,47,8,14],['light','샹들리에',50,14,14,19]]],
 desk:['3층 다이어리 다락방','다이어리나 스티커를 눌러 오늘의 기록을 남겨 보세요.',[
  ['book','일기 쓰기',46,53,44,44],['book','스티커 붙이기',81,55,17,32],
  ['photo','사진 찍기',11,52,14,23],['light','스탠드',10,26,14,15]]]
};
let room, audio, timer;
function ambience(){
  if(!timer||document.hidden)return;
  const t=audio.currentTime;
  const source=audio.createOscillator(),gain=audio.createGain();
  source.connect(gain).connect(audio.destination);
  const fire=room==='living'&&stage.classList.contains('lit');
  source.type=fire?'triangle':'sine';
  source.frequency.setValueAtTime(fire?130:night?2000:1300,t);
  source.frequency.exponentialRampToValueAtTime(fire?56:night?2400:2100,t+.15);
  gain.gain.setValueAtTime(.0001,t);
  gain.gain.exponentialRampToValueAtTime(fire?.022:.008,t+.04);
  gain.gain.exponentialRampToValueAtTime(.0001,t+.24);
  source.start(t);source.stop(t+.26);
}
setInterval(ambience,3200);
function chime(notes){
  audio ??= new AudioContext();
  audio.resume();
  notes.forEach((note,i)=>{
    const at=audio.currentTime+i*.26, tone=audio.createOscillator(), gain=audio.createGain();
    tone.frequency.value=note;
    gain.gain.setValueAtTime(.055,at);
    gain.gain.exponentialRampToValueAtTime(.0001,at+1.3);
    tone.connect(gain).connect(audio.destination);
    tone.start(at);tone.stop(at+1.35);
  });
}
function music(){
  if(timer){clearInterval(timer);timer=null;audio.suspend();}
  else{
    const play=()=>chime(night?[392,494,587,659,587,494,440,392,330,392,440,494,440,392,330,294]:[523,659,784,988,880,784,659,587,523,659,880,1046,988,784,659,587]);
    play();timer=setInterval(()=>{if(!document.hidden)play();},4800);
  }
  syncMusic();
}
function syncMusic(){
  document.querySelectorAll('[data-action=music]').forEach(b=>b.setAttribute('aria-pressed',String(!!timer)));
}
function burst(x,y,symbol){
  for(let i=0;i<12;i++){
    const dot=document.createElement('span');
    dot.className='particle';dot.textContent=symbol;
    dot.style.left=x+'%';dot.style.top=y+'%';
    stage.append(dot);
    const move=reduced.matches?'none':'translate('+(Math.random()*180-90)+'px,-'+(45+Math.random()*130)+'px)';
    dot.animate([{opacity:1},{transform:move,opacity:0}],{duration:900,delay:i*25,fill:'both'}).onfinish=()=>dot.remove();
  }
}
function button(id,label){
  const b=document.createElement('button');
  b.dataset.action=id;b.setAttribute('aria-label',label);
  return b;
}
function enter(next){
  const previous=room;
  transition(previous,next);
  room=next;
  const [name,hint,targets]=rooms[room];
  stage.className='';stage.dataset.room=room;
  scene.src='images/'+room+'.webp';scene.alt=name;
  document.body.style.setProperty('--bg','url("'+scene.src+'")');
  $('hint').textContent=hint;
  $('spots').replaceChildren();$('actions').replaceChildren();
  const back=room==='house'?'open':room==='open'?'living':'open';
  const areas=[...targets,['house','처음으로',11,7,22,14],['music','배경 음악',92,6,4,7],
    ['help','도움말',96.5,6,4,7],[back,room==='house'?'집 펼치기':room==='open'?'거실로':'집으로',8,91,16,13]];
  areas.forEach(([id,label,x,y,w,h],i)=>{
    const b=button(id,label);
    const corner=i>=targets.length;
    b.className='hot '+(corner?'corner':'spark');
    Object.assign(b.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});
    if(!corner) b.dataset.label=label;
    if(id==='bear') b.innerHTML='<img class="bear" src="images/bear.webp" alt="">';
    if(id==='closet') b.innerHTML='<i></i><i></i>';
    if(room==='house'&&id==='open'&&!corner)b.innerHTML='<span class="door"><i></i><i></i></span>';
    $('spots').append(b);
    if((!corner||label==='집으로')&&!$('actions').querySelector('[data-action="'+id+'"]')){
      const quick=button(id,label);quick.textContent=label;$('actions').append(quick);
    }
  });
  syncMusic();
  arrive();
  if(previous)stage.focus({preventScroll:true});
}
document.querySelectorAll('.mobile button').forEach(b=>b.setAttribute('aria-label',b.dataset.action==='help'?'도움말':'배경 음악'));
document.querySelector('main').onclick=e=>{
  const target=e.target.closest('button');
  if(target)activate(target.dataset.action);
};
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||document.querySelector('dialog[open]'))return;
  if(stage.classList.contains('help'))stage.classList.remove('help');
  else if(room!=='house')enter(room==='open'?'house':'open');
});



const actor=$('actor'), doll=$('rosy').firstElementChild;
const names=['핑크 트위드','라벤더 파티','리본 파자마','화이트 레이스','데님'];
const controls=['hair','lip','pin'];
let look={dress:0,hair:0,lip:0,pin:0},album=[],night=false,found=[];
try{
  const data=JSON.parse(localStorage.getItem('rosy:home'));
  if(data)({look,album,night,found}=data);
}catch{}
let draft,walk,rest,hideMessage,sequence=0,clicks=0,lastAction='';
function remember(){
  try{localStorage.setItem('rosy:home',JSON.stringify({look,album,night,found}));}
  catch{say('이 브라우저에서는 꾸미기가 저장되지 않아요.');}
}
function say(text){
  clearTimeout(hideMessage);
  $('message').textContent=text;
  hideMessage=setTimeout(()=>$('message').textContent='',2800);
}
function award(icon,text){
  if(icon&&!found.includes(icon)){
    found.push(icon);remember();say(text+' · '+icon+' 스티커 발견!');
  }else say(text);
}
function costume(el,state){
  if(!el.firstChild){
    const tint=document.createElement('i');
    tint.className='tint';el.append(tint);
  }
  el.style.backgroundImage='url(images/look'+state.dress+'.webp)';
  el.dataset.hair=state.hair;
  el.dataset.lip=state.lip;
  el.dataset.pin=state.pin;
}
function fitting(){
  costume($('preview'),draft);
  controls.forEach(k=>$(k).selectedIndex=draft[k]);
  [...$('looks').children].forEach((b,i)=>b.setAttribute('aria-pressed',draft.dress===i));
}
names.forEach((name,i)=>{
  const b=document.createElement('button');
  b.textContent=name;b.onclick=()=>{draft.dress=i;fitting();};
  $('looks').append(b);
});
controls.forEach(k=>$(k).onchange=()=>{draft[k]=$(k).selectedIndex;fitting();});
$('random').onclick=()=>{
  draft.dress=(draft.dress+1+Math.floor(Math.random()*4))%5;
  controls.forEach(k=>draft[k]=Math.floor(Math.random()*3));fitting();
};
$('wear').onclick=()=>{
  look={...draft};costume(doll,look);$('wardrobe').close();
  pose(6);photo();burst(67,46,'♡');
};
$('wardrobe').onclose=()=>stage.classList.add('closed');
function photo(){
  album.unshift({room,look:{...look},night});album=album.slice(0,8);
  remember();
  if(!reduced.matches)scene.animate([{filter:'brightness(1.7)'},{}],350);
  say('다이어리 사진첩에 담았어요 ♡');
}
function lighting(){
  stage.classList.toggle('night',night);
  document.body.classList.toggle('evening',night);
  $('day').textContent=night?'☀ 낮':'☾ 밤';
}
function pose(n){
  if(doll.dataset.pose>=8)costume(doll,look);
  doll.dataset.pose=n;
  if(n>=8){
    doll.style.backgroundImage='url(images/extra.webp)';
    doll.style.backgroundPosition=look.dress*25+'% '+(n===8?0:100)+'%';
  }else doll.style.backgroundPosition=(n%4*100/3)+'% '+(n>=4?100:0)+'%';
  stage.classList.toggle('hug',n===4);
  actor.classList.toggle('seated',n===5);
}
function cancelMotion(){
  sequence++;clearInterval(walk);clearTimeout(rest);
  gsap.killTweensOf(actor);
  actor.style.opacity='1';
  actor.classList.remove('walking','dance');
  doll.style.scale='1 1';
}
function idle(){
  clearTimeout(rest);
  rest=setTimeout(()=>{
    if(!document.querySelector('dialog[open]')&&room!=='house'&&room!=='desk'&&!reduced.matches){
      pose(7);rest=setTimeout(()=>pose(0),2200);
    }
  },22000);
}
function transition(previous,next){
  cancelMotion();
  stage.querySelectorAll('.curtain,.particle,.swing').forEach(n=>n.remove());
  gsap.killTweensOf([scene,$('spots')]);
  gsap.set([scene,$('spots')],{clearProps:'transform,opacity'});
  if(!previous||reduced.matches)return;
  const opening=previous==='house'&&next==='open';
  const door=stage.querySelector('.door');
  if(opening&&door){
    stage.append(door);
    door.classList.add('swing');
    setTimeout(()=>door.remove(),720);
  }
  const focus={living:'50% 76%',bed:'50% 49%',desk:'50% 27%'};
  for(const side of opening?[-1,1]:[0]){
    const old=scene.cloneNode();
    old.removeAttribute('id');old.alt='';old.className='curtain';
    stage.append(old);
    if(side){
      old.style.clipPath=side<0?'inset(0 50% 0 0)':'inset(0 0 0 50%)';
      gsap.to(old,{delay:.44,duration:1.35,transformOrigin:side<0?'26% 50%':'74% 50%',transformPerspective:1300,
        rotationY:-side*93,opacity:0,ease:'power2.inOut',onComplete:()=>old.remove()});
    }else{
      gsap.to(old,{duration:1.05,transformOrigin:focus[next]||'50% 50%',scale:focus[next]?2.45:.74,
        ease:'power2.inOut',opacity:0,onComplete:()=>old.remove()});
    }
  }
  gsap.fromTo(scene,{scale:1.13},{scale:1,duration:1.45,ease:'power2.out'});
  gsap.fromTo($('spots'),{opacity:0},{opacity:1,delay:.5,duration:.5});
}
function arrive(){
  lighting();costume(doll,look);
  $('message').textContent='';
  const x={house:35,open:60,living:70,bed:35,desk:83}[room];

  gsap.set(actor,{left:x+'%',opacity:1});
  if(!reduced.matches)gsap.fromTo(actor,{opacity:0},{opacity:1,duration:.5,delay:room==='open'?1.1:.6});
  stage.classList.toggle('closed',room==='bed');
  pose(room==='desk'?8:room==='house'||room==='open'?1:0);
  if(room==='open'&&!reduced.matches){
    gsap.fromTo(actor,{left:'52%'},{left:'60%',delay:1.05,duration:.9,ease:'power1.inOut'});
  }
  if(room==='open')rest=setTimeout(()=>pose(0),3000);
  else if(room!=='house')idle();
}
function moveTo(x,done){
  cancelMotion();costume(doll,look);
  const from=actor.offsetLeft/stage.clientWidth*100;
  const duration=Math.abs(x-from)/39;
  if(reduced.matches||duration<.1){
    gsap.set(actor,{left:x+'%'});pose(0);done();return;
  }
  actor.classList.add('walking');
  doll.style.scale=x<from?'-1 1':'1 1';
  pose(2);
  walk=setInterval(()=>pose(doll.dataset.pose==='2'?3:2),145);
  gsap.to(actor,{left:x+'%',duration,ease:'sine.inOut',onComplete:()=>{
    clearInterval(walk);actor.classList.remove('walking');doll.style.scale='1 1';
    pose(0);idle();done();
  }});
}
rooms.living[2].push(['tea','차 마시기',39,77,10,12],['sit','소파',63,66,11,15],
 ['rose','꽃병',9,66,12,21],['frame','액자',50,37,19,15],['window','커튼',82,35,12,18]);
rooms.bed[2].push(['sleep','잠들기',45,65,24,16],['mirror','화장대',12,39,12,21],
 ['gift','선물 상자',14,55,7,7],['ribbon','머리 장식',29,43,7,9],['window','커튼',55,34,7,13]);
rooms.desk[2].push(['letter','비밀 편지',78,19,14,14],['star','별빛',51,18,10,12]);
function activate(id){
  if(rooms[id])return enter(id);
  if(id==='music')return music();
  if(id==='help')return stage.classList.toggle('help');
  if(id==='book'){
    cancelMotion();
    costume(doll,look);pose(room==='desk'?8:0);
    if(room!=='desk'||reduced.matches)return openDiary();
    const token=sequence;
    gsap.to(scene,{scale:1.55,transformOrigin:'49% 55%',duration:.68,ease:'power2.inOut',onComplete:()=>{
      if(token===sequence&&!$('book').open)openDiary();
    }});
    return;
  }
  if(id==='photo')return photo();
  if(timer)chime([room==='bed'?784:room==='desk'?988:659]);
  if(id==='light'||id==='window'){
    if(id==='window')stage.classList.toggle('drapes');
    night=!night;lighting();remember();
    if(timer){music();music();}
    award(night?'🌙':null,night?'별이 뜨는 저녁이에요.':'햇살이 들어와요.');return;
  }
  clicks=lastAction===id?clicks+1:1;lastAction=id;
  const target=rooms[room][2].find(a=>a[0]===id);
  const x=target?.[2]??actor.offsetLeft/stage.clientWidth*100,y=target?.[3]??45;
  const destinations={bear:50,sit:59,tea:59,cake:47,rose:21,fire:30,frame:57,closet:65,mirror:25,
    perfume:27,tune:53,sleep:46,gift:23,ribbon:35};
  function act(){
    const icons={bear:'♥',cake:'🍓',perfume:'❀',tune:'♫',rose:'🌸',tea:'♨',wave:'♡',sleep:'☽'};
    burst(x,y,icons[id]||'✦');
    switch(id){
      case 'wave':pose(1);say('안녕! 나는 로지야 ♡');break;
      case 'bear':pose(clicks%3?4:6);if(clicks%3===0)actor.classList.add('dance');award('🧸','포근한 내 친구');break;
      case 'cake':pose(9);award('🍰','딸기 케이크 한 입!');break;
      case 'sit':case 'tea':pose(5);award('☕','잠깐 쉬어 갈까요?');break;
      case 'rose':case 'perfume':pose(7);award('🌹','장미 향기가 가득해요.');break;
      case 'fire':stage.classList.toggle('lit');pose(7);break;
      case 'frame':stage.classList.toggle('picture');break;
      case 'tune':chime([784,988,1175,1046,988,784]);pose(6);actor.classList.add('dance');award('🩰','로지의 작은 무대');break;
      case 'sleep':night=true;lighting();remember();costume(doll,{...look,dress:2});pose(7);award('💤','좋은 꿈 꿔요.');break;
      case 'mirror':case 'ribbon':case 'closet':
        stage.classList.remove('closed');draft={...look};fitting();
        {const token=sequence;setTimeout(()=>{if(token===sequence&&!document.querySelector('dialog[open]'))$('wardrobe').showModal();},reduced.matches?0:480);}
        break;
      case 'gift':pose(6);award('🎁','작은 선물을 찾았어요!');break;
      case 'letter':case 'star':award(night?'💌':'⭐',night?'로지의 편지 · 오늘 네가 있어 집이 더 환했어 ♡':'밤에 다시 찾아오세요.');break;
      case 'jewel':
        if(!reduced.matches)$('sky').animate([{translate:'-60% -40%'},{translate:'40% 45%'}],1100);
        award('💎','왕관의 보석을 찾았어요!');break;
    }
    if(!['house','open'].includes(room)){
      clearTimeout(rest);rest=setTimeout(()=>{actor.classList.remove('dance');costume(doll,look);pose(room==='desk'?8:0);idle();},3800);
    }
  }
  if(id in destinations)moveTo(destinations[id],act);
  else{cancelMotion();act();}
}
stage.addEventListener('click',e=>{
  if(e.target.closest('button')||!['living','bed'].includes(room))return;
  const box=stage.getBoundingClientRect();
  if(e.clientY>box.top+box.height*.75)moveTo(Math.max(14,Math.min(88,(e.clientX-box.left)*100/box.width)),()=>pose(0));
});
stage.onpointermove=e=>{
  if(reduced.matches||e.pointerType!=='mouse')return;
  const r=stage.getBoundingClientRect();
  stage.style.setProperty('--pointer',(e.clientX-r.left)/r.width*100+'%');
  $('rosy').style.rotate=(e.clientX-actor.getBoundingClientRect().left>0?2:-2)+'deg';
};
for(let i=0;i<22;i++){
  const star=document.createElement('i');
  star.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*100+'%;animation-delay:-'+Math.random()*6+'s';
  $('sky').append(star);
}
enter('house');
const assets=['house','open','look'+look.dress,'living','bear'];
let count=0;
const loading=assets.map(async name=>{
  const img=new Image();img.src='images/'+name+'.webp';
  await img.decode();
  count++;$('hearts').textContent='♥ '.repeat(count)+'♡ '.repeat(5-count);
});
Promise.race([Promise.allSettled(loading),new Promise(resolve=>setTimeout(resolve,4500))])
  .then(()=>$('loader').classList.add('ready'));

$('book').addEventListener('close',()=>{
  if(room==='desk')gsap.to(scene,{scale:1,duration:reduced.matches?0:.55});
});
for(const name of ['bed','desk','extra'])new Image().src='images/'+name+'.webp';


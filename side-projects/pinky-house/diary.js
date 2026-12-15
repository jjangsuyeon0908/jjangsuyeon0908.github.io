const book=$('book'),date=$('date'),note=$('note'),layer=$('stickers');
const now=new Date();
date.value=new Date(now-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
// The first nine IDs are permanent to keep older pages readable.
const palette=['🎀','💗','🌷','🍓','✨','🧸','house','living','bed','tape'];
const fonts=['Pretendard','Diary, Hangang','Hangang'];
const papers=['#fffdf9','#ffe3eb','#f2eaff'];
let key,items=[],selected;
function saveDiary(){
  try{
    const data={text:note.value,items,font:$('font').selectedIndex,ink:$('ink').value,paper:$('paper').selectedIndex};
    localStorage.setItem(key,JSON.stringify(data));
    $('status').textContent='이 브라우저에 저장했어요.';
  }catch{
    $('status').textContent='저장 공간을 확인해 주세요.';
  }
}
function decorate(b,item){
  const value=palette[item.id]||item.icon;
  if(item.photo){
    const pic=document.createElement('span');
    pic.className='photo';pic.style.backgroundImage='url(images/'+item.photo.room+'.webp)';
    if(item.photo.night)pic.style.filter='brightness(.8) hue-rotate(-30deg)';
    const figure=document.createElement('i');
    figure.style.backgroundImage='url(images/look'+item.photo.look.dress+'.webp)';
    pic.append(figure);b.append(pic);b.setAttribute('aria-label','로지의 사진');
  }else if(rooms[value]){
    const img=new Image();img.src='images/'+value+'.webp';img.alt=rooms[value][0];img.draggable=false;b.append(img);
  }else if(value==='tape'){
    b.innerHTML='<span class="tape"></span>';b.setAttribute('aria-label','마스킹 테이프');
  }else b.textContent=value;
}
function select(b){
  selected?.classList.remove('selected');selected=b;
  b?.classList.add('selected');$('tools').hidden=!b;
}
function place(b,x,y){
  const item=b.item;
  const r=b.getBoundingClientRect();
  const dx=50*r.width/$('page').clientWidth,dy=50*r.height/$('page').clientHeight;
  item.x=Math.min(100-dx,Math.max(dx,x));item.y=Math.min(100-dy,Math.max(dy,y));
  b.style.left=item.x+'%';b.style.top=item.y+'%';
}
function styleItem(b){
  const item=b.item;
  b.style.transform='translate(-50%,-50%) rotate('+item.angle+'deg) scale('+item.size+')';
  place(b,item.x,item.y);
}
function attach(item){
  item.angle??=-6;item.size??=1;
  const b=document.createElement('button');
  b.item=item;b.className='decal';decorate(b,item);
  b.title='방향키로 이동 · 클릭해서 편집';
  layer.append(b);styleItem(b);
  let start;
  b.onpointerdown=e=>{
    b.setPointerCapture(e.pointerId);select(b);
    start=[e.clientX,e.clientY,item.x,item.y];
  };
  b.onpointermove=e=>{
    if(!start)return;
    place(b,start[2]+100*(e.clientX-start[0])/$('page').clientWidth,start[3]+100*(e.clientY-start[1])/$('page').clientHeight);
  };
  b.onlostpointercapture=()=>{start=null;saveDiary();};
  b.onclick=()=>select(b);
  b.onkeydown=e=>{
    const move={ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,-2],ArrowDown:[0,2]}[e.key];
    if(move){e.preventDefault();place(b,item.x+move[0],item.y+move[1]);saveDiary();}
  };
  return b;
}
for(const action of ['minus','plus','rotate','remove']){
  $(action).onclick=()=>{
    if(!selected)return;
    const item=selected.item;
    if(action==='remove'){
      items=items.filter(s=>s!==item);selected.remove();select(null);
    }else{
      if(action==='rotate')item.angle+=15;
      else item.size=Math.min(2,Math.max(.5,item.size+(action==='plus'?.2:-.2)));
      styleItem(selected);
    }
    saveDiary();
  };
}
function add(data){
  const item={...data,x:20+items.length%4*20,y:72-Math.floor(items.length/4)%4*17};
  items.push(item);select(attach(item));saveDiary();
}
function appearance(){
  note.style.color=$('ink').value;
  note.style.fontFamily=fonts[$('font').selectedIndex];
  $('page').style.backgroundColor=papers[$('paper').selectedIndex];
}
function loadDiary(){
  if(!date.value){date.value=key.slice(-10);return;}
  key='pinky:v1:'+date.value;
  $('status').textContent='이 기기에 자동 저장';
  let data;
  try{data=JSON.parse(localStorage.getItem(key));}catch{$('status').textContent='저장된 일기를 읽지 못했어요.';}
  $('font').selectedIndex=data?.font||0;$('paper').selectedIndex=data?.paper||0;$('ink').value=data?.ink||'#98294c';
  appearance();select(null);
  note.value=data?.text||'';items=data?.items||[];
  layer.replaceChildren();items.forEach(attach);
}
function openDiary(){
  book.showModal();loadDiary();
  $('palette').replaceChildren();
  const choices=[...album.map(photo=>({photo})),...palette.map((_,id)=>({id})),...found.filter(i=>!palette.includes(i)).map(icon=>({icon}))];
  for(const item of choices){
    const b=document.createElement('button');decorate(b,item);
    b.onclick=()=>add(item);$('palette').append(b);
  }
  book.scrollTop=0;
}
for(const id of ['font','ink','paper'])$(id).oninput=()=>{appearance();saveDiary();};
date.onchange=loadDiary;
note.oninput=saveDiary;
note.onfocus=()=>select(null);
$('save').onclick=saveDiary;
$('close').onclick=()=>book.close();
$('download').onclick=async()=>{
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  const w=note.clientWidth,h=note.clientHeight;
  const lines=[];
  const font='16px '+note.style.fontFamily;
  ctx.font=font;
  for(const para of note.value.split('\n')){
    let line='';
    for(const ch of para){
      if(ctx.measureText(line+ch).width>w-32){lines.push(line);line='';}
      line+=ch;
    }
    lines.push(line);
  }
  const height=Math.max(h,lines.length*26+40);
  canvas.width=w*2;canvas.height=(height+48)*2;ctx.scale(2,2);
  ctx.fillStyle=$('page').style.backgroundColor;ctx.fillRect(0,0,w,height+48);
  ctx.fillStyle='#9f3259';ctx.font='24px Diary';ctx.fillText('Dear Diary    '+date.value,16,32);ctx.translate(0,48);
  ctx.fillStyle='#f0c0cf';
  for(let i=8;i<w;i+=16)for(let j=8;j<height;j+=16)ctx.fillRect(i,j,1,1);
  ctx.fillStyle=note.style.color;ctx.font=font;
  lines.forEach((line,i)=>ctx.fillText(line,16,34+i*26));
  const img=async name=>{const image=new Image();image.src='images/'+name+'.webp';await image.decode();return image;};
  try{
    for(const item of items){
      ctx.save();ctx.translate(w*item.x/100,h*item.y/100);ctx.rotate(item.angle*Math.PI/180);ctx.scale(item.size,item.size);
      const value=palette[item.id]||item.icon;
      if(item.photo||rooms[value]){
        ctx.fillStyle='white';ctx.fillRect(-44,-29,88,62);
        if(item.photo?.night)ctx.filter='brightness(.8) hue-rotate(-30deg)';
        ctx.drawImage(await img(item.photo?.room||value),-40,-25,80,50);
        if(item.photo)ctx.drawImage(await img('look'+item.photo.look.dress),0,0,384,512,-18,-24,36,48);
      }else if(value==='tape'){
        ctx.fillStyle='#ffafc0';ctx.fillRect(-34,-10,68,20);
        ctx.fillStyle='#fff1da';for(let i=-30;i<30;i+=12)ctx.fillRect(i,-10,6,20);
      }else{ctx.font='36px sans-serif';ctx.textAlign='center';ctx.fillText(value,0,12);}
      ctx.restore();
    }
    const a=document.createElement('a');a.href=canvas.toDataURL();a.download='Pinky-'+date.value+'.png';a.click();
  }catch{$('status').textContent='사진 포함 저장은 웹 주소에서 이용해 주세요.';}
};

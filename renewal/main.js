const menu = document.querySelector('header button');
const nav = document.querySelector('nav');
function toggleMenu(open){
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open',open);
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click', e => {
  if(!menu.contains(e.target)) toggleMenu(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && nav.classList.contains('open')){
    toggleMenu(false);
    menu.focus();
  }
});

const ribbon = createRibbon(document.querySelector('canvas'));
let progress = 0;
ribbon.draw(progress);
window.addEventListener('resize',()=>{
  ribbon.resize();
  ribbon.draw(progress);
  toggleMenu(false);
});
const header = document.querySelector('header');
const sections = [...document.querySelectorAll('main > section')];
const contact = document.querySelector('#contact');
const links = [...nav.querySelectorAll('a[href^="#"]')];
let currentSection;
const email = document.querySelector('#email');
const statusText = document.querySelector('.mail [role=status]');
let statusTimer;
document.querySelector('#copy').onclick = async ()=>{
  clearTimeout(statusTimer);
  try {
    await navigator.clipboard.writeText(email.textContent);
    statusText.textContent='이메일 주소를 복사했습니다.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(email);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    statusText.textContent='선택된 이메일 주소를 직접 복사해 주세요.';
  }
  statusTimer=setTimeout(()=>{statusText.textContent='';},4000);
};
const skills = document.querySelector('#skills');
const historyItems = [...document.querySelectorAll('.history li')];
const reel = document.querySelector('.year div');
const track = document.querySelector('.track');
const meter = document.querySelector('.meter');
for(const item of historyItems){
  const year = document.createElement('span');
  year.textContent = item.querySelector('time').textContent;
  reel.append(year);
}
function updateHeader(){
  const middle = header.offsetHeight / 2;
  const active = sections.filter(section=>section.getBoundingClientRect().top<=middle).pop();
  const top = contact.getBoundingClientRect().top;
  if(top<innerHeight*1.1){
    const ratio=Math.max(0,Math.min(1,(top/innerHeight-.25)/.75));
    contact.style.setProperty('--inset',ratio*12+'%');
  }
  if(active===currentSection) return;
  currentSection=active;
  header.classList.toggle('light',['about','experience','archive'].includes(active?.id));
  header.classList.toggle('ending',active?.id==='contact');
  links.forEach(link=>{
    if(link.hash==='#'+active?.id) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
updateHeader();
window.addEventListener('scroll',updateHeader,{passive:true});
window.addEventListener('resize',updateHeader);
if(window.gsap && window.ScrollTrigger){
  gsap.registerPlugin(ScrollTrigger);
  document.body.classList.add('motion');
  ScrollTrigger.matchMedia({
    '(min-width:801px) and (min-height:660px) and (prefers-reduced-motion:no-preference)':()=>{
      const travel = ()=>track.scrollWidth-track.clientWidth;
      const measure = ()=>skills.style.setProperty('--travel',travel()+'px');
      measure();
      ScrollTrigger.addEventListener('refreshInit',measure);
      const renderHistory = ({progress})=>{
        const position = progress*(historyItems.length-1);
        const index = Math.round(position);
        const offset = Math.floor(position);
        const roll = gsap.utils.clamp(0,1,(position-offset-.3)/.4);
        reel.style.transform = 'translateY('+(-100*(offset+roll)/historyItems.length)+'%)';
        historyItems.forEach((item,i)=>{
          item.classList.toggle('active',i===index);
          item.style.setProperty('--fill',gsap.utils.clamp(0,1,position-i)*100+'%');
        });
      };
      ScrollTrigger.create({trigger:'#experience',start:'top top',end:'bottom bottom',
        onUpdate:renderHistory,onRefresh:renderHistory});
      gsap.to(track,{x:()=>-travel(),ease:'none',scrollTrigger:{
        trigger:skills,start:'top top',end:'bottom bottom',scrub:true,invalidateOnRefresh:true,
        onUpdate:({progress})=>meter.style.setProperty('--fill',(25+75*progress)+'%')
      }});
      return ()=>{
        ScrollTrigger.removeEventListener('refreshInit',measure);
        track.style.removeProperty('transform');
        skills.style.removeProperty('--travel');
      };
    },
    '(prefers-reduced-motion: no-preference)':()=>{
      const intro = gsap.from('h1 span,.title em,.role',{duration:.85,y:45,opacity:0,stagger:.09,ease:'power3.out'});
      const title = gsap.timeline({scrollTrigger:{trigger:'.intro',start:'top top',end:'bottom 35%',scrub:true,
        onUpdate:self=>{progress=self.progress;ribbon.draw(progress);}
      }});
      title.to('h1 span:first-child',{x:'-32vw'},0)
        .to('h1 span:last-child',{x:'32vw'},0)
        .to('.title,.stage .bottom,canvas',{opacity:0},.06);
      gsap.from('.statement span',{color:'#757575',stagger:.28,scrollTrigger:{
        trigger:'#about',start:'top 35%',end:'bottom 95%',scrub:true
      }});
      gsap.from('figure img',{scale:1.18,scrollTrigger:{trigger:'#about',start:'top bottom',end:'bottom bottom',scrub:true}});
      return ()=>{intro.progress(1);progress=0;ribbon.draw(0);};
    },
    '(min-width:801px) and (pointer:fine) and (prefers-reduced-motion:no-preference)':()=>{
      if(!window.Lenis) return;
      const lenis = new Lenis({anchors:true,lerp:.13});
      const modal = document.querySelector('dialog');
      const syncModal = ()=>modal.open ? lenis.stop() : lenis.start();
      const observer = new MutationObserver(syncModal);
      observer.observe(modal,{attributes:true,attributeFilter:['open']});
      syncModal();
      const tick = time=>lenis.raf(time*1000);
      lenis.on('scroll',ScrollTrigger.update);
      gsap.ticker.add(tick);
      return ()=>{observer.disconnect();gsap.ticker.remove(tick);lenis.destroy();};
    }
  });
  document.fonts.ready.then(()=>{ScrollTrigger.refresh();updateHeader();});
}

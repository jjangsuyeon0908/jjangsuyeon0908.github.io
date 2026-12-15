(()=>{
  const assetBase = new URL('.',document.currentScript.src);
  const works = document.querySelector('#works');
  const deck = works.querySelector('.deck');
  const modal = document.querySelector('dialog');
  const filters = document.querySelector('.filters');
  const rows = document.querySelector('.rows');
  const list = projects.filter(p=>p.published===true);
  const featured = list.filter(p=>p.featured);
  const number = n=>String(n).padStart(2,'0');
  const label = p=>p.demo ? 'DEMO · 디자인 예시' : [p.year,p.role].filter(Boolean).join(' · ');

  function element(tag,text,cls){
    const node = document.createElement(tag);
    if(cls) node.className = cls;
    if(text) node.textContent = text;
    return node;
  }
  function visual(p){
    const box = element('span',null,'art');
    box.setAttribute('aria-hidden','true');
    if(p.cover){
      const img = element('img');
      img.alt = '';
      img.src = new URL(p.cover,assetBase).href;
      box.append(img);
    }else{
      box.classList.add(p.design || 'forma');
      box.append(element('b',p.title));
    }
    return box;
  }
  function show(p){
    const detail = modal.querySelector('.detail');
    const title = element('h3',p.title);
    title.id = 'detail-title';
    detail.replaceChildren(visual(p),element('div',label(p)),title,element('p',p.summary));
    if(p.skills?.length) detail.append(element('p',p.skills.join(' · ')));
    for(const [name,url] of [['사이트 보기 ↗',p.siteUrl],['데모 보기 ↗',p.demoUrl]]){
      if(!url || !/^(https:\/\/|projects\/|\.\.\/side-projects\/)/.test(url)) continue;
      const link = element('a',name);
      link.href=new URL(url,assetBase).href;
      link.target='_blank';
      link.rel='noopener';
      detail.append(link);
    }
    modal.showModal();
    modal.scrollTop=0;
  }
  modal.addEventListener('click',e=>{if(e.target===modal) modal.close();});
  featured.forEach((p,i)=>{
    const slide = element('button',null,'slide');
    const caption = element('span',null,'caption');
    caption.append(element('span',number(i+1)+' / '+number(featured.length)),element('b',p.title),
      element('span',label(p)),element('span','상세 보기 ↗'));
    slide.append(visual(p),caption);
    slide.onclick=()=>show(p);
    deck.append(slide);
  });
  if(!featured.length) deck.append(element('p','대표 작업물을 준비하고 있습니다.'));
  function render(category){
    const items = list.filter(p=>!category || p.category===category)
      .sort((a,b)=>(b.year||0)-(a.year||0));
    filters.querySelectorAll('button').forEach(btn=>btn.setAttribute('aria-pressed',btn.value===category));
    document.querySelector('#archive output').textContent=items.length+'개 프로젝트';
    rows.replaceChildren();
    items.forEach((p,i)=>{
      const row = element('button',null,'row');
      row.append(element('span',number(i+1)),visual(p),element('b',p.title),
        element('span',p.category),element('span',p.demo?'DEMO':String(p.year)),element('span','↗'));
      row.onclick=()=>show(p);
      rows.append(row);
    });
  }
  for(const category of ['',...new Set(list.map(p=>p.category))]){
    const filter=element('button',category||'All');
    filter.value=category;
    filter.onclick=()=>{render(category);window.ScrollTrigger?.refresh();};
    filters.append(filter);
  }
  render('');
  if(featured.length<2 || !window.ScrollTrigger) return;
  ScrollTrigger.matchMedia({
    '(min-width:801px) and (min-height:660px) and (prefers-reduced-motion:no-preference)':()=>{
      const slides = [...deck.children];
      works.classList.add('stack');
      works.style.height = (100+100*(slides.length-1))+'vh';
      function paint({progress}){
        const step=progress*(slides.length-1);
        slides.forEach((slide,i)=>{
          const left=Math.max(0,Math.min(1,(i-step-.15)/.7));
          const scale=1-.07*Math.max(0,Math.min(1,step-i));
          slide.style.transform='translateY('+(left*101)+'%) scale('+scale+')';
          slide.inert=i!==Math.round(step);
        });
      }
      ScrollTrigger.create({trigger:works,start:'top top',end:'bottom bottom',onUpdate:paint,onRefresh:paint});
      return ()=>{
        works.classList.remove('stack');
        works.style.height='';
        slides.forEach(slide=>{slide.style.transform='';slide.inert=false;});
      };
    }
  });
})();

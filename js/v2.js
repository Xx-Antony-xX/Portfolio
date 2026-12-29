/* Antony Deepak Raj — Portfolio v2 motion (GSAP 3 + ScrollTrigger) */
(function(){
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const page = document.body.dataset.page;
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- split helpers ---------- */
  function splitChars(el){
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3){
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)){ frag.append(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.style.display='inline-block'; w.style.whiteSpace='nowrap';
            [...part].forEach(c => { const s=document.createElement('span'); s.className='ch'; s.textContent=c; w.append(s); });
            frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el); el.classList.add('split'); return $$('.ch', el);
  }
  function splitWords(el){
    const words = el.textContent.trim().split(/\s+/);
    el.textContent='';
    words.forEach((w,i)=>{ const s=document.createElement('span'); s.className='w'; s.textContent=w; el.append(s); if(i<words.length-1) el.append(' '); });
    return $$('.w', el);
  }

  /* ---------- cursor ---------- */
  if (FINE && !RM){
    const dot=$('#cursor'), ring=$('#ring');
    if (dot && ring){
      gsap.set([dot,ring],{xPercent:-50,yPercent:-50});
      const dx=gsap.quickTo(dot,'x',{duration:.12,ease:'power3'}), dy=gsap.quickTo(dot,'y',{duration:.12,ease:'power3'});
      const rx=gsap.quickTo(ring,'x',{duration:.5,ease:'power3'}), ry=gsap.quickTo(ring,'y',{duration:.5,ease:'power3'});
      window.addEventListener('mousemove',e=>{ dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); });
      $$('a,button,.svc,.proj').forEach(el=>{
        el.addEventListener('mouseenter',()=>{
          const label=el.dataset.cursor;
          if (label){ ring.textContent=label; ring.classList.add('big'); gsap.to(ring,{width:84,height:84,duration:.4,ease:'expo.out'}); gsap.to(dot,{scale:0,duration:.2}); }
          else gsap.to(ring,{width:60,height:60,duration:.4,ease:'expo.out'});
        });
        el.addEventListener('mouseleave',()=>{ ring.textContent=''; ring.classList.remove('big'); gsap.to(ring,{width:40,height:40,duration:.4,ease:'expo.out'}); gsap.to(dot,{scale:1,duration:.2}); });
      });
    }
  } else { $$('#cursor,#ring').forEach(e=>e && e.remove()); }

  /* ---------- magnetic ---------- */
  if (FINE && !RM){
    $$('.magnetic').forEach(el=>{
      const xTo=gsap.quickTo(el,'x',{duration:.6,ease:'elastic.out(1,.4)'}), yTo=gsap.quickTo(el,'y',{duration:.6,ease:'elastic.out(1,.4)'});
      el.addEventListener('mousemove',e=>{ const r=el.getBoundingClientRect(); xTo((e.clientX-r.left-r.width/2)*.35); yTo((e.clientY-r.top-r.height/2)*.35); });
      el.addEventListener('mouseleave',()=>{ xTo(0); yTo(0); });
    });
  }

  /* ---------- nav hide/show, progress, mobile menu ---------- */
  const nav=$('#nav');
  if (nav){
    ScrollTrigger.create({start:0,end:'max',onUpdate:self=>{ if (self.scroll()<120) nav.classList.remove('hide'); else if(!document.querySelector('.mobile-menu.open')) nav.classList.toggle('hide', self.direction===1); }});
  }
  if ($('#progress')) gsap.to('#progress',{scaleX:1,ease:'none',scrollTrigger:{start:0,end:'max',scrub:.3}});
  const menuBtn=$('#menuBtn'), menu=$('#mobileMenu');
  if (menuBtn && menu){
    let open=false;
    const toggle=()=>{ open=!open; menu.classList.toggle('open',open); if(nav) nav.classList.remove('hide'); document.body.style.overflow=open?'hidden':'';
      gsap.to(menu,{clipPath:open?'circle(150% at 100% 0%)':'circle(0% at 100% 0%)',duration:open?.9:.6,ease:'expo.inOut'});
      if (open) gsap.from($$('a',menu),{y:60,opacity:0,stagger:.06,duration:.8,delay:.25,ease:'expo.out'});
      const sp=$$('span',menuBtn); gsap.to(sp[0],{rotate:open?45:0,y:open?3.25:0,duration:.4}); gsap.to(sp[1],{rotate:open?-45:0,y:open?-3.25:0,duration:.4}); };
    menuBtn.addEventListener('click',toggle);
    $$('a',menu).forEach(a=>a.addEventListener('click',()=>open&&toggle()));
  }

  /* ---------- hero field (dot grid that bends round the cursor) ---------- */
  const cv=$('#field');
  if (cv){
    const ctx=cv.getContext('2d'); let W,H,pts=[],mx=-999,my=-999,dpr=Math.min(window.devicePixelRatio||1,2),raf;
    const build=()=>{ W=cv.clientWidth; H=cv.clientHeight; cv.width=W*dpr; cv.height=H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0); pts=[]; const gap=W<700?30:36; for(let y=gap/2;y<H;y+=gap) for(let x=gap/2;x<W;x+=gap) pts.push({x,y,ox:x,oy:y}); };
    const draw=()=>{ ctx.clearRect(0,0,W,H);
      for (const p of pts){ const dx=p.ox-mx, dy=p.oy-my, d=Math.hypot(dx,dy), f=Math.max(0,1-d/180);
        const tx=p.ox+dx/(d||1)*f*28, ty=p.oy+dy/(d||1)*f*28; p.x+=(tx-p.x)*.12; p.y+=(ty-p.y)*.12;
        const a=.10+f*.75; ctx.fillStyle = f>.05 ? `rgba(212,255,58,${a})` : 'rgba(255,255,255,.10)';
        ctx.beginPath(); ctx.arc(p.x,p.y,f>.05?1.6+f*1.4:1.1,0,6.283); ctx.fill(); }
      raf=requestAnimationFrame(draw); };
    build(); window.addEventListener('resize',build);
    cv.parentElement.addEventListener('mousemove',e=>{ const r=cv.getBoundingClientRect(); mx=e.clientX-r.left; my=e.clientY-r.top; });
    cv.parentElement.addEventListener('mouseleave',()=>{ mx=my=-999; });
    if (RM){ draw(); cancelAnimationFrame(raf); }
    else ScrollTrigger.create({trigger:cv.parentElement,start:'top bottom',end:'bottom top',onToggle:s=>{ if(s.isActive){ cancelAnimationFrame(raf); draw(); } else cancelAnimationFrame(raf); }});
  }

  /* ---------- role rotator ---------- */
  const rot=$('#rot');
  if (rot){
    const items=$$('span',rot); let i=0;
    gsap.set(items,{yPercent:110}); gsap.set(items[0],{yPercent:0});
    rot.style.minWidth=Math.max(...items.map(s=>s.offsetWidth))+'px';
    if (!RM) setInterval(()=>{ const a=items[i]; i=(i+1)%items.length; const b=items[i];
      gsap.to(a,{yPercent:-110,duration:.7,ease:'expo.inOut'}); gsap.fromTo(b,{yPercent:110},{yPercent:0,duration:.7,ease:'expo.inOut'}); },2200);
  }

  /* ---------- hero intro ---------- */
  function heroIntro(){
    const tl=gsap.timeline({defaults:{ease:'expo.out'}});
    if (!$('#heroTitle')) return tl;
    tl.from('#heroTitle .line>span',{yPercent:115,rotate:3,duration:1.4,stagger:.12},0)
      .from('.hero-in',{y:30,opacity:0,duration:1.1,stagger:.1},.35)
      .from('#portrait .frame',{clipPath:'inset(100% 0 0 0 round 200px 200px 28px 28px)',duration:1.6,ease:'expo.inOut'},.1)
      .from('#portraitImg',{scale:1.4,duration:2},.1)
      .from('#portrait .name',{opacity:0,y:10,duration:.8},1)
      .from('.chip',{scale:.6,opacity:0,y:30,duration:1,stagger:.12,ease:'back.out(1.8)'},1)
      .from('#nav',{y:-80,opacity:0,duration:1.2},.2)
      .from('.scroll-cue',{opacity:0,duration:1},1.2)
      .from('#field',{opacity:0,duration:2},0);
    return tl;
  }

  /* ---------- preloader ---------- */
  function preload(done){
    const loader=$('#loader');
    if (!loader || RM){ if(loader) loader.remove(); const c=$('#curtain'); if(c) c.remove(); document.body.classList.remove('loading'); done(); return; }
    const o={v:0}, cnt=$('#loaderCount');
    const tl=gsap.timeline();
    tl.from('.loader .top span,.loader .bot span',{y:20,opacity:0,stagger:.08,duration:.6})
      .to(o,{v:100,duration:1.6,ease:'power2.inOut',onUpdate:()=>cnt.textContent=String(Math.round(o.v)).padStart(2,'0')},0)
      .to('#loaderBar',{scaleX:1,duration:1.6,ease:'power2.inOut'},0)
      .to('#curtain',{y:'0%',duration:.7,ease:'expo.inOut'})
      .set(loader,{display:'none'})
      .add(()=>{ document.body.classList.remove('loading'); done(); })
      .to('#curtain',{y:'-100%',duration:.8,ease:'expo.inOut'})
      .set('#curtain',{display:'none'});
  }

  /* ---------- marquees (velocity-reactive) ---------- */
  function marquee(rows){
    rows.forEach(row=>{
      row.innerHTML += row.innerHTML;   // duplicate for a seamless loop
      const dir=+row.dataset.dir||-1;
      const tw=gsap.fromTo(row,{xPercent:dir<0?0:-50},{xPercent:dir<0?-50:0,duration:row.closest('.skills')?46:34,ease:'none',repeat:-1});
      if (!RM) ScrollTrigger.create({start:0,end:'max',onUpdate:self=>{ const v=Math.min(Math.abs(self.getVelocity())/600,4); gsap.to(tw,{timeScale:(self.direction===1?1:-1)*(1+v),duration:.3,overwrite:true}); gsap.to(tw,{timeScale:self.direction===1?1:-1,duration:1.2,delay:.3}); }});
      else tw.pause();
    });
  }

  /* ---------- scroll reveals ---------- */
  function reveals(){
    $$('.reveal-lines').forEach(h=>gsap.from($$('.rl>span',h),{yPercent:110,rotate:2,duration:1.3,stagger:.1,ease:'expo.out',scrollTrigger:{trigger:h,start:'top 85%'}}));
    $$('.sec-label').forEach(l=>gsap.from(l,{x:-30,opacity:0,duration:1,ease:'expo.out',scrollTrigger:{trigger:l,start:'top 90%'}}));
    $$('.count').forEach(c=>{ const to=+c.dataset.to, pre=c.dataset.prefix||''; const o={v:0};
      ScrollTrigger.create({trigger:c,start:'top 88%',once:true,onEnter:()=>gsap.to(o,{v:to,duration:2,ease:'expo.out',onUpdate:()=>c.textContent=pre+Math.round(o.v)})}); });
    gsap.from('.stat',{y:40,opacity:0,stagger:.1,duration:1,ease:'expo.out',scrollTrigger:{trigger:'.stats',start:'top 85%'}});
    // featured
    if ($('#feature')){
      gsap.from('#feature',{y:80,opacity:0,scale:.96,duration:1.3,ease:'expo.out',scrollTrigger:{trigger:'#feature',start:'top 85%'}});
      gsap.from('#feature .kpi',{y:24,opacity:0,stagger:.08,duration:.9,ease:'expo.out',scrollTrigger:{trigger:'#feature .kpis',start:'top 88%'}});
      gsap.fromTo('#dash',{rotateY:-18,rotateX:8,transformPerspective:1200},{rotateY:0,rotateX:0,ease:'none',scrollTrigger:{trigger:'#feature',start:'top bottom',end:'center center',scrub:1}});
    }
    // bento
    gsap.from('.svc',{[innerWidth<=760?'x':'y']:60,opacity:0,stagger:.07,duration:1.1,ease:'expo.out',scrollTrigger:{trigger:'.bento',start:'top 85%'}});
    $$('.svc').forEach(s=>s.addEventListener('mousemove',e=>{ const r=s.getBoundingClientRect(); s.style.setProperty('--mx',(e.clientX-r.left)+'px'); s.style.setProperty('--my',(e.clientY-r.top)+'px'); }));
    // process line
    if ($('#procLine')){ const vert=innerWidth<=760; gsap.to('#procLine',{[vert?'scaleY':'scaleX']:1,ease:'none',scrollTrigger:{trigger:'#process',start:'top 80%',end:'bottom 60%',scrub:1}});
      gsap.from('.step',{y:40,opacity:0,stagger:.15,duration:1,ease:'expo.out',scrollTrigger:{trigger:'#process',start:'top 80%'}});
      gsap.from('.step .b',{scale:0,stagger:.15,duration:.8,ease:'back.out(2)',scrollTrigger:{trigger:'#process',start:'top 80%'}}); }
    // experience
    $$('.xp-item').forEach(x=>gsap.from(x.children,{y:40,opacity:0,stagger:.08,duration:1,ease:'expo.out',scrollTrigger:{trigger:x,start:'top 88%'}}));
    // about words scrub
    const ab=$('#aboutBig');
    if (ab){ const ws=splitWords(ab); gsap.to(ws,{opacity:1,stagger:.1,ease:'none',scrollTrigger:{trigger:ab,start:'top 80%',end:'bottom 45%',scrub:1}}); }
    gsap.from('.pillar',{x:40,opacity:0,stagger:.12,duration:1,ease:'expo.out',scrollTrigger:{trigger:'.pillars',start:'top 85%'}});
    gsap.from('.duo .card',{y:50,opacity:0,stagger:.12,duration:1,ease:'expo.out',scrollTrigger:{trigger:'.duo',start:'top 88%'}});
    // contact
    gsap.from('.mail-btn',{scale:0,rotate:-90,duration:1.4,ease:'elastic.out(1,.6)',scrollTrigger:{trigger:'.contact-grid',start:'top 85%'}});
    gsap.from('.links-list a,form .f,form .btn',{y:30,opacity:0,stagger:.06,duration:1,ease:'expo.out',scrollTrigger:{trigger:'.contact-grid',start:'top 85%'}});
    // footer giant
    const g=$('#giant'); if (g){ const chs=splitChars(g); gsap.from(chs,{yPercent:100,opacity:0,stagger:.03,duration:1.2,ease:'expo.out',scrollTrigger:{trigger:g,start:'top 95%'}}); }
    // hero parallax
    if ($('#portrait')){
      gsap.to('#portraitImg',{yPercent:-12,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
      if (innerWidth>760) $$('.chip').forEach(c=>gsap.to(c,{y:()=>-140*(+c.dataset.depth||1),ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}}));
      else gsap.to('.chip',{y:-14,duration:2.2,ease:'sine.inOut',yoyo:true,repeat:-1,stagger:.6});
      gsap.to('#heroTitle',{yPercent:-18,opacity:.25,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
      if (FINE) $('.hero').addEventListener('mousemove',e=>{ const x=e.clientX/innerWidth-.5, y=e.clientY/innerHeight-.5;
        $$('.chip').forEach(c=>gsap.to(c,{x:x*30*(+c.dataset.depth||1),rotate:x*4,duration:1,ease:'power3.out'}));
        gsap.to('.glow.g1',{x:x*60,y:y*60,duration:1.5,ease:'power3.out'}); });
    }
  }

  /* ---------- featured dashboard bars ---------- */
  function dash(){
    const svg=$('#dashSvg'); if (!svg) return;
    const vals=[108,86,86,108,113,112,108,103,150,181,127,101,243];   // weekly sales per day, Oct average = 100
    const W=440,H=210,base=128, max=260, top=12, bottom=200;
    const y=v=>bottom-(v/max)*(bottom-top);
    const step=W/vals.length, bw=step*.56, g=$('#dashBars');
    vals.forEach((v,i)=>{ const r=document.createElementNS('http://www.w3.org/2000/svg','rect');
      r.setAttribute('x',i*step+(step-bw)/2); r.setAttribute('width',bw); r.setAttribute('rx',5);
      r.setAttribute('y',y(v)); r.setAttribute('height',bottom-y(v)); r.setAttribute('fill',i>=5?'url(#dg)':'rgba(255,255,255,.14)'); g.append(r); });
    const d=vals.map((v,i)=>(i?'L':'M')+(i*step+step/2).toFixed(1)+' '+(y(v)-14).toFixed(1)).join(' ');
    const p=$('#dashLine'); p.setAttribute('d',d);
    const len=p.getTotalLength(); p.style.strokeDasharray=len; p.style.strokeDashoffset=RM?0:len;
    if (RM) return;
    const rects=$$('rect',g);
    gsap.set(rects,{scaleY:0,transformOrigin:'50% 100%'});
    const tl=gsap.timeline({scrollTrigger:{trigger:'#dash',start:'top 80%'}});
    tl.to(rects,{scaleY:1,duration:1.2,stagger:.06,ease:'expo.out'})
      .to(p,{strokeDashoffset:0,duration:1.6,ease:'power2.inOut'},.3)
      .from('#dash .mini',{y:16,opacity:0,stagger:.1,duration:.8,ease:'expo.out'},0);
  }

  /* ---------- horizontal work ---------- */
  function horizontal(){
    const wrap=$('#hscroll'), track=$('#htrack'); if (!wrap) return;
    $$('.mockui .mb i').forEach(i=>gsap.to(i,{width:i.dataset.w+'%',duration:1.4,ease:'expo.out',scrollTrigger:{trigger:i,start:'top 95%'}}));
    const mm=gsap.matchMedia();
    mm.add('(min-width: 901px)',()=>{
      if (RM) return;
      const dist=()=>track.scrollWidth-innerWidth;
      const tw=gsap.to(track,{x:()=>-dist(),ease:'none',scrollTrigger:{trigger:wrap,start:'center center',end:()=>'+='+dist(),pin:'#work',scrub:1,invalidateOnRefresh:true,anticipatePin:1}});
      $$('.proj',track).forEach(c=>{
        gsap.from(c,{opacity:.35,scale:.92,ease:'none',scrollTrigger:{trigger:c,containerAnimation:tw,start:'left right',end:'left 60%',scrub:true}});
        const img=$('img',c); if(img) gsap.fromTo(img,{xPercent:-6},{xPercent:6,ease:'none',scrollTrigger:{trigger:c,containerAnimation:tw,start:'left right',end:'right left',scrub:true}});
      });
    });
    mm.add('(max-width: 900px)',()=>{ if(!RM) gsap.from($$('.proj',track),{x:80,opacity:0,stagger:.1,duration:1.1,ease:'expo.out',scrollTrigger:{trigger:wrap,start:'top 85%'}}); });
    if (FINE && !RM) $$('.proj').forEach(c=>{ const rx=gsap.quickTo(c,'rotationX',{duration:.6}), ry=gsap.quickTo(c,'rotationY',{duration:.6}); gsap.set(c,{transformPerspective:1000});
      c.addEventListener('mousemove',e=>{ const r=c.getBoundingClientRect(); ry(((e.clientX-r.left)/r.width-.5)*6); rx(-((e.clientY-r.top)/r.height-.5)*6); });
      c.addEventListener('mouseleave',()=>{ rx(0); ry(0); }); });
  }

  /* ---------- case-study page ---------- */
  function caseStudy(){
    if (page!=='case') return;
    const tl=gsap.timeline({defaults:{ease:'expo.out'}});
    tl.from('#nav',{y:-80,opacity:0,duration:1.2})
      .from('.cs-hero .kicker',{y:20,opacity:0,duration:1},.1)
      .from('.cs-hero h1 .line>span',{yPercent:115,rotate:3,duration:1.4,stagger:.1},.15)
      .from('.cs-hero .p-lead',{y:30,opacity:0,filter:'blur(8px)',duration:1.2},.5)
      .from('.cs-meta div',{y:20,opacity:0,stagger:.08,duration:1},.6);
    $$('.res').forEach(r=>{ const b=$('b',r); const to=+b.dataset.to, pre=b.dataset.prefix||'', suf=b.dataset.suffix||''; const dec=+(b.dataset.dec||0); const o={v:0};
      gsap.from(r,{y:50,opacity:0,duration:1,ease:'expo.out',scrollTrigger:{trigger:r,start:'top 90%'}});
      ScrollTrigger.create({trigger:r,start:'top 90%',once:true,onEnter:()=>gsap.to(o,{v:to,duration:2,ease:'expo.out',onUpdate:()=>b.textContent=pre+o.v.toFixed(dec)+suf,onComplete:()=>b.textContent=pre+to.toFixed(dec)+suf})}); });
    $$('.move').forEach(m=>gsap.from(m,{x:60,opacity:0,duration:1,ease:'expo.out',scrollTrigger:{trigger:m,start:'top 90%'}}));
    $$('.cs-block h3').forEach(h=>gsap.from(h,{y:30,opacity:0,duration:1,ease:'expo.out',scrollTrigger:{trigger:h,start:'top 88%'}}));
    $$('.mockui .mb i').forEach(i=>gsap.to(i,{width:i.dataset.w+'%',duration:1.4,ease:'expo.out',scrollTrigger:{trigger:i,start:'top 95%'}}));
    // chart switcher
    const DATA=window.CS_DATA||{}; const bars=$('#bars'); const seg=$('#chartSeg');
    if (bars && seg){
      const pb=$('.pb',seg);
      const place=()=>{ const on=$('button.on',seg); gsap.to(pb,{x:on.offsetLeft-4,width:on.offsetWidth,duration:.5,ease:'expo.out'}); };
      const render=(key,first)=>{
        const d=DATA[key]; $('#chartTitle').textContent=d.title; $('#chartSub').textContent=d.sub;
        const max=Math.max(...d.v, d.base||100)*1.12;
        const base=$('.base',bars); base.style.bottom=(34+(bars.clientHeight-34)*(d.base||100)/max)+'px'; $('span',base).textContent=d.baseLabel;
        $$('.bar',bars).forEach(b=>b.remove());
        d.v.forEach((v,i)=>{ const b=document.createElement('div'); b.className='bar'+(d.hi.includes(i)?' hi':'');
          const f=document.createElement('div'); f.className='f'; const t=document.createElement('span'); t.className='v'; t.textContent=d.fmt?d.fmt(v):v;
          const l=document.createElement('span'); l.className='l'; l.textContent=d.l[i]; f.append(t); b.append(f,l); bars.append(b);
          const h=(v/max*100)+'%'; if (RM) f.style.height=h; else gsap.fromTo(f,{height:0},{height:h,duration:1.2,delay:i*.05,ease:'expo.out'}); });
        if (!RM && !first) gsap.from(bars,{opacity:.4,duration:.4});
      };
      $$('button',seg).forEach(b=>b.addEventListener('click',()=>{ $$('button',seg).forEach(x=>x.classList.toggle('on',x===b)); place(); render(b.dataset.k); }));
      requestAnimationFrame(place);
      ScrollTrigger.create({trigger:bars,start:'top 85%',once:true,onEnter:()=>render($('button.on',seg).dataset.k,true)});
      window.addEventListener('resize',place);
    }
    gsap.from('.next-cta',{y:60,opacity:0,scale:.96,duration:1.2,ease:'expo.out',scrollTrigger:{trigger:'.next-cta',start:'top 90%'}});
  }

  /* ---------- swipe dots + mobile action bar ---------- */
  $$('.swipe-dots').forEach(d=>{
    const sc = d.dataset.for==='htrack' ? $('#hscroll') : $('.bento'); if(!sc) return;
    const items = d.dataset.for==='htrack' ? $$('.proj',sc) : $$('.svc',sc);
    items.forEach((_,i)=>{ const b=document.createElement('i'); if(!i) b.className='on'; d.append(b); });
    const dots=$$('i',d);
    sc.addEventListener('scroll',()=>{ const mid=sc.scrollLeft+sc.clientWidth/2; let best=0,bd=1e9;
      items.forEach((it,i)=>{ const c=it.offsetLeft+it.offsetWidth/2; const dd=Math.abs(c-mid); if(dd<bd){bd=dd;best=i;} });
      dots.forEach((x,i)=>x.classList.toggle('on',i===best)); },{passive:true});
  });
  const mbar=$('#mbar');
  if (mbar){
    const show=v=>gsap.to(mbar,{y:v?'0%':'140%',duration:.6,ease:'expo.out',overwrite:true});
    const heroEl=$('.hero')||$('.cs-hero'); const contactEl=$('#contact')||$('.next-cta');
    let pastHero=false, atContact=false; const upd=()=>show(pastHero&&!atContact);
    if (heroEl) ScrollTrigger.create({trigger:heroEl,start:'bottom 70%',onEnter:()=>{pastHero=true;upd();},onLeaveBack:()=>{pastHero=false;upd();}});
    if (contactEl) ScrollTrigger.create({trigger:contactEl,start:'top 85%',onEnter:()=>{atContact=true;upd();},onLeaveBack:()=>{atContact=false;upd();}});
  }

  /* ---------- clock ---------- */
  const clock=$('#clock');
  if (clock){ const tick=()=>clock.textContent=new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Dubai'}); tick(); setInterval(tick,30000); }

  /* ---------- go ---------- */
  marquee($$('.marquee .row')); marquee($$('.skill-row'));
  dash(); horizontal();
  if (RM){ $$('#aboutBig .w').forEach(w=>w.style.opacity=1); }
  if (page==='home'){
    if (!RM) gsap.set('#heroTitle .line>span',{yPercent:115});
    preload(()=>{ gsap.set('#heroTitle .line>span',{yPercent:0}); if(!RM) heroIntro(); reveals(); ScrollTrigger.refresh(); });
  } else { document.body.classList.remove('loading'); if(!RM){ reveals(); caseStudy(); } else caseStudy(); }
  window.addEventListener('load',()=>ScrollTrigger.refresh());
})();

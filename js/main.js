(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGSAP = typeof gsap !== 'undefined';
  const $ = (s, p = document) => p.querySelector(s);
  const $$ = (s, p = document) => [...p.querySelectorAll(s)];

  // Custom cursor and magnetic details
  if (!reduceMotion && window.matchMedia('(pointer:fine)').matches) {
    const dot = $('.cursor-dot');
    const ring = $('.cursor-ring');
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    window.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; if (dot) { dot.style.left = mx + 'px'; dot.style.top = my + 'px'; } });
    const follow = () => { rx += (mx-rx)*.14; ry += (my-ry)*.14; if (ring) { ring.style.left = rx+'px'; ring.style.top = ry+'px'; } requestAnimationFrame(follow); };
    follow();
    $$('a,button,.project-card,.skill-row').forEach(el => {
      el.addEventListener('mouseenter', () => ring?.classList.add('hover'));
      el.addEventListener('mouseleave', () => ring?.classList.remove('hover'));
    });
    $$('.magnetic').forEach(el => {
      el.addEventListener('mousemove', e => { const r=el.getBoundingClientRect(); const x=e.clientX-r.left-r.width/2; const y=e.clientY-r.top-r.height/2; el.style.transform=`translate(${x*.12}px,${y*.12}px)`; });
      el.addEventListener('mouseleave', () => el.style.transform='translate(0,0)');
    });
  }

  // Fullscreen navigation
  const menuButton = $('.menu-toggle');
  const menu = $('.menu-overlay');
  let menuOpen = false;
  const menuTimeline = hasGSAP ? gsap.timeline({ paused:true, defaults:{ ease:'power4.inOut' }, onStart:()=>{menu.style.visibility='visible';menu.setAttribute('aria-hidden','false');menuButton.setAttribute('aria-expanded','true');}, onReverseComplete:()=>{menu.classList.add('is-closing');window.setTimeout(()=>{menu.style.visibility='hidden';menu.classList.remove('is-open','is-closing');menu.setAttribute('aria-hidden','true');menuButton.setAttribute('aria-expanded','false');},620);} }) : null;
  if (menuTimeline) {
    menuTimeline.to(menu,{clipPath:'inset(0% 0% 0% 0%)',duration:.85})
      .from('.menu-overlay-top',{y:20,opacity:0,duration:.45},'-=.35')
      .from('.menu-links a span',{yPercent:110,stagger:.08,duration:.75},'-=.35')
      .from('.menu-links em,.menu-footer',{opacity:0,y:15,stagger:.04,duration:.4},'-=.45')
      .from('.menu-giant',{yPercent:20,opacity:0,duration:1},'-=.8');
  }
  const closeMenu = () => { if (!menuOpen) return; menuOpen=false; menuButton.classList.remove('active'); menuButton.querySelector('.menu-word').textContent='MENU'; if(menuTimeline) menuTimeline.reverse(); else {menu.style.visibility='hidden';menu.style.clipPath='inset(0 0 100% 0)';} };
  menuButton?.addEventListener('click',()=>{ menuOpen=!menuOpen; menuButton.classList.toggle('active',menuOpen); menuButton.querySelector('.menu-word').textContent=menuOpen?'CLOSE':'MENU'; if(menuTimeline){menuOpen?menuTimeline.play():menuTimeline.reverse();}else{menu.style.visibility=menuOpen?'visible':'hidden';menu.style.clipPath=menuOpen?'inset(0)':'inset(0 0 100% 0)';} });
  $$('.menu-links a').forEach(a=>a.addEventListener('click',closeMenu));
  window.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});

  // Lenis smooth scroll, synced to GSAP ScrollTrigger
  let lenis = null;
  if (!reduceMotion && typeof Lenis !== 'undefined') {
    lenis = new Lenis({ duration:1.15, smoothWheel:true, wheelMultiplier:.9, touchMultiplier:1.2 });
    if (hasGSAP && typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(time => lenis.raf(time*1000));
      gsap.ticker.lagSmoothing(0);
    } else { const raf = t => {lenis.raf(t);requestAnimationFrame(raf);}; requestAnimationFrame(raf); }
  } else if (hasGSAP && typeof ScrollTrigger !== 'undefined') gsap.registerPlugin(ScrollTrigger);

  // Preloader and hero entrance
  const preloader = $('.preloader');
  const count = $('.loader-count');
  const loaderLine = $('.loader-line i');
  let progress = 0;
  const loadTimer = setInterval(()=>{
    progress = Math.min(100, progress + Math.ceil(Math.random()*9));
    if(count) count.textContent=String(progress).padStart(2,'0');
    if(loaderLine) loaderLine.style.width=progress+'%';
    if(progress>=100){clearInterval(loadTimer); setTimeout(startExperience,350);}
  },65);
  function startExperience(){
    if (hasGSAP && !reduceMotion) {
      gsap.to(preloader,{yPercent:-100,duration:1.1,ease:'power4.inOut',onComplete:()=>preloader?.remove()});
      gsap.to('.hero-title-word',{y:0,stagger:.12,duration:1.35,ease:'power4.out',delay:.35});
      gsap.from('.hero-kicker,.hero-topline,.hero-bottom,.hero-side-note',{y:25,opacity:0,stagger:.12,duration:.8,ease:'power3.out',delay:.75});
      gsap.from('.hero-orbit',{scale:.5,opacity:0,duration:1.8,ease:'power3.out',delay:.8});
      gsap.from('.hero-grid',{opacity:0,duration:2,delay:.8});
    } else { preloader?.remove(); $$('.hero-title-word').forEach(el=>el.style.transform='translateY(0)'); $$('.reveal-up').forEach(el=>{el.style.opacity=1;el.style.transform='none';}); }
  }
  if(document.readyState==='complete'){} else window.addEventListener('load',()=>{ /* the branded loader completes independently */ });

  // Native reveal for the intro statement; works without GSAP or ScrollTrigger.
  const introWords = $$('.word-reveal');
  if ('IntersectionObserver' in window) {
    const introObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          introObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.35, rootMargin: '0px 0px -8% 0px' });
    introWords.forEach(word => introObserver.observe(word));
  } else {
    introWords.forEach(word => word.classList.add('is-revealed'));
  }

  if (!hasGSAP || reduceMotion || typeof ScrollTrigger === 'undefined') return;

  // Reusable section reveals
  gsap.utils.toArray('.section-top,.intro-label,.intro-foot,.about-copy,.about-stamp,.work-heading,.expertise-heading,.approach-grid h2,.approach-items,.contact-pretitle,.contact-bottom,.resume-heading,.resume-preview-wrap,.resume-note').forEach(el=>{
    gsap.from(el,{y:45,opacity:0,duration:1,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 88%',once:true}});
  });
  gsap.from('.intro-statement',{y:70,opacity:0,duration:1.2,ease:'power3.out',scrollTrigger:{trigger:'.intro-statement',start:'top 80%',once:true}});
  $$('.word-reveal').forEach(el=>gsap.to(el,{clipPath:'inset(0 0% 0 0)',color:'#111',duration:1.1,ease:'power3.inOut',scrollTrigger:{trigger:el,start:'top 82%',end:'top 45%',scrub:1}}));
  gsap.from('.about-title',{yPercent:18,opacity:0,duration:1.3,ease:'power3.out',scrollTrigger:{trigger:'.about-title',start:'top 78%',once:true}});
  gsap.from('.about-line',{scaleX:0,transformOrigin:'left',duration:1.1,scrollTrigger:{trigger:'.about-copy',start:'top 80%',once:true}});

  // Project gallery is an expanding vertical composition (custom Skiper #53 recreation),
  // so it intentionally does not use the previous horizontal pinned track.
  const track = $('.work-track');
  if (track && window.innerWidth <= 700) {
    track.style.width='max-content';
    track.parentElement.style.overflowX='auto';
    track.parentElement.style.scrollSnapType='x mandatory';
    $$('.project-card').forEach(c=>c.style.scrollSnapAlign='start');
  }
  $$('.project-visual').forEach((el,i)=>{
    gsap.from(el,{clipPath:'inset(12% 8% 12% 8%)',scale:.94,duration:1.2,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 88%',once:true}});
  });
  $$('.skill-row').forEach((row,i)=>{
    gsap.from(row,{x:-45,opacity:0,duration:.8,delay:i*.06,ease:'power3.out',scrollTrigger:{trigger:row,start:'top 90%',once:true}});
  });
  gsap.from('.footer-big',{yPercent:35,opacity:0,duration:1.4,ease:'power3.out',scrollTrigger:{trigger:'.footer-big',start:'top 95%',once:true}});
  gsap.to('.hero-orbit',{rotation:90,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1}});
  gsap.to('.hero-grid',{yPercent:18,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1}});
  gsap.to('.intro-vertical',{y:100,ease:'none',scrollTrigger:{trigger:'.intro',start:'top bottom',end:'bottom top',scrub:1}});
  gsap.to('.about-stamp',{rotation:22,ease:'none',scrollTrigger:{trigger:'.about',start:'top bottom',end:'bottom top',scrub:1}});
  gsap.to('.contact-title',{yPercent:-8,ease:'none',scrollTrigger:{trigger:'.contact',start:'top bottom',end:'bottom bottom',scrub:1}});
  ScrollTrigger.refresh();
})();

(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(pointer:fine)').matches;
  const $ = (s, p = document) => p.querySelector(s);
  const $$ = (s, p = document) => [...p.querySelectorAll(s)];
  const hasGSAP = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';

  // #8 Words preloader: rotate through short words while the existing counter runs.
  const word = $('.loader-word');
  if (word && !reduce) {
    const words = ['Curiosity', 'Structure', 'Movement', 'Intention'];
    let index = 0;
    const wordTimer = window.setInterval(() => {
      index = (index + 1) % words.length;
      if (hasGSAP) gsap.fromTo(word, { y: 14, opacity: 0, rotateX: -35 }, { y: 0, opacity: 1, rotateX: 0, duration: .42, ease: 'power3.out' });
      word.textContent = words[index];
    }, 520);
    window.addEventListener('load', () => window.setTimeout(() => clearInterval(wordTimer), 1800), { once: true });
  }

  // #9 Stairs transition: animate six monochrome panels when fullscreen navigation opens.
  const menu = $('.menu-overlay');
  if (menu && !reduce) {
    const observer = new MutationObserver(() => {
      const visible = getComputedStyle(menu).visibility === 'visible';
      menu.classList.toggle('is-open', visible);
      menu.classList.toggle('is-closing', !visible);
    });
    observer.observe(menu, { attributes: true, attributeFilter: ['style'] });
  }

  // #12 Liquid simulation recreation: soft, monochrome moving ink fields on canvas.
  const canvas = $('.liquid-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, frame = 0, raf = 0;
    const blobs = [
      { x: .67, y: .30, r: .19, sx: .00021, sy: .00016, p: .2 },
      { x: .82, y: .64, r: .14, sx: -.00017, sy: .00019, p: 2.1 },
      { x: .48, y: .78, r: .12, sx: .00015, sy: -.00018, p: 4.2 },
      { x: .91, y: .18, r: .09, sx: -.00012, sy: .00013, p: 5.1 }
    ];
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = rect.width; h = rect.height;
      canvas.width = Math.max(1, Math.round(w * dpr)); canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const draw = () => {
      frame++;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'screen';
      blobs.forEach((b, i) => {
        const x = (b.x + Math.sin(frame * b.sx + b.p) * .055) * w;
        const y = (b.y + Math.cos(frame * b.sy + b.p) * .07) * h;
        const radius = b.r * Math.min(w, h) * (1 + Math.sin(frame * .006 + i) * .08);
        const gradient = ctx.createRadialGradient(x, y, radius * .05, x, y, radius);
        gradient.addColorStop(0, 'rgba(255,255,255,.19)');
        gradient.addColorStop(.38, 'rgba(210,210,210,.09)');
        gradient.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = gradient;
        ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalCompositeOperation = 'source-over';
      if (!reduce) raf = requestAnimationFrame(draw);
    };
    resize(); draw();
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else if (!reduce) draw();
    });
  }

  if (!hasGSAP || reduce) return;
  gsap.registerPlugin(ScrollTrigger);

  // #70 Text Reveal Box: copy is uncovered by a travelling monochrome mask.
  $$('.text-reveal-box').forEach((box, i) => {
    gsap.fromTo(box, { clipPath: 'inset(0 0 100% 0)' }, {
      clipPath: 'inset(0 0 0% 0)', duration: 1.05, ease: 'power4.out',
      scrollTrigger: { trigger: box, start: 'top 84%', once: true }, delay: i * .08
    });
    gsap.from(box.children, { y: 42, opacity: 0, duration: .95, ease: 'power3.out',
      scrollTrigger: { trigger: box, start: 'top 84%', once: true }, delay: i * .08 });
  });

  // #29 Siena-style parallax: project artwork scales through a clipped image window.
  $$('.project-visual').forEach((visual, i) => {
    gsap.fromTo(visual, { clipPath: 'inset(13% 10% 13% 10%)', scale: .88 }, {
      clipPath: 'inset(0% 0% 0% 0%)', scale: 1, ease: 'none',
      scrollTrigger: { trigger: visual, start: 'top 92%', end: 'top 35%', scrub: 1 }
    });
    const art = visual.querySelector('.royal-wordmark,.study-circle,.motion-center');
    if (art) gsap.to(art, { yPercent: -18, ease: 'none', scrollTrigger: { trigger: visual, start: 'top bottom', end: 'bottom top', scrub: 1 } });
  });

  // #17 Card stack: pin the motion lab and layer the cards one by one on scroll.
  const lab = $('.lab-grid');
  if (lab && window.innerWidth > 700) {
    const cards = $$('.lab-card', lab);
    gsap.set(cards, { y: (i) => i * 18, rotation: (i) => (i - 1) * 2.2, scale: (i) => 1 - i * .025, transformOrigin: '50% 100%' });
    const stack = gsap.timeline({ scrollTrigger: { trigger: lab, start: 'top 18%', end: '+=1150', scrub: 1, pin: true, anticipatePin: 1 } });
    cards.forEach((card, i) => {
      if (i < cards.length - 1) stack.to(card, { y: -95 - i * 18, rotation: (i % 2 ? 7 : -7), scale: .91, opacity: .35, ease: 'none' }, i * .55);
      if (i > 0) stack.fromTo(card, { y: 150, rotation: 9, scale: .88, opacity: .55 }, { y: i * 7, rotation: 0, scale: 1, opacity: 1, ease: 'none' }, i * .55);
    });
  }

  // #6 Hover Members: skill rows reveal a large typographic identity and follow the pointer.
  $$('.skill-row').forEach(row => {
    row.addEventListener('pointermove', event => {
      if (!fine) return;
      const r = row.getBoundingClientRect();
      row.style.setProperty('--pointer-x', `${event.clientX - r.left}px`);
      row.style.setProperty('--pointer-y', `${event.clientY - r.top}px`);
    });
  });

  // Staggered section entry and gentle image depth for the whole page.
  gsap.utils.toArray('.section-top,.work-heading,.lab-heading,.expertise-heading,.approach-grid,.resume-heading,.resume-download-stage,.faq-layout').forEach(el => {
    gsap.from(el, { y: 55, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
  gsap.to('.hero-sculpture', { yPercent: 25, rotation: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 } });
  gsap.to('.manifesto-object', { scale: 1.18, rotation: -12, ease: 'none', scrollTrigger: { trigger: '.manifesto', start: 'top bottom', end: 'bottom top', scrub: 1 } });
  ScrollTrigger.refresh();
})();

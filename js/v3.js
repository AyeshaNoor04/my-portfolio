(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer:fine)').matches;
  const $ = (s, p = document) => p.querySelector(s);
  const $$ = (s, p = document) => [...p.querySelectorAll(s)];

  // Global scroll progress, independent of animation library availability.
  const progress = $('.scroll-progress i');
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? window.scrollY / max : 0;
    if (progress) progress.style.width = `${Math.min(1, Math.max(0, ratio)) * 100}%`;
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  // The hero sculpture follows the pointer very gently; it never steals cursor control.
  const sculpture = $('.hero-sculpture');
  if (sculpture && finePointer && !reduce) {
    let targetX = 0, targetY = 0, currentX = 0, currentY = 0;
    window.addEventListener('pointermove', event => {
      targetX = (event.clientX / window.innerWidth - .5) * 12;
      targetY = (event.clientY / window.innerHeight - .5) * -12;
    }, { passive: true });
    const renderSculpture = () => {
      currentX += (targetX - currentX) * .045;
      currentY += (targetY - currentY) * .045;
      sculpture.style.setProperty('--tilt-x', `${currentY}deg`);
      sculpture.style.setProperty('--tilt-y', `${currentX}deg`);
      requestAnimationFrame(renderSculpture);
    };
    renderSculpture();
  }

  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined' || reduce) return;
  gsap.registerPlugin(ScrollTrigger);

  // Scroll-led manifesto: type moves at different speeds and the object rotates with progress.
  gsap.from('.manifesto-title > span', {
    yPercent: 115, opacity: 0, stagger: .13, duration: 1.15, ease: 'power4.out',
    scrollTrigger: { trigger: '.manifesto-title', start: 'top 82%', once: true }
  });
  gsap.to('.manifesto-object', {
    yPercent: 24, rotation: 16, ease: 'none',
    scrollTrigger: { trigger: '.manifesto-stage', start: 'top bottom', end: 'bottom top', scrub: 1 }
  });
  gsap.from('.manifesto-note', {
    x: 45, opacity: 0, duration: .9, ease: 'power3.out',
    scrollTrigger: { trigger: '.manifesto-note', start: 'top 88%', once: true }
  });

  // Three motion studies enter with a stagger, then react to hover with a slight lift.
  gsap.from('.lab-card', {
    y: 90, opacity: 0, rotateX: 7, stagger: .16, duration: 1.1, ease: 'power3.out',
    scrollTrigger: { trigger: '.lab-grid', start: 'top 78%', once: true }
  });
  $$('.lab-card').forEach(card => {
    card.addEventListener('pointermove', event => {
      if (!finePointer) return;
      const rect = card.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - .5;
      const py = (event.clientY - rect.top) / rect.height - .5;
      gsap.to(card, { rotateY: px * 3.5, rotateX: py * -3.5, duration: .45, ease: 'power2.out', transformPerspective: 900 });
    });
    card.addEventListener('pointerleave', () => gsap.to(card, { rotateY: 0, rotateX: 0, duration: .7, ease: 'power3.out' }));
  });

  // Dramatic statement section: each line is revealed on scroll.
  gsap.from('.statement-lines p', {
    yPercent: 110, opacity: 0, stagger: .12, duration: 1.1, ease: 'power4.out',
    scrollTrigger: { trigger: '.statement-lines', start: 'top 78%', once: true }
  });
  gsap.to('.statement-asterisk', {
    rotation: 90, ease: 'none',
    scrollTrigger: { trigger: '.statement-break', start: 'top bottom', end: 'bottom top', scrub: 1 }
  });

  // FAQ accordions: keep one answer open at a time for a tidy reading rhythm.
  $$('.faq-item').forEach(item => item.addEventListener('toggle', () => {
    if (!item.open) return;
    $$('.faq-item').forEach(other => { if (other !== item) other.open = false; });
  }));

  gsap.from('.faq-item', {
    y: 28, opacity: 0, stagger: .1, duration: .8, ease: 'power3.out',
    scrollTrigger: { trigger: '.faq-list', start: 'top 82%', once: true }
  });
  ScrollTrigger.refresh();
})();

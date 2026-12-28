(() => {
  const d = document, h = d.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const hasG = !!window.gsap;
  if (hasG && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  h.dataset.theme = localStorage.getItem('koe-theme') || 'dark';
  d.getElementById('theme')?.addEventListener('click', () => {
    const n = h.dataset.theme === 'dark' ? 'light' : 'dark';
    h.dataset.theme = n; localStorage.setItem('koe-theme', n);
  });

  const burger = d.getElementById('burger'), links = d.getElementById('links');
  const setOpen = o => { links.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); };
  burger?.addEventListener('click', () => setOpen(!links.classList.contains('open')));
  links?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));

  const split = el => el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="w"><span>${w}</span></span>`).join(' ');
  d.querySelectorAll('.split,.split-s').forEach(split);

  d.querySelectorAll('a[href$=".html"]').forEach(a => a.addEventListener('click', e => {
    if (a.target === '_blank' || e.metaKey || e.ctrlKey) return;
    e.preventDefault(); d.body.classList.add('leaving');
    setTimeout(() => location.href = a.href, 650);
  }));
  addEventListener('pageshow', () => d.body.classList.remove('leaving'));

  const pre = d.getElementById('preloader');
  addEventListener('load', () => setTimeout(() => pre?.classList.add('gone'), reduce ? 0 : 1100));

  if (hasG && !reduce) {
    gsap.timeline({ delay: 1.2 })
      .from('.hero .w>span', { yPercent: 110, duration: 1, ease: 'power4.out', stagger: .07 })
      .from('.hero .fade', { opacity: 0, y: 24, duration: .9, stagger: .12 }, '-=.5');
    gsap.to('.bean', { y: -28, rotate: 180, duration: 6, repeat: -1, yoyo: true, ease: 'sine.inOut', stagger: 1 });
    gsap.to('.hero-bg', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    d.querySelectorAll('.split-s').forEach(el => gsap.from(el.querySelectorAll('.w>span'), { yPercent: 110, duration: 1, ease: 'power4.out', stagger: .05, scrollTrigger: { trigger: el, start: 'top 85%' } }));
    gsap.utils.toArray('.rv').forEach(el => gsap.from(el, { opacity: 0, y: 50, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));
    gsap.utils.toArray('.stagger').forEach(g => gsap.from(g.children, { opacity: 0, y: 60, duration: .9, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: g, start: 'top 85%' } }));
    gsap.utils.toArray('.clip').forEach(el => gsap.fromTo(el, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.3, ease: 'power4.inOut', scrollTrigger: { trigger: el, start: 'top 85%' } }));
    gsap.utils.toArray('[data-parallax]').forEach(el => gsap.fromTo(el, { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: el.parentElement, scrub: true } }));
    const hs = d.querySelector('.hs');
    if (hs && matchMedia('(min-width: 900px)').matches) {
      const t = hs.querySelector('.hs-track');
      t.style.overflow = 'hidden';
      gsap.to(t, { x: () => -(t.scrollWidth - innerWidth + 80), ease: 'none', scrollTrigger: { trigger: hs, pin: true, scrub: 1, invalidateOnRefresh: true, end: () => '+=' + t.scrollWidth } });
    }
  }

  d.querySelectorAll('[data-count]').forEach(el => {
    const end = +el.dataset.count;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      if (reduce) { el.textContent = end; return; }
      let n = 0;
      const t = setInterval(() => { n = Math.min(end, n + Math.max(1, Math.ceil(end / 40))); el.textContent = n; if (n >= end) clearInterval(t); }, 30);
    });
    io.observe(el);
  });

  const cur = d.getElementById('cursor');
  if (cur && fine && !reduce) {
    cur.classList.add('on');
    addEventListener('mousemove', e => { cur.style.left = e.clientX + 'px'; cur.style.top = e.clientY + 'px'; });
    d.querySelectorAll('a,button,.card').forEach(el => {
      el.addEventListener('mouseenter', () => cur.classList.add('big'));
      el.addEventListener('mouseleave', () => cur.classList.remove('big'));
    });
  }
  if (fine && !reduce) {
    d.querySelectorAll('[data-magnetic]').forEach(el => {
      el.addEventListener('mousemove', e => { const r = el.getBoundingClientRect(); el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .25}px)`; });
      el.addEventListener('mouseleave', () => el.style.transform = '');
    });
    d.querySelectorAll('.card').forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.style.transform = `perspective(900px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg) translateY(-6px)`;
      });
      el.addEventListener('mouseleave', () => el.style.transform = '');
    });
  }

  const tabs = d.querySelectorAll('[data-filter]');
  tabs.forEach(t => t.addEventListener('click', () => {
    tabs.forEach(x => { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); });
    t.classList.add('on'); t.setAttribute('aria-pressed', 'true');
    const f = t.dataset.filter;
    const shown = [...d.querySelectorAll('[data-cat]')].filter(c => {
      c.hidden = !(f === 'all' || c.dataset.cat === f); return !c.hidden;
    });
    if (hasG && !reduce) gsap.fromTo(shown, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .5, stagger: .05, ease: 'power2.out' });
  }));

  const lb = d.getElementById('lightbox');
  if (lb) {
    d.querySelectorAll('[data-full]').forEach(a => a.addEventListener('click', e => {
      e.preventDefault(); lb.querySelector('img').src = a.dataset.full; lb.classList.add('open');
    }));
    lb.addEventListener('click', () => lb.classList.remove('open'));
    addEventListener('keydown', e => { if (e.key === 'Escape') lb.classList.remove('open'); });
  }

  const validate = form => {
    let ok = true;
    form.querySelectorAll('[required]').forEach(i => {
      const bad = !i.value.trim() || (i.type === 'tel' && !/^[+\d\s-]{10,}$/.test(i.value));
      i.classList.toggle('bad', bad); if (bad) ok = false;
    });
    return ok;
  };
  d.getElementById('resForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const f = e.currentTarget;
    if (!validate(f)) return;
    const v = Object.fromEntries(new FormData(f));
    const msg = `Reservation at KOE - The Kafe\nName: ${v.name}\nGuests: ${v.guests}\nDate: ${v.date}\nNote: ${v.message || '-'}`;
    d.getElementById('waBtn').href = `https://wa.me/910000000000?text=${encodeURIComponent(msg)}`;
    f.classList.add('sent');
  });
  d.getElementById('revForm')?.addEventListener('submit', e => {
    e.preventDefault();
    if (validate(e.currentTarget)) e.currentTarget.classList.add('sent');
  });
})();

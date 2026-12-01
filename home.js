/* Manual chapter navigation, with keyboard support and no auto-advancing text. */
(() => {
  const tabs = [...document.querySelectorAll('.approach-tabs [role="tab"]')];
  const panels = [...document.querySelectorAll('.approach-panel')];
  function select(tab, focus = false) {
    tabs.forEach(item => {
      const active = item === tab;
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
    });
    panels.forEach(panel => { panel.hidden = panel.id !== tab.getAttribute('aria-controls'); });
    if (focus) tab.focus();
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next === undefined) return;
      event.preventDefault();
      select(tabs[next], true);
    });
  });
})();

/* These are process illustrations, rather than simulated product screens. */
(() => {
  const scenarios = {
    invoice: { name:'청구서 발행', source:'거래 내역', input:'한 번 기록하고', process:'금액 집계 · 양식 적용', result:'청구서 발행', output:'확인 후 PDF·이메일로', caption:'거래 내역이 청구서와 발송까지 이어집니다.' },
    inventory: { name:'재고 관리', source:'입출고 기록', input:'수량을 입력하면', process:'수량 반영 · 기준 확인', result:'현재 재고', output:'부족 알림·보고서로', caption:'입출고 기록이 재고 확인과 집계로 이어집니다.' },
    reservation: { name:'예약 접수', source:'예약 신청', input:'가능한 시간을 골라', process:'일정 확인 · 중복 방지', result:'예약 확정', output:'예약 내역·안내 발송', caption:'예약 신청이 일정 관리와 안내로 이어집니다.' },
  };
  const buttons = [...document.querySelectorAll('[data-scenario]')];
  const figure = document.querySelector('.workflow-drawing');
  if (!figure) return;
  buttons.forEach(button => button.addEventListener('click', () => {
    const item = scenarios[button.dataset.scenario];
    buttons.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
    for (const [key, value] of Object.entries({ Source:item.source, Input:item.input, Process:item.process, Result:item.result, Output:item.output, Caption:item.caption })) {
      document.getElementById(`workflow${key}`).textContent = value;
    }
    figure.setAttribute('aria-label', `${item.name}의 업무 흐름`);
  }));
})();

/* A horizontal project reel stays native to touchpads and touch screens. */
(() => {
  const reel = document.querySelector('.project-reel');
  if (!reel) return;
  const slides = [...reel.querySelectorAll('.project-slide')];
  const dots = [...document.querySelectorAll('[data-project-index]')];
  const previous = document.querySelector('[data-project-prev]');
  const next = document.querySelector('[data-project-next]');
  const counter = document.getElementById('projectCurrent');
  const total = document.getElementById('projectTotal');
  if (total) total.textContent = String(slides.length).padStart(2, '0');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let pending = false;
  function sync() {
    const position = reel.scrollLeft;
    current = slides.reduce((best, slide, index) =>
      Math.abs(slide.offsetLeft - position) < Math.abs(slides[best].offsetLeft - position) ? index : best, 0);
    dots.forEach((dot, index) => dot.setAttribute('aria-pressed', String(index === current)));
    previous.disabled = current === 0;
    next.disabled = current === slides.length - 1;
    counter.textContent = String(current + 1).padStart(2, '0');
    pending = false;
  }
  function show(index) {
    const target = slides[Math.max(0, Math.min(slides.length - 1, index))];
    reel.scrollTo({ left:target.offsetLeft, behavior:reduced.matches ? 'auto' : 'smooth' });
  }
  previous.addEventListener('click', () => show(current - 1));
  next.addEventListener('click', () => show(current + 1));
  dots.forEach(dot => dot.addEventListener('click', () => show(Number(dot.dataset.projectIndex))));
  reel.addEventListener('keydown', event => {
    if (event.target !== reel) return;
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'Home') show(0);
    else if (event.key === 'End') show(slides.length - 1);
    else show(current + (event.key === 'ArrowRight' ? 1 : -1));
  });
  reel.addEventListener('scroll', () => {
    if (!pending) { pending = true; requestAnimationFrame(sync); }
  }, { passive:true });
  window.addEventListener('resize', () => {
    reel.scrollLeft = slides[current].offsetLeft;
    sync();
  }, { passive:true });
  document.querySelector('.showcase-controls').hidden = false;
  document.querySelector('.showcase-dots').hidden = false;
  sync();
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.closest('.project-slide').classList.add('is-in-view'); observer.unobserve(entry.target); }
    }), { threshold:.3 });
    slides.forEach(slide => observer.observe(slide.querySelector('.project-scene')));
  }
})();

/* Select a principle from the map; every label is real HTML text. */
(() => {
  const buttons = [...document.querySelectorAll('[data-security]')];
  const details = [...document.querySelectorAll('.security-detail')];
  function select(button, focus = false) {
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    details.forEach(detail => { detail.hidden = detail.id !== button.getAttribute('aria-controls'); });
    if (focus) button.focus();
  }
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => select(button));
    button.addEventListener('keydown', event => {
      if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(event.key)) return;
      event.preventDefault();
      const direction = ['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : -1;
      select(buttons[(index + direction + buttons.length) % buttons.length], true);
    });
  });
})();

/* Scroll-driven emphasis: no timers, forced scrolling or auto-advancing copy. */
(() => {
  if (!('IntersectionObserver' in window)) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!reduced.matches) {
    const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); reveal.unobserve(entry.target); }
    }), { threshold:.12, rootMargin:'0px 0px -30px 0px' });
    document.querySelectorAll('[data-reveal]').forEach(element => reveal.observe(element));
    document.documentElement.classList.add('motion-ready');
    // If the preference changes while the page is open, never leave content hidden.
    reduced.addEventListener('change', event => {
      if (event.matches) document.documentElement.classList.remove('motion-ready');
    });
  }
  const stages = [...document.querySelectorAll('[data-journey]')];
  const number = document.getElementById('journeyCurrent');
  const meter = document.querySelector('.journey-meter i');
  if (!stages.length) return;
  const visible = new Set();
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target));
    const active = [...visible].sort((a, b) =>
      Math.abs((a.getBoundingClientRect().top + a.getBoundingClientRect().bottom) / 2 - innerHeight * .45) - Math.abs((b.getBoundingClientRect().top + b.getBoundingClientRect().bottom) / 2 - innerHeight * .45))[0];
    if (!active) return;
    const index = Number(active.dataset.journey);
    stages.forEach(stage => stage.classList.toggle('is-current', stage === active));
    number.textContent = String(index + 1).padStart(2, '0');
    meter.style.transform = `scaleX(${(index + 1) / stages.length})`;
  }, { rootMargin:'-20% 0px -40% 0px', threshold:[0, .15, .35, .6] });
  stages.forEach(stage => observer.observe(stage));
})();

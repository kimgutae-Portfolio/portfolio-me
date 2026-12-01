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

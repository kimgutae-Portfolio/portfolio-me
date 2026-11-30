/* Keep the selected screen and its accessible state in sync. */
(() => {
  const scene = document.getElementById('workflowScene');
  if (!scene) return;
  const buttons = [...document.querySelectorAll('button[data-workflow]')];
  const panels = [...scene.querySelectorAll('[data-workflow-panel]')];
  function select(button) {
    buttons.forEach(item => {
      const active = item === button;
      item.classList.toggle('is-selected', active);
      item.setAttribute('aria-pressed', String(active));
    });
    panels.forEach(panel => {
      const active = panel.dataset.workflowPanel === button.dataset.workflow;
      panel.classList.toggle('is-selected', active);
      panel.setAttribute('aria-hidden', String(!active));
      if (active) panel.querySelector('img').loading = 'eager';
    });
    scene.dataset.selected = button.dataset.workflow;
  }
  buttons.forEach(button => button.addEventListener('click', () => select(button)));
  const selected = buttons.find(button => button.getAttribute('aria-pressed') === 'true');
  if (selected) select(selected);
})();

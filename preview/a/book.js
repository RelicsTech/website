(() => {
  const box = document.querySelector('.side details');
  const summary = box.querySelector('summary');
  const label = summary.querySelector('span');
  const header = document.querySelector('.bar');
  const mobile = matchMedia('(max-width: 899px)');
  const links = [...box.querySelectorAll('.jl a')];
  const sections = links.map(a => document.getElementById(a.hash.slice(1)));
  let current = -1;
  let queued = false;

  function updateChapter() {
    queued = false;
    const edge = header.offsetHeight + summary.offsetHeight + 36;
    let active = 0;
    for (let i = 1; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top > edge) break;
      active = i;
    }
    if (active === current) return;
    current = active;
    links.forEach((a,i) => {
      if (i === active) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
    label.textContent = active ? links[active].textContent : 'Chapters';
    summary.setAttribute('aria-label','Chapters, current section ' + links[active].textContent);
  }
  function queue() {
    if (!queued) requestAnimationFrame(updateChapter);
    queued = true;
  }
  function fit() {
    box.open = !mobile.matches;
    queue();
  }
  fit();
  mobile.addEventListener('change', fit);
  new ResizeObserver(() => {
    document.body.style.setProperty('--header-height',header.offsetHeight + 'px');
    queue();
  }).observe(header);
  new ResizeObserver(queue).observe(document.querySelector('.book .page'));
  addEventListener('scroll', queue, {passive:true});
  addEventListener('resize', queue);
  document.addEventListener('click', e => {
    if (mobile.matches && (!box.contains(e.target) || e.target.closest('a'))) box.open = false;
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && mobile.matches && box.open) {
      box.open = false;
      summary.focus();
    }
  });
})();

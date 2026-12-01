export function initGuideReading() {
  document.querySelector('.guide-print')?.addEventListener('click', () => window.print());
  const outline = document.querySelector<HTMLDetailsElement>('.guide-outline');
  const rail = document.querySelector<HTMLElement>('.guide-sidebar');
  const article = document.querySelector<HTMLElement>('.guide-prose');
  const contents = document.querySelector<HTMLButtonElement>('[data-mobile-contents]');
  const progress = document.querySelector<HTMLElement>('[data-reading-progress]');
  if (!outline || !article || !rail || !contents || !progress) return;
  const mobile = matchMedia('(max-width: 900px)');
  const links = [...outline.querySelectorAll<HTMLAnchorElement>('nav a')];
  const sections = [...article.querySelectorAll<HTMLElement>('.guide-section')];
  let lastActive = '',
    frame = 0;
  const close = () => {
    rail.classList.remove('is-mobile-open');
    contents.setAttribute('aria-expanded', 'false');
  };
  const responsive = () => {
    close();
    outline.open = !mobile.matches;
    update();
  };
  function update() {
    frame = 0;
    const offset =
      (document.querySelector('.site-header')?.getBoundingClientRect().height || 88) + 24;
    const box = article!.getBoundingClientRect();
    const fraction = Math.max(
      0,
      Math.min(1, (offset - box.top) / Math.max(1, box.height - innerHeight + offset)),
    );
    progress!.style.transform = `scaleX(${fraction})`;
    const reading = box.top <= offset && box.bottom > offset;
    contents!.hidden = !mobile.matches || !reading;
    if (!reading) close();
    const active =
      sections.filter((section) => section.getBoundingClientRect().top <= offset + 2).at(-1) ||
      sections[0];
    links.forEach((link) => {
      if (link.hash === '#' + active?.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    if (active && active.id !== lastActive) {
      lastActive = active.id;
      const link = links.find((item) => item.hash === '#' + active.id);
      if (link && !mobile.matches) {
        const item = link.getBoundingClientRect(),
          container = rail!.getBoundingClientRect();
        // Scroll the rail only; scrollIntoView would unexpectedly move the article.
        if (item.top < container.top + 16) rail!.scrollTop += item.top - container.top - 16;
        else if (item.bottom > container.bottom - 16)
          rail!.scrollTop += item.bottom - container.bottom + 16;
      }
    }
  }
  contents.addEventListener('click', () => {
    const open = contents.getAttribute('aria-expanded') !== 'true';
    contents.setAttribute('aria-expanded', String(open));
    rail.classList.toggle('is-mobile-open', open);
    outline.open = true;
    if (open)
      (links.find((link) => link.hasAttribute('aria-current')) || links[0])?.focus({
        preventScroll: true,
      });
  });
  links.forEach((link) =>
    link.addEventListener('click', () => {
      if (mobile.matches) {
        close();
        outline.open = false;
        const target = document.getElementById(link.hash.slice(1));
        target?.setAttribute('tabindex', '-1');
        target?.focus({ preventScroll: true });
      }
    }),
  );
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && rail.classList.contains('is-mobile-open')) {
      close();
      contents.focus();
    }
  });
  document.addEventListener('click', (event) => {
    if (
      event.target instanceof Node &&
      !rail.contains(event.target) &&
      !contents.contains(event.target)
    )
      close();
  });
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule, { passive: true });
  mobile.addEventListener('change', responsive);
  responsive();
}

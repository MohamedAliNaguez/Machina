export {};
const navigation = document.querySelector<HTMLElement>('.product-section-nav');
if (navigation) {
  const links = [...navigation.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')];
  const sections = links
    .map((link) => document.getElementById(link.hash.slice(1)))
    .filter((section): section is HTMLElement => !!section);
  const quote = document.querySelector<HTMLElement>('[data-primary-quote]');
  const bar = document.querySelector<HTMLElement>('[data-mobile-quote]');
  const mobile = matchMedia('(max-width: 759px)');
  let frame = 0;
  function update() {
    frame = 0;
    const offset =
      (document.querySelector('header.site-header')?.getBoundingClientRect().height || 88) + 24;
    const active =
      sections
        .filter((section) => section.getBoundingClientRect().top <= offset + 2)
        .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)
        .at(-1) || sections[0];
    links.forEach((link) => {
      if (link.hash === '#' + active?.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    if (bar && quote) {
      const show =
        mobile.matches &&
        quote.getBoundingClientRect().bottom < offset &&
        !document.querySelector('dialog[open]');
      bar.hidden = !show;
      document.body.classList.toggle('has-mobile-quote', show);
    }
  }
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule, { passive: true });
  addEventListener('hashchange', schedule);
  document.querySelectorAll('dialog').forEach((dialog) =>
    new MutationObserver(schedule).observe(dialog, {
      attributes: true,
      attributeFilter: ['open'],
    }),
  );
  update();
}

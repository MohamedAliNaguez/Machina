import type { ModelViewerElement } from '@google/model-viewer';
import { l, scriptLocale } from '../lib/localize';

const dialog = document.querySelector<HTMLDialogElement>('[data-product-inspection]');
if (dialog) {
  const root = dialog;
  const locale = scriptLocale(root.dataset.locale);
  const tr = locale === 'tr';
  const text = (turkish: string, en: string, fr: string, es: string) =>
    l(locale, turkish, en, fr, es);
  const host = root.querySelector<HTMLElement>('[data-inspection-host]')!;
  const reference = root.querySelector<HTMLElement>('[data-inspection-reference]')!;
  const status = root.querySelector<HTMLElement>('[data-inspection-status]')!;
  const overview =
    root.querySelector<HTMLElement>('[data-inspection-view]')!.dataset.inspectionView!;
  const load = root.querySelector<HTMLButtonElement>('[data-inspection-load]');
  const points: { title: string; description: string; photo?: { src: string; alt: string } }[] =
    JSON.parse(root.dataset.points || '[]');
  const hotspots: {
    position: string;
    normal: string;
    orbit?: string;
    title: { en: string; tr: string };
  }[] = JSON.parse(root.dataset.hotspots || '[]');
  let viewer: ModelViewerElement | undefined;
  let returnTo: HTMLElement | null = null;
  let overflow = '';
  let timeout: ReturnType<typeof setTimeout> | undefined;
  let loadAttempt = 0;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const readout = root.querySelector<HTMLElement>('.inspection-readout');
  const photo = root.querySelector<HTMLElement>('[data-inspection-photo]');
  const photoButton = root.querySelector<HTMLButtonElement>('[data-photo-open]');
  const photoImage = root.querySelector<HTMLImageElement>('[data-photo-image]');
  const photoSize = root.querySelector<HTMLButtonElement>('[data-photo-size]');
  const photoScroll = root.querySelector<HTMLElement>('[data-photo-scroll]');
  let selected = -1;
  function leavePhoto() {
    if (photo) photo.hidden = true;
    host.inert = false;
    root.removeAttribute('data-viewing-photo');
    photoSize?.setAttribute('aria-pressed', 'false');
  }
  function focusCamera(i: number) {
    const spot = hotspots[i];
    if (!viewer?.loaded || !spot?.orbit) return;
    viewer.cameraTarget = spot.position;
    viewer.cameraOrbit = spot.orbit;
    if (reduced()) viewer.jumpCameraToGoal();
  }
  function clearPoint() {
    selected = -1;
    leavePhoto();
    if (readout) readout.hidden = true;
    if (photoButton) photoButton.hidden = true;
    root
      .querySelectorAll('[data-inspection-point]')
      .forEach((b) => b.setAttribute('aria-pressed', 'false'));
  }
  photoButton?.addEventListener('click', () => {
    const detail = points[selected]?.photo;
    if (!detail || !photo || !photoImage) return;
    photoImage.alt = detail.alt;
    photoImage.src = detail.src;
    photo.hidden = false;
    host.inert = true;
    root.setAttribute('data-viewing-photo', '');
    photoScroll?.scrollTo(0, 0);
    root.querySelector<HTMLButtonElement>('[data-photo-back]')?.focus();
  });
  photoSize?.addEventListener('click', () => {
    const enlarge = photoSize.getAttribute('aria-pressed') !== 'true';
    photoSize.setAttribute('aria-pressed', String(enlarge));
    if (photoScroll) {
      photoScroll.scrollTo(
        (photoScroll.scrollWidth - photoScroll.clientWidth) / 2,
        (photoScroll.scrollHeight - photoScroll.clientHeight) / 2,
      );
      photoScroll.focus({ preventScroll: true });
    }
  });
  root.querySelector('[data-photo-back]')?.addEventListener('click', () => {
    leavePhoto();
    photoButton?.focus();
  });
  const setPoint = (i: number) => {
    const point = points[i];
    if (!point) return;
    selected = i;
    leavePhoto();
    if (readout) readout.hidden = false;
    if (photoButton) photoButton.hidden = !point.photo;
    root
      .querySelectorAll('[data-inspection-view]')
      .forEach((b) => b.setAttribute('aria-pressed', 'false'));
    focusCamera(i);
    if (hotspots[i]?.orbit && matchMedia('(max-width: 800px)').matches)
      host.parentElement?.scrollIntoView({
        block: 'nearest',
        behavior: reduced() ? 'instant' : 'smooth',
      });
    root
      .querySelectorAll<HTMLElement>('[data-inspection-point]')
      .forEach((button) =>
        button.setAttribute('aria-pressed', String(Number(button.dataset.inspectionPoint) === i)),
      );
    root.querySelector('[data-inspection-point-title]')!.textContent = point.title;
    root.querySelector('[data-inspection-point-description]')!.textContent = point.description;
  };
  root.addEventListener('click', (event) => {
    const point = (event.target as HTMLElement).closest<HTMLElement>('[data-inspection-point]');
    if (point) setPoint(Number(point.dataset.inspectionPoint));
  });
  function close() {
    root.close();
  }
  document.querySelectorAll<HTMLButtonElement>('[data-inspection-open]').forEach((button) => {
    button.addEventListener('click', () => {
      returnTo = button;
      overflow = document.body.style.overflow;
      root.showModal();
      document.body.style.overflow = 'hidden';
      if (!reduced()) root.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180 });
      root.querySelector<HTMLButtonElement>('[data-inspection-close]')?.focus();
      if (root.dataset.modelSrc && !viewer && load && !load.disabled) load.click();
    });
  });
  root
    .querySelectorAll('[data-inspection-close]')
    .forEach((button) => button.addEventListener('click', close));
  root.addEventListener('close', () => {
    document.body.style.overflow = overflow;
    returnTo?.focus();
  });
  const fail = () => {
    loadAttempt++;
    clearTimeout(timeout);
    viewer?.remove();
    viewer = undefined;
    reference.hidden = false;
    root.querySelector('[data-inspection-label]')!.textContent = text(
      'REFERANS GÖRSEL',
      'REFERENCE IMAGE',
      'IMAGE DE RÉFÉRENCE',
      'IMAGEN DE REFERENCIA',
    );
    root
      .querySelectorAll<HTMLButtonElement>(
        '[data-inspection-view],[data-inspection-mode],[data-inspection-zoom],[data-inspection-reset]',
      )
      .forEach((button) => (button.disabled = true));
    if (load) {
      load.hidden = false;
      load.disabled = false;
      load.textContent = text('Yeniden deneyin', 'Try again', 'Réessayer', 'Reintentar');
    }
    status.textContent = text(
      '3D model yüklenemedi. Referans görseli görüntüleniyor.',
      'The model could not load. The reference image remains available.',
      'Le modèle n’a pas pu être chargé. L’image de référence reste affichée.',
      'No se pudo cargar el modelo. La imagen de referencia sigue disponible.',
    );
  };
  // No library or model is downloaded unless an approved model is registered and the buyer requests it.
  load?.addEventListener('click', async () => {
    if (viewer || !root.dataset.modelSrc) return;
    load.disabled = true;
    const attempt = ++loadAttempt;
    status.textContent = text(
      '3D model hazırlanıyor…',
      'Preparing the 3D model…',
      'Préparation du modèle 3D…',
      'Preparando el modelo 3D…',
    );
    timeout = setTimeout(fail, 30000);
    try {
      await import('@google/model-viewer');
      if (attempt !== loadAttempt) return;
      viewer = document.createElement('model-viewer') as ModelViewerElement;
      viewer.alt = root.querySelector('#inspection-title')!.textContent || 'Product 3D model';
      viewer.setAttribute('camera-controls', '');
      viewer.setAttribute('touch-action', 'none');
      viewer.setAttribute('disable-pan', '');
      viewer.cameraOrbit = overview;
      if (hotspots.some((spot) => spot.orbit)) {
        viewer.minCameraOrbit = 'auto 0deg 0.4m';
        viewer.setAttribute('interpolation-decay', '85');
      }
      viewer.setAttribute('shadow-intensity', '1');
      viewer.setAttribute('environment-image', root.dataset.environment || 'neutral');
      viewer.setAttribute('interaction-prompt', 'none');
      hotspots.forEach((point, i) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.slot = `hotspot-${i}`;
        button.className = 'inspection-hotspot';
        button.dataset.position = point.position;
        button.dataset.normal = point.normal;
        button.dataset.inspectionPoint = String(i);
        button.setAttribute('aria-label', point.title[tr ? 'tr' : 'en']);
        button.textContent = String(i + 1).padStart(2, '0');
        viewer!.append(button);
      });
      viewer.addEventListener(
        'load',
        () => {
          if (attempt !== loadAttempt) return;
          clearTimeout(timeout);
          reference.hidden = true;
          load.hidden = true;
          if (selected >= 0) focusCamera(selected);
          else root.querySelector('[data-inspection-view]')?.setAttribute('aria-pressed', 'true');
          root.querySelector('[data-inspection-label]')!.textContent = text(
            '3D MODEL',
            '3D MODEL',
            'MODÈLE 3D',
            'MODELO 3D',
          );
          status.textContent = text(
            'Döndürmek için sürükleyin · Yakınlaştırmak için kaydırın veya sıkıştırın',
            'Drag to rotate · Scroll or pinch to zoom',
            'Faites glisser pour pivoter · Molette ou pincement pour zoomer',
            'Arrastre para girar · Use la rueda o pellizque para ampliar',
          );
          root
            .querySelectorAll<HTMLButtonElement>(
              '[data-inspection-view],[data-inspection-mode],[data-inspection-zoom],[data-inspection-reset]',
            )
            .forEach((button) => (button.disabled = false));
        },
        { once: true },
      );
      viewer.addEventListener('error', fail, { once: true });
      viewer.src = root.dataset.modelSrc;
      host.replaceChildren(viewer);
    } catch {
      fail();
    }
  });
  root.querySelectorAll<HTMLButtonElement>('[data-inspection-view]').forEach((button) =>
    button.addEventListener('click', () => {
      if (!viewer) return;
      clearPoint();
      viewer.cameraTarget = 'auto auto auto';
      viewer.fieldOfView = 'auto';
      viewer.cameraOrbit = button.dataset.inspectionView!;
      root
        .querySelectorAll('[data-inspection-view]')
        .forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
      if (reduced()) viewer.jumpCameraToGoal();
    }),
  );
  root.querySelectorAll<HTMLButtonElement>('[data-inspection-mode]').forEach((button) =>
    button.addEventListener('click', () => {
      if (!viewer) return;
      const pan = button.dataset.inspectionMode === 'pan';
      viewer.toggleAttribute('disable-pan', !pan);
      root
        .querySelectorAll('[data-inspection-mode]')
        .forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
      status.textContent = pan
        ? text(
            'Kaydırmak için Shift tuşuyla sürükleyin veya iki parmağınızı kullanın',
            'Shift-drag or use two fingers to pan',
            'Faites glisser avec la touche Maj ou deux doigts pour déplacer',
            'Arrastre con la tecla Mayús o use dos dedos para desplazar',
          )
        : text(
            'Döndürmek için sürükleyin · Yakınlaştırmak için kaydırın',
            'Drag to rotate · Scroll to zoom',
            'Faites glisser pour pivoter · Molette pour zoomer',
            'Arrastre para girar · Use la rueda para ampliar',
          );
    }),
  );
  root.querySelectorAll<HTMLButtonElement>('[data-inspection-zoom]').forEach((button) =>
    button.addEventListener('click', () => {
      if (!viewer) return;
      const orbit = viewer.getCameraOrbit();
      viewer.cameraOrbit = `${orbit.theta}rad ${orbit.phi}rad ${orbit.radius * (button.dataset.inspectionZoom === 'in' ? 0.8 : 1.25)}m`;
      if (reduced()) viewer.jumpCameraToGoal();
    }),
  );
  root.querySelector('[data-inspection-reset]')?.addEventListener('click', () => {
    if (!viewer) return;
    clearPoint();
    root
      .querySelectorAll('[data-inspection-view]')
      .forEach((button, index) => button.setAttribute('aria-pressed', String(index === 0)));
    viewer.cameraTarget = 'auto auto auto';
    viewer.cameraOrbit = overview;
    viewer.fieldOfView = 'auto';
    if (reduced()) viewer.jumpCameraToGoal();
  });
}

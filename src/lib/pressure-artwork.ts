import { withBase } from './paths';

export const pressureArtworkSrc = withBase('/images/brand/pressure-lime-1774.webp');
export const pressureArtworkSizes = '(max-width: 520px) calc(90vw + 12px), min(90vw, 1260px)';

function pressureArtworkSrcset(widths: readonly number[], variant = 'pressure-lime') {
  return widths
    .map((width) => `${withBase(`/images/brand/${variant}-${width}.webp`)} ${width}w`)
    .join(', ');
}

export const desktopPressureArtwork = pressureArtworkSrcset([800, 1120, 1400, 1774]);
export const mobilePressureArtwork = pressureArtworkSrcset(
  [440, 800, 1120, 1400],
  'pressure-lime-framed',
);

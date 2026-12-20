import { StatusBadge, Scores } from './badge.js';
import { Progress } from './progress.js';

// Poster image when TMDB has one; otherwise the title on a flat fill (a color, or sunken by default).
export const Poster = ({ title, src, color }) => {
  const style = src ? `background-image:url('${src}')` : color ? `--poster:${color}` : '';
  const cls = src ? ' r-poster--img' : color ? '' : ' r-poster--empty';
  return `<div class="r-poster${cls}"${style ? ` style="${style}"` : ''} aria-hidden="true">${title}</div>`;
};

export const TitleCard = ({ title, meta, status, imdb, rt, progress, poster, posterColor }) =>
  `<article class="r-card">
  ${Poster({ title, src: poster, color: posterColor })}
  <div class="r-card__body">
    <h3 class="r-card__title"><a href="#">${title}</a></h3>
    <p class="r-card__meta">${meta}</p>
    ${status ? StatusBadge({ status }) : ''}
  </div>
  ${progress || imdb || rt ? `<div class="r-card__foot">${progress ? Progress(progress) : ''}${imdb || rt ? Scores({ imdb, rt }) : ''}</div>` : ''}
</article>`;

import { bindFilmstrip, enableDragScroll } from '@sayhello/engine';

export { bindFilmstrip, enableDragScroll };

export function bindFoldDrag(stage, strip, _move, reduced) {
  return bindFilmstrip(stage, strip, null, { reduced });
}

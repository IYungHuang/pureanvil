import { renderThumbnail } from '/Users/appgongyong/pureanvil/.agents/skills/pureanvil-video-producer/scripts/render_thumbnail.mjs';
const workDir = '/Users/appgongyong/pureanvil/episodes/ep09-arcay/thumb';
const out = '/Users/appgongyong/pureanvil/docs/assets/thumbnails';
for (const k of ['a', 'b']) {
  await renderThumbnail({ workDir, htmlFile: `thumbnail-${k}.html`, outFile: `${out}/ep09-arcay-thumbnail-${k}.jpg` });
  console.log('done', k);
}

import path from 'node:path';
import { renderThumbnail } from '../../../.agents/skills/pureanvil-video-producer/scripts/render_thumbnail.mjs';
const workDir = import.meta.dirname;
const out = path.resolve(workDir, '../../../docs/assets/thumbnails');
for (const k of ['a', 'b']) {
  await renderThumbnail({ workDir, htmlFile: `thumbnail-${k}.html`, outFile: `${out}/ep08-wrapped-claude-thumbnail-${k}.jpg` });
  console.log('done', k);
}

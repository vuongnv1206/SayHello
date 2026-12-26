import { findIdeas } from '../../apps/web/src/app/admin/kho-sang-tao/ideas.mjs';
import ideas from '../../apps/web/src/app/admin/kho-sang-tao/ideas.json' with { type: 'json' };

const hits = findIdeas(ideas, process.argv.slice(2).join(' '));
for (const { id, name, tags, idea } of hits) {
  console.log(name, '·', id, '·', tags, '\n ', idea, '\n ', '/demo/' + id + '/');
}
if (!hits.length) console.log('Chưa có kết quả. Thử ít từ khóa hơn hoặc tìm trong docs/san-xuat/KHO.md.');

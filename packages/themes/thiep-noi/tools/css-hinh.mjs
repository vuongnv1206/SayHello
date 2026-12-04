// Gắn hình cắt giấy theo chủ đề vào cuối theme.css. Chạy lại khi thêm hình hay chủ đề:
//   node packages/themes-wip/thiep-noi/tools/css-hinh.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { BANG } from './hinh.mjs';

const theoMau = ['troi', 'nha', 'giay', 'doi', 'den', 'bia', 'goc', 'cong', 'hy', 'pbs', 'pbt', 'bui-t', 'bui-p', 'binh'];
const chung = ['cau', 'su', 'may', 'chim', 'san'];
const co = { troi: '1000 / 800', nha: '640 / 724', giay: '720 / 724', doi: '460 / 580', den: '1000 / 230', bia: '720 / 1000', goc: '1', cong: '760 / 724', hy: '640 / 520', pbs: '640 / 410', pbt: '640 / 410', 'bui-t': '420 / 290', 'bui-p': '430 / 290', binh: '460 / 524', cau: '320 / 820', su: '360 / 560', may: '264 / 136', chim: '180 / 100', san: '1000 / 460' };
const mau = Object.keys(BANG);
let o = '';
for (const t of [...theoMau, ...chung]) o += `.theme-thiep-noi .a-${t} { aspect-ratio: ${co[t]}; background-image: url("art/${t}${chung.includes(t) ? '' : '-' + mau[0]}.webp"); }\n`;
for (const m of mau.slice(1)) for (const t of theoMau) o += `html[data-topic="${m}"] .theme-thiep-noi .a-${t} { background-image: url("art/${t}-${m}.webp"); }\n`;
const file = fileURLToPath(new URL('../theme.css', import.meta.url));
const MOC = '(sinh bằng tools/css-hinh.mjs) ============ */\n';
const css = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
writeFileSync(file, css.slice(0, css.indexOf(MOC) + MOC.length) + o);

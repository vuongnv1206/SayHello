import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { readFile, rm } from 'node:fs/promises';
import { join, dirname, basename } from 'node:path';
import { tmpdir } from 'node:os';

const run = (...args) => promisify(execFile)(process.execPath, ['scripts/tools/inspect-source.mjs', ...args]);

test('rejects local files', async () => {
  await assert.rejects(run('file:///example'), /inspect:source/);
});

test('captures the selected variant, motion and lazy module across three viewports', async t => {
  const server = createServer((req, res) => {
    if (req.url === '/late.js') {
      res.setHeader('Content-Type', 'application/javascript');
      return res.end('document.body.dataset.loaded = "yes"');
    }
    res.setHeader('Content-Type', 'text/html');
    res.end(`<meta name="viewport" content="width=device-width">
      <style>@media (max-width: 600px) { button:hover { color: red } }</style>
      <button data-aos="fade-up" onclick="this.animate([{opacity:0},{opacity:1}], 450); import('/late.js')">Open</button>
      <svg></svg><div style="height:1600px"></div><p>${req.url}</p>`);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const { stdout } = await run('http://127.0.0.1:' + server.address().port + '/?case=7', '--open=button', '--scroll');
  const root = stdout.split(/\r?\n/)[0];
  assert.equal(dirname(root), tmpdir());
  assert.match(basename(root), /^sayhello-inspect-\w+$/);
  t.after(() => rm(root, { recursive: true }));
  for (const width of ['320', '390', '1440']) {
    const read = name => readFile(join(root, width, name), 'utf8');
    assert.match(await read('index.html.txt'), /case=7/);
    assert.match(await read('scrolled.dom.txt'), /data-loaded="yes"/);
    const info = JSON.parse(await read('opened.json'));
    assert.equal(info.svg.length, 1);
    assert.equal(info.motionRules[0].hover, true);
    assert.match(info.motionRules[0].conditions[0], /600px/);
    assert.equal(info.aos[0]['data-aos'], 'fade-up');
    assert.ok(info.animations[0].origin);
    assert.ok(JSON.parse(await read('scrolled.json')).scrollY > 0);
    assert.equal(JSON.parse(await read('returned.json')).scrollY, 0);
    assert.match(info.media[0], /600px/);
    assert.ok(info.animations.some(a => a.timing.duration === 450));
    const script = JSON.parse(await read('network.json')).find(item => item.url.endsWith('/late.js'));
    assert.match(await read(script.file), /dataset.loaded/);
  }
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  duplicateDraftEvent, cloneSnapshot,
  didStructuralChange,
  popHistory,
  pushHistory,
  snapshotsEqual,
  swapDraftPhotos, photoMatch, arrangeDraftPhotos, originalDesign, readPlacements, rotateUnpinned, switchDesign, resetDesignPart,
} from '../apps/web/src/components/editor/draft-history.ts';

test('switching A → B → A keeps the latest wedding details and each design separately', () => {
  const a = makeSnapshot({ placements: [{ id: 'x', focus: 80, role: 'hero', pinned: true }] });
  const b = switchDesign(a, 'stitch');
  assert.equal(b.palette, '');
  assert.deepEqual(b.placements, []);
  const edited = { ...b, groom: 'An', events: [{ title: 'Tiệc', date: '2030-10-10T11:30' }], palette: 'blue' };
  const back = switchDesign(edited, a.theme);
  assert.equal(back.palette, 'crimson');
  assert.deepEqual(back.placements, a.placements);
  assert.deepEqual(back.events, edited.events);
  assert.equal(back.groom, 'An');
  const reset = { ...back, ...originalDesign() };
  assert.equal(switchDesign(reset, 'stitch').palette, 'blue');
  assert.deepEqual(reset.events, edited.events);
  assert.equal(switchDesign(back, back.theme), back);
});

test('a legacy draft keeps default sections after switching back across a JSON reload', () => {
  const legacy = JSON.parse(JSON.stringify(makeSnapshot({ savedDesigns: undefined, sectionLayout: undefined })));
  const b = switchDesign(legacy, 'stitch');
  const edited = JSON.parse(JSON.stringify({ ...b, sectionLayout: ['hero', 'thanks'], groom: 'Quang' }));
  const a = switchDesign(edited, legacy.theme);
  assert.equal(a.sectionLayout, undefined);
  assert.equal(a.groom, 'Quang');
  assert.deepEqual(switchDesign(a, 'stitch').sectionLayout, edited.sectionLayout);
});

test('partial reset changes only the requested design fields', () => {
  const photo = { id: 'x', pinned: true, role: 'hero', hidden: true, note: 'Kỷ niệm', focus: 20 };
  const current = makeSnapshot({ placements: [{ ...photo, frame: { zoom: 120, x: 30, y: 50 } }],
    effects: false, fxPreset: 'soft', revealStyle: 'slide', sectionLayout: ['omit:countdown'] });
  assert.deepEqual(resetDesignPart(current), {
    ...current, ...originalDesign(), placements: [{ ...photo, focus: 50 }],
  });
  for (const [key, change] of Object.entries({
    palette: { palette: '' }, layout: { sectionLayout: undefined },
    motion: { effects: true, fxPreset: 'auto' }, cover: { revealStyle: 'auto' },
    framing: { placements: [{ ...photo, focus: 50 }] },
  })) {
    assert.deepEqual(resetDesignPart(current, key), { ...current, ...change });
  }
  assert.equal(current.placements[0].frame.zoom, 120);
});

test('photo order keeps pins and skips missing files without adding image bytes to history', () => {
  const photos = ['x','y','z'].map(id => ({ id, focus: 50, role: '', blob: new Blob(['abc']) }));
  const saved = readPlacements(photos.map(p => ({ ...p, pinned: p.id === 'y' })));
  assert.ok(saved.every(p => !('blob' in p)));
  const rotated = rotateUnpinned(saved);
  assert.deepEqual(rotated.map(p => p.id), ['z','y','x']);
  const arranged = arrangeDraftPhotos(photos.slice(1), rotated);
  assert.deepEqual(arranged.map(p => p.id), ['z','y']);
  assert.equal(arranged[0].blob, photos[2].blob);
});

function makeSnapshot(overrides = {}) {
  return {
    theme: 'hong-thiep',
    palette: 'crimson',
    groom: 'Minh',
    bride: 'Lan',
    groomFull: 'Nguyễn Hoàng Minh',
    brideFull: 'Trần Ngọc Lan',
    order: 'groom-first',
    families: [
      { father: 'Nguyễn Văn A', mother: 'Lê Thị B', address: 'Hà Nội' },
      { father: 'Trần Văn C', mother: 'Phạm Thị D', address: 'Huế' },
    ],
    voice: 'northern',
    music: 'track-1',
    musicStart: 12,
    effects: true,
    fxPreset: 'auto',
    revealStyle: 'auto',
    vows: {
      dressCode: 'Áo dài truyền thống',
      dressColors: ['#8B1E24', '#F5EFE6'],
      privateNote: 'Hân hạnh đón tiếp',
      program: '10:00 Đón khách',
      tips: '',
      deadline: '2026-10-01',
      contacts: '0901234567',
      paperInvite: false,
      stays: '',
      travel: '',
      story: [
        { photo: 'p1', date: '2022', title: 'Lần đầu gặp', text: 'Quán cà phê nhỏ' },
      ],
    },
    chapters: { c1: 'Khởi đầu' },
    letter: 'Trân trọng kính mời',
    rsvpLead: 'Vui lòng xác nhận tham dự',
    thanks: 'Cảm ơn quý khách',
    city: 'Hà Nội',
    events: [
      {
        region: 'north',
        familyRole: 'groom',
        arrival: '10:30',
        title: 'Lễ thành hôn',
        date: '2026-11-15T11:00',
        venue: 'Trung tâm Tiệc cưới Sen',
        address: '123 Đường Láng',
        lunar: '06/10 Bính Ngọ',
      },
    ],
    main: 0,
    accounts: [
      { bankCode: 'VCB', number: '0011223344', name: 'NGUYEN HOANG MINH' },
      { bankCode: 'TCB', number: '5566778899', name: 'TRAN NGOC LAN' },
    ],
    slug: 'minh-lan',
    slugTouched: true,
    ...overrides,
  };
}

test('cloneSnapshot deep-clones nested arrays and objects without shared references', () => {
  const original = makeSnapshot();
  const cloned = cloneSnapshot(original);

  assert.deepEqual(cloned, original);
  assert.notEqual(cloned, original);
  assert.notEqual(cloned.families, original.families);
  assert.notEqual(cloned.families[0], original.families[0]);
  assert.notEqual(cloned.events, original.events);
  assert.notEqual(cloned.events[0], original.events[0]);
  assert.notEqual(cloned.accounts, original.accounts);
  assert.notEqual(cloned.accounts[0], original.accounts[0]);
  assert.notEqual(cloned.chapters, original.chapters);
  assert.notEqual(cloned.vows, original.vows);
  assert.notEqual(cloned.vows.story, original.vows.story);
  assert.notEqual(cloned.vows.story[0], original.vows.story[0]);
  assert.notEqual(cloned.vows.dressColors, original.vows.dressColors);

  cloned.events[0].venue = 'Sảnh mới';
  cloned.families[0].father = 'Ông khác';
  cloned.accounts[0].number = '9999';
  cloned.chapters.c1 = 'Đã sửa';
  cloned.vows.dressColors.push('#000000');
  cloned.vows.story[0].title = 'Chương mới';

  assert.equal(original.events[0].venue, 'Trung tâm Tiệc cưới Sen');
  assert.equal(original.families[0].father, 'Nguyễn Văn A');
  assert.equal(original.accounts[0].number, '0011223344');
  assert.equal(original.chapters.c1, 'Khởi đầu');
  assert.equal(original.vows.dressColors.length, 2);
  assert.equal(original.vows.story[0].title, 'Lần đầu gặp');
});

test('snapshotsEqual detects identical snapshots and top-level or nested changes', () => {
  const base = makeSnapshot();
  assert.equal(snapshotsEqual(base, cloneSnapshot(base)), true);

  const cases = [
    ['groom', (s) => { s.groom = 'Tuấn'; }],
    ['palette', (s) => { s.palette = 'ivory'; }],
    ['events.venue', (s) => { s.events[0].venue = 'Sảnh khác'; }],
    ['families.address', (s) => { s.families[1].address = 'Đà Nẵng'; }],
    ['accounts.name', (s) => { s.accounts[0].name = 'KHAC'; }],
    ['chapters', (s) => { s.chapters.c2 = 'Mới'; }],
    ['vows.dressColors', (s) => { s.vows.dressColors[0] = '#111111'; }],
    ['vows.story.text', (s) => { s.vows.story[0].text = 'Sửa'; }],
  ];

  for (const [label, mutate] of cases) {
    const mutated = cloneSnapshot(base);
    mutate(mutated);
    assert.equal(snapshotsEqual(base, mutated), false, `expected difference for ${label}`);
  }
});

test('pushHistory skips identical consecutive snapshots, preserves order, and caps at max = 40', () => {
  let stack = [];
  const s1 = makeSnapshot({ groom: 'An' });
  const s2 = makeSnapshot({ groom: 'Bình' });

  stack = pushHistory(stack, s1);
  assert.equal(stack.length, 1);

  const afterDup = pushHistory(stack, cloneSnapshot(s1));
  assert.equal(afterDup, stack);
  assert.equal(afterDup.length, 1);

  stack = pushHistory(stack, s2);
  assert.equal(stack.length, 2);
  assert.equal(stack[0].groom, 'An');
  assert.equal(stack[1].groom, 'Bình');

  // Verify pushing 45 distinct snapshots caps stack at 40, keeping most recent 40
  let bigStack = [];
  for (let i = 1; i <= 45; i++) {
    bigStack = pushHistory(bigStack, makeSnapshot({ groom: `G-${i}` }));
  }
  assert.equal(bigStack.length, 40);
  assert.equal(bigStack[0].groom, 'G-6');
  assert.equal(bigStack[39].groom, 'G-45');
});

test('popHistory returns { prev, rest } on non-empty stack and { prev: null, rest: [] } when empty', () => {
  const empty = popHistory([]);
  assert.deepEqual(empty, { prev: null, rest: [] });

  const s1 = makeSnapshot({ groom: 'An' });
  const s2 = makeSnapshot({ groom: 'Bình' });
  const stack = pushHistory(pushHistory([], s1), s2);

  const firstPop = popHistory(stack);
  assert.equal(firstPop.prev?.groom, 'Bình');
  assert.equal(firstPop.rest.length, 1);
  assert.equal(firstPop.rest[0].groom, 'An');

  const secondPop = popHistory(firstPop.rest);
  assert.equal(secondPop.prev?.groom, 'An');
  assert.deepEqual(secondPop.rest, []);

  const thirdPop = popHistory(secondPop.rest);
  assert.deepEqual(thirdPop, { prev: null, rest: [] });
});

test('didStructuralChange returns false for palette-only change and true for any other change', () => {
  const base = makeSnapshot({ palette: 'crimson' });
  const paletteOnly = makeSnapshot({ palette: 'emerald' });
  assert.equal(didStructuralChange(base, paletteOnly), false);

  const nameChanged = makeSnapshot({ groom: 'Hoàng' });
  assert.equal(didStructuralChange(base, nameChanged), true);

  const themeChanged = makeSnapshot({ theme: 'trau-cau' });
  assert.equal(didStructuralChange(base, themeChanged), true);

  const eventChanged = cloneSnapshot(base);
  eventChanged.events[0].title = 'Lễ vu quy';
  assert.equal(didStructuralChange(base, eventChanged), true);
});

test('duplicate preserves event metadata, primary identity and four-event limit', () => {
  const original = makeSnapshot({ main: 1, events: [{ title: 'Lễ', countdown: true, arrival: '09:00', familyRole: 'bride' }, { title: 'Tiệc' }] });
  const copy = duplicateDraftEvent(original, 0);
  assert.equal(copy.main, 2);
  assert.equal(copy.events[2], original.events[1]);
  const { countdown, ...source } = original.events[0];
  assert.equal(countdown, true);
  assert.deepEqual(copy.events[1], source);
  assert.notEqual(copy.events[1], original.events[0]);
  const full = duplicateDraftEvent(copy, 2);
  assert.equal(full.main, 2);
  assert.equal(duplicateDraftEvent(full, 1), full);
  assert.equal(duplicateDraftEvent(original, -1), original);
});

test('new photos diversify without moving manual, pinned or hidden shots', () => {
  const shot = (id, value) => ({ id, digest: id, sample: new Uint8ClampedArray(256).fill(value) });
  const a = shot('a', 10), near = shot('near', 12), b = shot('b', 180);
  const copy = { ...a, id: 'copy' };
  assert.equal(photoMatch(a, copy), 'exact');
  assert.equal(photoMatch(a, near), 'similar');
  assert.equal(photoMatch(a, b), null);
  assert.equal(photoMatch(a, {}), null);
  const photos = [a, near, b, copy];
  const ids = list => list.map(item => item.id);
  assert.deepEqual(ids(arrangeDraftPhotos(photos)), ['a','b','near','copy']);
  assert.deepEqual(ids(arrangeDraftPhotos(photos, [a, near])), ['a','near','b','copy']);
  for (const flag of ['hidden','pinned']) {
    assert.deepEqual(ids(arrangeDraftPhotos([a, near, { ...b, [flag]: true }, copy])), ids(photos));
  }
  assert.deepEqual(ids(photos), ['a','near','b','copy']);
});

test('swap retains slots and moves captions and focus with each photo', () => {
  const a = { id: 'a', focus: 80, role: 'hero', note: 'A' };
  const b = { id: 'b', focus: 20, role: '', note: 'B' };
  const hidden = { id: 'c', hidden: true };
  const items = [a, hidden, b];
  assert.deepEqual(swapDraftPhotos(items, 'a', 'b'), [
    { ...b, role: 'hero', pinned: true }, hidden, { ...a, role: '', pinned: true },
  ]);
  assert.equal(swapDraftPhotos(items, 'a', 'c'), items);
  assert.equal(swapDraftPhotos(items, 'a', 'deleted'), items);
  assert.equal(items[0], a);
});

test('draft framing rejects invalid dimensions and limits zoom and offsets', () => {
  const read = frame => readPlacements([{ id: 'a', frame }])[0].frame;
  assert.deepEqual(read({ zoom: 401, x: -1, y: 150 }), { zoom: 300, x: 0, y: 100 });
  assert.equal(read({ zoom: 100, x: 40, y: 10 }), undefined);
  assert.equal(read({ zoom: 120, x: Infinity, y: 10 }), undefined);
});

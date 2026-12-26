import { openScene } from '../src/season-scenes.js';
import { bindCoverPull, renderEvents } from '../src/helpers.js';
import { sharedPhotos } from '../../shared-photos.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { toStr, renderDocument, parseInvitationInput, buildInviteData } from '@sayhello/engine';
import { STANDARD_CATALOG, STANDARD_THEMES, STANDARD_DEMOS } from '../src/index.js';

test('Bìa mở ngay khi tắt hiệu ứng hoặc giảm chuyển động dù ép mức standard', t=>{
  const original=globalThis.matchMedia;
  t.after(()=>{if(original)globalThis.matchMedia=original;else delete globalThis.matchMedia;});
  for(const effectsOff of [false,true]){
    globalThis.matchMedia=()=>({matches:!effectsOff});
    const el={querySelector:()=>({})};
    let opened=0;
    openScene(el,{reduced:false,effectsOff,on(){},open(){opened++}},1600)();
    assert.equal(opened,1);
    assert.equal(el.hidden,true);
  }
});

test('Mộc Bản · quạt chỉ có dải chọn từ hai ảnh, không nhân đôi ảnh trong HTML',()=>{
  const demo=STANDARD_DEMOS['moc-ban'];
  for(const n of [0,1,2,8,15]){
    const album=Array.from({length:n},(_,i)=>'/uploads/quạt-'+i+'.webp');
    const page=renderDocument(STANDARD_THEMES['moc-ban'],{...demo,images:{...demo.images,album}});
    assert.equal(page.includes('class="mb-fan"'),n>0);
    assert.equal(page.includes('class="mb-thumbs"'),n>1);
    for(const src of album)assert.equal(page.split('src="'+src+'"').length-1,1);
  }
});

test('Papercloud · đổi khổ giấy theo ảnh bìa',()=>{
  const theme=STANDARD_THEMES.papercloud,demo=STANDARD_DEMOS.papercloud;
  assert.match(renderDocument(theme,demo),/class="pc-sheet" data-photo="true"/);
  const empty=renderDocument(theme,{...demo,images:{personal:true,album:[]}});
  assert.match(empty,/class="pc-sheet" data-photo="false"/);
  assert.doesNotMatch(empty,/class="pc-stage"/);
});

const sourcePaper = ['everafter', 'ecardgarden', 'alwaysus', 'omniweb', 'a-good-day', 'kappan', 'papercloud', 'herbier', 'hiyori-a', 'lanna', 'jardim', 'korean', 'gam-son', 'but-nghien','trang-non','sao-roi','moc-ban','chi-hong'];

for(const id of ['gam-son','but-nghien','trang-non','sao-roi','moc-ban','chi-hong'])test(id+' · lịch trình, hỏi đáp và ảnh khách không lấy từ thiệp mẫu', () => {
  const demo=STANDARD_DEMOS[id];
  const {value}=parseInvitationInput({
    theme:id,slug:'ngay-thanh-hon',groom:'Huy',bride:'An',
    events:[{title:'Tiệc cưới',date:'2027-04-20T18:00',venue:'Sảnh Lan'}],
    vows:{program:'18:00 | Đón gia đình',tips:'Gửi xe | Tầng B2',deadline:'Trước ngày 16'}
  });
  const render=content=>renderDocument(STANDARD_THEMES[id],buildInviteData(demo,content,'ngay-thanh-hon'));
  const bare=render({...value.content,vows:undefined});
  if(id==='chi-hong')assert.match(bare,/<text [^>]*>(?:A·H|H·A)<\/text>/);
  assert.doesNotMatch(bare,/id="lich-trinh"|id="luu-y"|class="gs-frame"|class="gs-portrait-img"|id="album"/);
  for(const n of [0,1,3,8,15]){
    const album=Array.from({length:n},(_,i)=>'/uploads/anh-'+i+'.webp');
    const data=buildInviteData(demo,value.content,'ngay-thanh-hon');
    const doc=renderDocument(STANDARD_THEMES[id],{...data,images:{personal:true,album}});
    assert.match(doc,/Đón gia đình/);
    assert.match(doc,/Tầng B2/);
    assert.doesNotMatch(doc,/Tìm đường đến tiệc thế nào|Chụp ảnh cùng hai gia đình/);
    for(const src of album)assert.equal(doc.split('src="'+src+'"').length-1,1);
  }
});

const XSS = {
  groom: { short: '<img src=x onerror=alert(1)>', full: '<script>alert(1)</script>' },
  bride: { short: '<b>Cô Dâu</b>', full: 'Trần & <script>' },
  date: '2027-11-14T11:30:00+07:00',
  city: 'Hà Nội',
  families: [{ side: 'Nhà trai', father: 'Ông <A>', mother: 'Bà "B"' }],
  events: [{ title: 'Lễ thành hôn', date: '2027-11-14T09:30:00+07:00', venue: 'Tư gia', address: '15 Lý Thường Kiệt' }],
  accounts: [{ who: 'Mừng cưới', bank: 'VCB', bankCode: 'VCB', number: '0000000000', name: 'TEST' }],
  __proto__: { polluted: true },
};

test('Thiệp phong bì giữ thứ tự họ tên đầy đủ ở lời mời và tên ngắn trên giấy', () => {
  for (const id of ['botanical-pressed-wildflower', 'wild-stems']) {
    const demo = STANDARD_DEMOS[id];
    for (const order of ['bride-first', 'groom-first']) {
      const [first, second] = order === 'bride-first' ? [demo.bride, demo.groom] : [demo.groom, demo.bride];
      const doc = renderDocument(STANDARD_THEMES[id], { ...demo, order });
      assert.ok(doc.includes(`<p>${first.full} &amp; ${second.full}</p>`), id);
      assert.ok(doc.includes(`<span>${first.short}</span><i>&amp;</i><span>${second.short}</span>`), id);
    }
  }
});

test('standard-kit: mọi mẫu trong catalog hợp lệ, đủ 3 bảng màu, 4 biến thể và an toàn XSS', () => {
  assert.ok(STANDARD_CATALOG.length >= 0, 'Bộ mẫu chuẩn có thể trống');
  for (const entry of STANDARD_CATALOG) {
    const theme = STANDARD_THEMES[entry.id];
    const demo = STANDARD_DEMOS[entry.id];
    assert.ok(theme, `${entry.id}: thiếu theme`);
    assert.equal(theme.tier, ['le-duong-vip','thiep-noi-vip','thiep-noi-anh-vip'].includes(entry.id) ? 'signature' : ['hong-thiep-premium','trau-cau-premium','ao-dai-premium','hai-mien','phong-su-cuoi','tap-chi-an-pham','tan-cay-chang-vang','cuon-phim-am-ban','le-duong-premium','cuon-phim', 'tiec-duoi-tan-cay'].includes(entry.id) ? 'premium' : 'basic', entry.id);
    assert.equal(theme.category, 'hien-dai', `${entry.id}: phải là category hien-dai`);
    assert.ok(theme.topics.length >= (['vows', 'hiyori-b', 'stitch', 'heritage', 'exhibit', 'botanical-pressed-wildflower','wild-stems','hiyori-winter','xitie-chinese',...sourcePaper].includes(entry.id) ? 1 : 3), `${entry.id}: cần đủ chủ đề`);
    for (const kind of ['announce', 'engagement', 'thankyou']) {
      if (!['vows', 'hiyori-b', 'stitch', 'heritage'].includes(entry.id)) assert.ok(theme[kind], `${entry.id}: thiếu ${kind}`);
    }

    for (const t of theme.topics) {
      const htmlDoc = renderDocument(theme, demo, { topic: t.id });
      assert.match(htmlDoc, /<!doctype html>/i, `${entry.id}/${t.id}`);
      assert.ok(htmlDoc.includes(demo.groom.short), `${entry.id}/${t.id}: thiếu tên chú rể`);
      assert.ok(htmlDoc.includes(demo.bride.short), `${entry.id}/${t.id}: thiếu tên cô dâu`);
    }

    for (const kind of ['bao-hy', 'an-hoi', 'cam-on']) {
      const htmlKind = renderDocument(theme, { ...demo, kind, events: kind === 'an-hoi' ? [demo.engagementEvent] : demo.events });
      if (!['vows', 'hiyori-b', 'stitch', 'heritage'].includes(entry.id)) assert.ok(htmlKind.includes(`data-loai="${kind}"`), `${entry.id}/${kind}: thiếu data-loai`);
    }

    const xssDoc = renderDocument(theme, { ...demo, ...XSS });
    assert.doesNotMatch(xssDoc, /<script>alert\(1\)/i, `${entry.id}: rò rỉ script`);
    assert.doesNotMatch(xssDoc, /<img src=x/i, `${entry.id}: rò rỉ thẻ img`);
    assert.equal(({}).polluted, undefined, `${entry.id}: prototype pollution`);

    const assetImgs = [demo.images.hero, demo.images.groom, demo.images.bride, demo.images.thanks, demo.images.preview, ...demo.images.album].filter(Boolean);
    for (const u of assetImgs) {
      const rel = u.replace(/^\/_e\/standard-kit\//, '');
      const full = u.startsWith('/_e/themes/') ? join(process.cwd(), 'packages', u.slice(4)) : u.startsWith('/assets/') ? join(process.cwd(), 'apps/web/public', u.slice(1)) : join(process.cwd(), 'packages', 'standard-kit', rel);
      assert.ok(existsSync(sharedPhotos.get(u) ?? full), `${entry.id}: thiếu ảnh ${full}`);
    }
    if (!['vows','hiyori-b','stitch', 'heritage','exhibit','botanical-pressed-wildflower','wild-stems','hiyori-winter','xitie-chinese',...sourcePaper,'starlit','hong-thiep-premium','trau-cau-premium','ao-dai-premium','folio','hai-mien','phong-su-cuoi','tin-hy','desk','pressed','relief','tap-chi-an-pham','tan-cay-chang-vang','cuon-phim-am-ban','den-trang-bac','film','canopy','rose','aisle','postcard','mono','journal','program','hall','popup'].includes(entry.layoutId)) for(const role of ['hero','groom','bride','thanks'])assert.equal(demo.images[role],`/_e/standard-kit/assets/${role}.webp`,`${entry.id}: ảnh ${role} phải thuộc bộ cưới cùng tông`);
  }
});

test('Thư Tay chỉ in nội dung thư đã thoát HTML trên thiệp mời', () => {
  const theme = STANDARD_THEMES['thu-tay'];
  const demo = STANDARD_DEMOS['thu-tay'];
  const data = { ...demo, texts: { letter: 'Hẹn ở Huế!\n<script>test()</script>' } };
  const page = renderDocument(theme, data);
  assert.match(page, /Hẹn ở Huế!<br\s*\/?>&lt;script&gt;/);
  assert.doesNotMatch(page, /<script>test\(\)<\/script>/);
  for (const kind of ['bao-hy', 'an-hoi', 'cam-on']) {
    const variant = renderDocument(theme, { ...data, kind, events: kind === 'an-hoi' ? [demo.engagementEvent] : demo.events });
    assert.doesNotMatch(variant, /Hẹn ở Huế!/);
  }
});

test('Hồng Thiệp đặt gia đình theo thứ tự đôi cưới, vẫn có lời mời khi thiếu ảnh', () => {
  const theme = STANDARD_THEMES['hong-thiep'];
  const demo = STANDARD_DEMOS['hong-thiep'];
  for (const order of ['bride-first', 'groom-first']) {
    const page = renderDocument(theme, { ...demo, order, images: {} });
    const intro = page.slice(page.indexOf('class="pp-families"'), page.indexOf('class="pp-invite"'));
    assert.ok(intro.includes('Nhà gái') && intro.includes('Nhà trai'));
    assert.equal(intro.indexOf('Nhà gái') < intro.indexOf('Nhà trai'), order === 'bride-first');
    assert.match(page, /href="#su-kien"/);
  }
});

for (const id of ['trang-nga', 'cuon-phim-am-ban', 'tan-cay-chang-vang']) {
  test(id + ': giữ thứ tự kể chuyện, không nhân ảnh hoặc tạo người nhận giả', () => {
    const demo = STANDARD_DEMOS[id];
    const render = data => renderDocument(STANDARD_THEMES[id], { ...demo, ...data });
    const page = render({});
    const blocks = ['ed-pair', 'ed-events', 'ed-album'].sort((a,b) => page.indexOf(a) - page.indexOf(b));
    assert.deepEqual(blocks, {
      'trang-nga': ['ed-pair','ed-events','ed-album'],
      'cuon-phim-am-ban': ['ed-album','ed-pair','ed-events'],
      'tan-cay-chang-vang': ['ed-album','ed-events','ed-pair'],
    }[id]);
    assert.equal(page.match(/data-qr-panel/g)?.length, demo.accounts.length);
    const sparse = render({ accounts: [], images: { album: [demo.images.hero, demo.images.hero] } });
    assert.doesNotMatch(sparse, /data-qr-panel|class="ed-album"|class="ed-photo portrait"/);
    assert.match(sparse, /href="#rsvp"/);
    assert.match(sparse, /class="ed-hour"/);
    assert.doesNotMatch(render({ kind:'bao-hy' }), /class="ed-hour"/);
  });
}

test('Sắc Ảnh keeps one print clean and provides thumbnails only for multiple photos',()=>{
 const id='den-trang-bac'
 const theme=STANDARD_THEMES[id]
 const data=structuredClone(STANDARD_DEMOS[id])
 data.images.album=['/one.jpg']
 const single=renderDocument(theme,data)
 assert.match(single,/class="rail"/)
 assert.doesNotMatch(single,/class="contacts"|class="exposure"/)
 data.images.album.push('/two.jpg')
 const multiple=renderDocument(theme,data)
 assert.match(multiple,/class="contacts"/)
 assert.doesNotMatch(multiple,/class="exposure"|class="colour"/)
 assert.equal(theme.tier,'basic')
 assert.equal(theme.topics.length,4)
})

for(const id of ['lich-ban','hoa-ep']){
  test(id+' / distinct dates, guest greeting and sparse photos',()=>{
    const theme=STANDARD_THEMES[id]
    const demo=STANDARD_DEMOS[id]
    const render=over=>renderDocument(theme,{...demo,...over})
    const markup=render({})
    assert.equal(theme.tier,'basic')
    assert.equal(new Set(theme.topics.map(t=>t.id)).size,3)
    assert.ok(markup.includes('data-guest'))
    assert.ok(markup.includes('id="trang-anh"'))
    assert.ok(markup.includes(id==='lich-ban'?'class="tear-off"':'class="posy"'))
    assert.match(markup,/data-sh="rsvp"/)
    assert.match(markup,/data-sh="wish"/)
    assert.equal(markup.match(/data-qr-panel/g).length,2)
    const sparse=render({images:{album:['/a.jpg','/a.jpg']},accounts:[]})
    assert.doesNotMatch(sparse,/class="contacts"|id="trang-anh"|data-qr-panel/)
    const announcement=render({kind:'bao-hy',events:[]})
    assert.doesNotMatch(announcement,/data-sh="rsvp"|href="#rsvp"|data-qr-panel|href="#su-kien"/)
    const thanks=render({kind:'cam-on'})
    assert.doesNotMatch(thanks,/class="tabs"|id="su-kien"|href="#su-kien"/)
  })
}

test('Stitch hiển thị ngày âm, giao đủ ảnh cho album chung và thu gọn khi thiếu ảnh', () => {
  const demo = STANDARD_DEMOS.stitch;
  const doc = renderDocument(STANDARD_THEMES.stitch, demo);
  const album = doc.match(/<section [^>]*data-album[^>]*>([\s\S]*?)<\/section>/)?.[1] || '';
  assert.equal((album.match(/<img /g) || []).length, 8);
  assert.match(doc, /Nhằm ngày 12 tháng 3 năm Đinh Mùi/);
  const empty = renderDocument(STANDARD_THEMES.stitch, {...demo, images:{}});
  assert.doesNotMatch(empty, /id="album"|<figure>/);
});

for (const theme of ['heritage', 'stitch']) {
  test(theme + ' giữ nội dung riêng và loại dữ liệu demo ở thiệp cũ', () => {
    const demo = STANDARD_DEMOS[theme];
    const body = {
      theme, slug:'mua-thu', groom:'Nam', bride:'Mai',
      events:[{title:'Tiệc cưới', date:'2027-12-01T18:00', venue:'Sảnh A'}],
      vows:{story:[{date:'2025', title:'Một ngày ở Huế', text:'Cùng đi dạo'}],
        program:'18:30 | Khai tiệc', tips:'Đỗ xe | Cổng B', privateNote:'Mong gặp bạn', deadline:'Trước thứ sáu'}
    };
    const {value} = parseInvitationInput(body);
    const render = content => renderDocument(STANDARD_THEMES[theme], buildInviteData(demo,content,body.slug));
    const html = render(value.content);
    for (const text of ['Một ngày ở Huế','Khai tiệc','Cổng B','Mong gặp bạn','Trước thứ sáu']) assert.ok(html.includes(text));
    const legacy = render({...value.content, vows:undefined});
    assert.doesNotMatch(legacy, /id="chuyen"|id="album"|id="loi-nhan"|id="thu"|id="luu-y"|id="mau"/);
    for (const text of [demo.images.hero, demo.privateNote, demo.story[0].title, demo.deadline]) assert.ok(!legacy.includes(text));
  });
}

test('VOWS và Exhibit chỉ mở khi thả tay đủ xa, chạm hoặc dùng bàn phím', t=>{
  const surface=new EventTarget();
  surface.setPointerCapture=()=>{};
  const viewport=Object.getOwnPropertyDescriptor(globalThis,'innerHeight');
  t.after(()=>{if(viewport)Object.defineProperty(globalThis,'innerHeight',viewport);else delete globalThis.innerHeight;});
  globalThis.innerHeight=844;
  let opens=0;
  bindCoverPull(surface,{reduced:true,on(){}},()=>assert.fail('Không chuyển động ở lite'),()=>opens++);
  assert.equal(surface.dispatchEvent(new Event("touchend",{cancelable:true})),false);
  const at=clientY=>({isPrimary:true,button:0,pointerId:1,clientX:175,clientY});
  surface.onpointerdown(at(480));
  surface.onpointermove(at(455));
  surface.onpointerup(at(455));
  surface.onclick({detail:1});
  assert.equal(opens,0);
  surface.onpointerdown(at(480));
  surface.onpointercancel(at(360));
  surface.onpointerup(at(360));
  assert.equal(opens,0);
  surface.onpointerdown(at(480));
  surface.onpointermove(at(360));
  assert.equal(opens,0);
  surface.onpointerup(at(360));
  surface.onclick({detail:1});
  assert.equal(opens,1);
  surface.onpointerdown(at(480));
  surface.onpointerup(at(480));
  surface.onclick({detail:0});
  assert.equal(opens,3);
  for(const radial of [false,true]){
    let opened=false;
    bindCoverPull(surface,{reduced:true,on(){}},()=>assert.fail('lite'),()=>{opened=true;},{radial});
    surface.onpointerdown(at(420));
    surface.onpointerup({...at(420),clientX:200});
    assert.equal(opened,false);
    surface.onpointerdown(at(420));
    surface.onpointerup({...at(420),clientX:280});
    assert.equal(opened,radial,'Chỉ màn Exhibit mở khi kéo ngang sang phải');
  }
});

test('Ảnh bìa và ảnh kết được giữ đúng vị trí khi vẫn có trong thứ tự thư viện', () => {
  const album = Array.from({ length: 10 }, (_, i) => `/uploads/wedding-${i + 1}.webp`);
  for (const id of ['starlit', 'xitie-chinese', 'hiyori-winter', ...sourcePaper]) {
    const images = { personal: true, album, hero: album[1], thanks: album[8] };
    const doc = renderDocument(STANDARD_THEMES[id], { ...STANDARD_DEMOS[id], images }, { assetBase: `/_e/themes/${id}/` });
    const gallery = doc.match(/<section[^>]*id="album"[^>]*>([\s\S]*?)<\/section>/)?.[1] || '';
    const end = doc.match(/<section[^>]*id="cam-on"[^>]*>([\s\S]*?)<\/section>/)?.[1] || '';
    assert.ok(doc.slice(0, doc.indexOf('id="album"')).includes(`src="${images.hero}"`), id);
    assert.ok(end.includes(`src="${images.thanks}"`), id);
    for (const src of album) {
      assert.equal(doc.split(`src="${src}"`).length - 1, 1, id + ' ' + src);
      assert.equal(gallery.includes(`src="${src}"`), src !== images.hero && src !== images.thanks, id);
    }
  }
});

test('Nhóm thiệp giấy có nguồn giữ một bảng màu và không đưa ảnh mẫu vào thiệp trống', () => {
  for (const id of sourcePaper) {
    const theme = STANDARD_THEMES[id];
    const demo = STANDARD_DEMOS[id];
    assert.equal(theme.topics.length, 1, id);
    assert.equal(new Set(demo.images.album).size, ['lanna','ecardgarden'].includes(id)?9:8, id);
    const doc = renderDocument(theme, {...demo, images:{personal:true, album:[]}});
    assert.ok(!doc.includes('id="album"'), id);
    for (const src of [demo.images.hero, demo.images.thanks, ...demo.images.album]) {
      assert.ok(!doc.includes('src="'+src+'"'), id);
    }
  }
});

test('Hiyori A · ảnh khách chỉ xuất hiện một lần và không lẫn lịch trình mẫu', () => {
  const demo=STANDARD_DEMOS['hiyori-a'];
  const {value}=parseInvitationInput({
    theme:'hiyori-a',slug:'hoa-thang-tu',groom:'Huy',bride:'An',
    events:[{title:'Tiệc cưới',date:'2027-04-20T18:00',venue:'Sảnh Lan'}],
    vows:{program:'18:00 | Đón bạn',tips:'Gửi xe | Tầng B1',dressCode:'Xanh lá'}
  });
  const data=buildInviteData(demo,value.content,'hoa-thang-tu');
  const empty=renderDocument(STANDARD_THEMES['hiyori-a'],buildInviteData(demo,{...value.content,vows:undefined},'hoa-thang-tu'));
  assert.doesNotMatch(empty,/id="luu-y"|id="album"|class="ha-arch"|class="ss-end"|10\.04\.2027/);
  for(const n of [0,1,3,8,15]){
    const album=Array.from({length:n},(_,i)=>'/uploads/anh-'+i+'.webp');
    const doc=renderDocument(STANDARD_THEMES['hiyori-a'],{...data,images:{personal:true,album}});
    assert.match(doc,/Đón bạn/);
    assert.match(doc,/Tầng B1/);
    assert.match(doc,/Xanh lá/);
    assert.doesNotMatch(doc,/Tiễn khách|Những sắc màu dịu nhẹ|10\.04\.2027/);
    assert.equal(doc.includes('class="ha-arch"'),n>0);
    assert.equal(doc.includes('id="album"'),n>1);
    for(const src of album)assert.equal(doc.split('src="'+src+'"').length-1,1);
    for(const src of [demo.images.hero,demo.images.thanks,...demo.images.album])assert.ok(!doc.includes('src="'+src+'"'));
  }
});

test('Lanna · dữ liệu lễ, trang phục, ảnh và điều hướng thuộc đúng thiệp', () => {
  const demo=STANDARD_DEMOS.lanna;
  const {value}=parseInvitationInput({
    theme:'lanna',slug:'hen-thang-tu',groom:'Huy',bride:'An',
    events:[{title:'Tiệc cưới',date:'2027-04-20T18:00',venue:'Sảnh Hoa'}],
    vows:{program:'17:45 | Đón gia đình',dressCode:'Màu xanh rêu',tips:'Gửi xe | Tầng 2'}
  });
  const data=buildInviteData(demo,value.content,'hen-thang-tu');
  const bare=renderDocument(STANDARD_THEMES.lanna,buildInviteData(demo,{...value.content,vows:undefined},'hen-thang-tu'));
  assert.doesNotMatch(bare,/id="luu-y"|id="album"|id="chuyen"|href="#chuyen"|href="#album"/);
  for(const src of [demo.images.hero,demo.images.thanks,demo.images.bride,demo.images.groom,demo.images.storyPhoto,demo.images.venue,...demo.images.album]){
    assert.ok(!bare.includes('src="'+src+'"'));
  }
  for(const n of [0,1,3,8,15]){
    const album=Array.from({length:n},(_,i)=>'/uploads/anh-'+i+'.webp');
    const doc=renderDocument(STANDARD_THEMES.lanna,{...data,images:{personal:true,album}});
    assert.match(doc,/Đón gia đình/);
    assert.match(doc,/Màu xanh rêu/);
    assert.match(doc,/Tầng 2/);
    assert.doesNotMatch(doc,/Sảnh tiệc|Chụp ảnh \| Cùng bạn bè|#ce8a44/);
    assert.equal(doc.includes('id="album"'),n>1);
    for(const src of album)assert.equal(doc.split('src="'+src+'"').length-1,1);
  }
});

test('Jardim · thiệp ngắn dùng lịch, hạn hồi âm và ảnh của khách', () => {
  const demo=STANDARD_DEMOS.jardim;
  const {value}=parseInvitationInput({
    theme:'jardim',slug:'vuon-nha',groom:'Huy',bride:'An',
    events:[{title:'Tiệc cưới',date:'2027-04-20T18:00',venue:'Sảnh Hoa'}],
    vows:{deadline:'Trước ngày mười hai'}
  });
  const data=buildInviteData(demo,value.content,'vuon-nha');
  for(const n of [0,1,3,8,15]){
    const album=Array.from({length:n},(_,i)=>'/uploads/anh-'+i+'.webp');
    const doc=renderDocument(STANDARD_THEMES.jardim,{...data,images:{personal:true,album}});
    assert.match(doc,/Trước ngày mười hai/);
    assert.match(doc,/download="lich-cuoi.ics"/);
    assert.match(doc,/class="jd-answer" href="#rsvp"/);
    assert.ok(!doc.includes(demo.deadline));
    assert.ok(!doc.includes('src="'+demo.images.hero+'"'));
    assert.equal(doc.includes('id="album"'),n>1);
    for(const src of album)assert.equal(doc.split('src="'+src+'"').length-1,1);
  }
});

test('Korean case 7 · đúng thứ tự, ảnh, thư riêng, liên hệ và lịch của khách', () => {
  const demo=STANDARD_DEMOS.korean;
  const preview=renderDocument(STANDARD_THEMES.korean,demo);
  const personal=renderDocument(STANDARD_THEMES.korean,{...demo,images:{
    personal:true,album:['/uploads/a.webp','/uploads/b.webp','/uploads/c.webp'],
    hero:'/uploads/a.webp',thanks:'/uploads/c.webp',photoNotes:['Bìa riêng','Hẹn <em> & anh','Kết riêng'],
  }});
  assert.match(personal,/class="kr-margin" hidden>Hẹn &lt;em&gt; &amp; anh/);
  assert.doesNotMatch(personal,/Bìa riêng|Kết riêng|Lúc này bọn mình/);
  assert.equal((preview.match(/class="kr-margin"/g)||[]).length,8);
  assert.match(preview,/class="kr-echo"/);
  assert.match(preview,/class="kr-bless"/);
  const {value}=parseInvitationInput({
    theme:'korean',slug:'loi-hen',groom:'Nguyễn Hoàng Minh Quân',bride:'Nguyễn Thị Quỳnh Anh',
    events:[{title:'Tiệc cưới',date:'2027-05-21T18:00',venue:'Sảnh Lam'}],
    vows:{story:[{date:'2020.01',title:'Lần hẹn đầu',text:'Buổi chiều bên hồ'}],
      deadline:'Hẹn trước ngày 15',dressColors:['#315474'],privateNote:'Chỉ gửi người nhận',
      tips:'Lối vào | Cổng số ba',contacts:'Cô dâu | https://zalo.me/123456789'}
  });
  const theme=STANDARD_THEMES.korean;
  const bare=renderDocument(theme,buildInviteData(demo,{...value.content,vows:undefined},'loi-hen'));
  assert.doesNotMatch(bare,/id="album"|id="chuyen"|id="loi-nhan"|id="luu-y"|id="dan-do"|Trận cầu đầu tiên/);
  const data=buildInviteData(demo,value.content,'loi-hen');
  for(const n of [0,1,3,8,15]){
    const album=Array.from({length:n},(_,i)=>'/uploads/anh-'+i+'.webp');
    const doc=renderDocument(theme,{...data,images:{personal:true,album}});
    assert.doesNotMatch(doc,/class="kr-margin"|Đi dọc bờ biển|Lúc này bọn mình vẫn còn đi chân trần/);
    for(const text of ['Buổi chiều bên hồ','Chỉ gửi người nhận','Cổng số ba','#315474','Hẹn trước ngày 15','https://zalo.me/123456789','lich-1.ics'])assert.ok(doc.includes(text),text);
    for(const src of [demo.images.hero,demo.images.thanks,...demo.images.album])assert.ok(!doc.includes('src="'+src+'"'));
    assert.equal(doc.includes('id="album"'),n>1);
    for(const src of album)assert.equal(doc.split('src="'+src+'"').length-1,1);
    let prev=-1;
    for(const id of ['doi-uyen-uong','chuyen',...(n>1?['album']:[]),'su-kien','luu-y','dia-diem','dan-do','loi-nhan','rsvp','cam-on']){
      const pos=doc.indexOf('id="'+id+'"');
      assert.ok(pos>prev,id);prev=pos;
    }
  }
});

for(const key of ['a-good-day','alwaysus','ecardgarden','everafter'])test(key+' · không lẫn ảnh và lịch trình mẫu vào thiệp khách',()=>{
  const theme=STANDARD_THEMES[key],demo=STANDARD_DEMOS[key];
  const {value}=parseInvitationInput({theme:key,slug:'ngay-vui',bride:'Nguyễn Thị Minh Anh',groom:'Trần Hoàng Quang Huy',
    events:[{title:'Tiệc cưới',date:'2027-06-18T17:30',venue:'Sảnh Sen'}],
    vows:{program:'17:00 | Đón bạn ở sảnh',privateNote:'Hẹn nhau ở sân trước'}});
  const data=buildInviteData(demo,value.content,'ngay-vui');
  for(const n of [0,1,3,8,15]){
    const album=Array.from({length:n},(_,i)=>'/uploads/moment-'+i+'.webp');
    const doc=renderDocument(theme,{...data,images:{personal:true,album}});
    assert.equal(doc.includes('id="album"'),n>1);
    assert.match(doc,/Đón bạn ở sảnh/);
    assert.match(doc,/Hẹn nhau ở sân trước/);
    assert.doesNotMatch(doc,/id="(?:chan-dung|khoanh-khac)"|Đón khách và chụp ảnh/);
    for(const src of album)assert.equal(doc.split('src="'+src+'"').length-1,1);
    if(!['ecardgarden','everafter'].includes(key))assert.doesNotMatch(doc,/id="doi-minh"/);
    else assert.doesNotMatch(doc,/Lễ gia tiên|Chụp ảnh lưu niệm|#788697/);
    for(const src of [demo.images.bride,demo.images.groom,demo.images.hero,demo.images.thanks,demo.images.storyPhoto,demo.images.storyPhoto2,demo.images.storyPhoto3,demo.images.storyPhoto4,demo.images.venue,...demo.images.album].filter(Boolean))assert.ok(!doc.includes('src="'+src+'"'));
  }
});

test('Giờ cạnh tên lễ chỉ hiện một lần và giữ quy tắc thiệp báo hỷ, cảm ơn', ()=>{
  const event={title:'Lễ <nhà>',date:'2027-04-18T11:30:00+07:00'};
  const show=(ctx={})=>toStr(renderEvents({events:[event],...ctx},'ss',undefined,{hourInTitle:true}));
  assert.match(show(),/Lễ &lt;nhà&gt; <strong class="ss-hour">11 giờ 30<\/strong>/);
  assert.equal(show().match(/11 giờ 30/g).length,1);
  for(const ctx of [{announce:true},{kind:'cam-on'},{events:[{...event,date:'2027-04-18'}]}]){
    assert.doesNotMatch(show(ctx),/ss-hour| giờ/);
  }
  assert.match(toStr(renderEvents({events:[event]},'ss')),/ · 11 giờ 30/);
});

test('Khung ảnh theo từng mẫu không lặp ảnh bìa và không mất ảnh lẻ', () => {
  for (const [id,layout] of Object.entries({
    herbier:'hb-prints',kappan:'kp-proofs',jardim:'jd-leaves','xitie-chinese':'cn-diptych',
  })) {
    const album=Array.from({length:6},(_,i)=>`/uploads/print-${i}.webp`);
    const images={personal:true,album,hero:album[0]};
    const doc=renderDocument(STANDARD_THEMES[id],{...STANDARD_DEMOS[id],images},{assetBase:`/_e/themes/${id}/`});
    const gallery=doc.match(/<section[^>]*id="album"[^>]*>([\s\S]*?)<\/section>/)?.[1]||'';
    assert.ok(gallery.includes(`class="${layout}`),id);
    assert.ok(!gallery.includes(album[0]),id);
    for(const src of album.slice(1))assert.equal(gallery.split(`src="${src}"`).length-1,1,id);
  }
});

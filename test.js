// Chạy: node test.js
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { THUC_PHAM, CACH, NHOM, MON } = require('./data.js');
const C = require('./calc.js');

let hong = 0;
const test = (ten, f) => { try { f(); console.log('✓', ten); } catch (e) { hong++; console.log('✗', ten, '\n   ', e.message); } };
const gan = (a, b, s = 1) => assert(Math.abs(a - b) <= s, `${a} khác ${b}`);
const maMon = new Set(fs.readFileSync(path.join(__dirname, 'sources/mon_an_vien_dinh_duong.txt'), 'utf8').trim().split('\n').map(d => d.split('|')[0]));

test('Món nào cũng có trong danh mục món ăn của Viện Dinh dưỡng, không trùng', () => {
  MON.forEach(m => assert(maMon.has(m.ma), `${m.ten}: không có mã ${m.ma}`));
  assert.strictEqual(new Set(MON.map(m => m.ten)).size, MON.length);
  assert.strictEqual(new Set(MON.map(m => m.ma)).size, MON.length);
});
test('Nguyên liệu đều có trong bảng, thực phẩm đều có nguồn và mã', () => {
  MON.forEach(m => { assert(NHOM[m.nhom] && CACH[m.cach], m.ten); m.nl.forEach(([k, g]) => assert(THUC_PHAM[k] && g > 0, `${m.ten}: ${k}`)); });
  Object.values(THUC_PHAM).forEach(t => assert(t.nguon && t.ma && t.kcal > 1 && t.trangThai, t.ten));
});
test('Rau, Thịt, Cá, Canh không có tinh bột', () => {
  MON.filter(m => m.nhom !== 'bot').forEach(m => m.nl.forEach(([k]) => assert(THUC_PHAM[k].loai !== 'tinh_bot', `${m.ten}: ${k}`)));
});
const CAN = { rau: [100, 150, 200], canh: [100, 150, 200], thit: [150, 200, 250, 300], ca: [150, 200, 250, 300], bot: [200, 300, 400, 500] };
for (const n in CAN) test(`${NHOM[n].ten}: ít nhất 5 món mỗi mức`, () => {
  const d = CAN[n].map(m => [m, C.monHopLe(n, m).length]);
  assert(d.every(x => x[1] >= 5), d.map(x => x.join(': ')).join(', '));
});
test('Món hợp lệ đạt đủ điều kiện hệ số, làm tròn, sai số, tổng', () => {
  for (const n in NHOM) for (const muc of C.MUC_CALO) for (const m of C.monHopLe(n, muc)) {
    assert(m.heSo >= 0.75 && m.heSo <= 1.3, m.ten);
    assert(Math.abs(m.kcal - muc) <= Math.max(muc * 0.05, 10), `${m.ten} ${muc}`);
    let tong = 0, gram = 0;
    m.dong.forEach(d => {
      const t = THUC_PHAM[d.khoa], le = ['dau', 'gia_vi'].includes(t.loai) || t.trangThai === 'khô';
      assert(d.gram > 0 && d.gram % (le ? 1 : 5) === 0, `${m.ten}: ${t.ten} ${d.gram}g`);
      tong += Math.round(d.gram * t.kcal / 100);
      if (!['dau', 'gia_vi', 'nuoc_dung'].includes(t.loai)) gram += d.gram;
    });
    assert.strictEqual(tong, m.kcal); assert.strictEqual(gram, m.gram);
    assert.strictEqual(m.dong.some(d => d.khoa === 'dauan'), CACH[m.cach].dau > 0, m.ten);
  }
});
test('Quay lại không trùng món vừa rồi', () => {
  for (const n in CAN) for (const muc of CAN[n]) { let truoc = null; for (let i = 0; i < 200; i++) { const m = C.quay(n, muc, truoc); assert(m && m.id !== truoc); truoc = m.id; } }
});
test('3 món mức 200 (rau, thịt, canh): 570 đến 630 kcal', () => {
  for (let i = 0; i < 500; i++) { const t = C.tongKcal(['rau', 'thit', 'canh'].map(n => C.quay(n, 200))); assert(t >= 570 && t <= 630, t); }
});
test('Quay lại combo thì giữ đúng món đã chọn giữ', () => {
  let doi = 0;
  for (const com of [false, true]) for (let i = 0; i < 10; i++) {
    const a = C.quayCombo(com, 500, null), giu = [a.mon[0].id], b = C.quayCombo(com, 500, a.khoa, giu);
    if (b) { doi++; assert(b.khoa !== a.khoa); assert(b.mon.some(m => m.id === giu[0])); }
    assert.strictEqual(C.quayCombo(com, 500, a.khoa, a.mon.map(m => m.id)), null);
  }
  assert(doi > 10, 'giữ 1 món mà không đổi được món kia');
});
for (const com of [false, true]) test(`Combo ${com ? 'có' : 'không'} cơm: đủ 3 món, 400 đến 700g, lệch tối đa 5%`, () => {
  const dem = C.MUC_COMBO.map(muc => {
    const ds = C.comboHopLe(com, muc);
    ds.forEach(x => {
      assert.strictEqual(x.mon.length, 3); assert.strictEqual(new Set(x.mon.map(m => m.id)).size, 3);
      assert(x.gram >= 400 && x.gram <= 700 && Math.abs(x.kcal - muc) <= muc * 0.05, x.khoa);
      assert.strictEqual(x.kcal, x.mon.reduce((a, m) => a + m.kcal, 0));
      const tb = x.mon.filter(m => m.dong.some(d => THUC_PHAM[d.khoa].loai === 'tinh_bot')).length;
      assert.strictEqual(tb, com ? 1 : 0);
    });
    let k = null; if (ds.length > 1) for (let i = 0; i < 5; i++) { const x = C.quayCombo(com, muc, k); assert(x.khoa !== k); k = x.khoa; }
    return `${muc}: ${ds.length}`;
  });
  console.log('   ', dem.join(', '));
  assert(C.MUC_COMBO.filter(m => m >= 400).every(m => C.comboHopLe(com, m).length >= 20), 'thiếu combo');
});
test('Tìm món theo nguyên liệu', () => {
  const ten = c => C.timMon(c).mon.map(m => m.ten), co = (c, t) => assert(ten(c).includes(t), `"${c}" thiếu ${t}: ${ten(c)}`), ko = (c, t) => assert(!ten(c).includes(t), `"${c}" thừa ${t}`);
  co('cà chua, đậu hũ', 'Đậu hũ sốt cà chua'); co('dau hu', 'Đậu hũ luộc'); co('đậu phụ', 'Đậu hũ luộc'); co('thịt heo', 'Thịt kho tàu'); co('thịt lợn', 'Thịt kho tàu');
  co('thịt gà', 'Gà xào sả ớt'); co('thit bo', 'Bò lúc lắc'); co('cá', 'Cá lóc kho'); co('TÔM', 'Tôm hấp'); co('phở', 'Phở gà');
  ko('cá', 'Tôm sốt cà chua'); ko('gà', 'Cá lóc kho'); ko('thịt bò', 'Thịt kho tàu'); ko('đậu hũ', 'Tôm hấp');
  assert.strictEqual(ten('').length, MON.length); assert.strictEqual(ten('xyz').length, 0); assert.strictEqual(C.timMon('tôm, gan heo').du, false);
  MON.forEach(m => assert(C.mucCuaMon(m).length, `${m.ten} không có mức nào`));
});
test('Tìm trái cây, sữa chua, kem, chè', () => {
  const { AN_VAT } = require('./data.js'), ten = c => C.timAnVat(c).map(a => THUC_PHAM[a.khoa].ten);
  AN_VAT.forEach(a => assert(THUC_PHAM[a.khoa] && a.gram > 0, a.khoa));
  assert.strictEqual(ten('sữa chua').length, 3); assert.strictEqual(ten('kem').length, 3); assert(ten('trai cay').length >= 30); assert(ten('chè').includes('Chè Thái'));
  assert(ten('xoai').includes('Xoài chín')); assert(ten('chuối').length >= 3); assert.deepStrictEqual(ten('thịt bò'), []); assert.deepStrictEqual(ten(''), []);
  MON.forEach(m => m.nl.forEach(([k]) => assert(THUC_PHAM[k].loai !== 'an_vat', m.ten)));
});
test('Còn lại, xóa món, sang ngày mới', () => {
  const an = [{ kcal: 800 }, { kcal: 200 }];
  assert.strictEqual(C.conLai(1500, an), 500);
  assert.strictEqual(C.conLai(1500, an.slice(0, 1)), 700);
  const moi = C.sangNgay({ ngay: '2026-12-15', daAn: an, bua: [1] }, '2026-12-16');
  assert.strictEqual(C.tongKcal(moi.daAn), 0);
  assert.strictEqual(C.ngayCua(new Date(2026, 11, 16, 0, 30)), '2026-12-16');
});
test('Lịch: ngày cũ được cất lại, tuần bắt đầu thứ 2', () => {
  let l = { ngay: '2026-12-15', daAn: [{ kcal: 900 }], bua: [] };
  l = C.sangNgay(l, '2026-12-16'); assert.strictEqual(C.tongKcal(C.anNgay(l, '2026-12-15')), 900); assert.strictEqual(C.anNgay(l, '2026-12-16').length, 0);
  l = C.sangNgay({ ...l, daAn: [{ kcal: 300 }] }, '2026-12-18');
  assert.strictEqual(C.tongKcal(C.anNgay(l, '2026-12-16')), 300); assert.strictEqual(C.tongKcal(C.anNgay(l, '2026-12-15')), 900);
  assert.deepStrictEqual([C.tuanCua('2026-12-16')[0], C.tuanCua('2026-12-20')[6], C.tuanCua('2027-01-01')[0]], ['2026-12-14', '2026-12-20', '2026-12-28']);
});
test('Kết quả AI được dọn trước khi dùng', () => {
  assert.deepStrictEqual(C.donKetQua({ mon: [{ ten: ' Phở bò ', gram: 500, kcal: 450.4 }, { ten: '', kcal: 5 }, { ten: 'x', kcal: 'abc' }, { ten: 'y', kcal: 99999 }, null] }), [{ ten: 'Phở bò', kcal: 450, gram: 500 }]);
  assert.deepStrictEqual(C.donKetQua(null), []); assert.deepStrictEqual(C.donKetQua({ mon: 'x' }), []);
});
test('Ghi món đã ăn: chỉ nhập lượng, app tự tính calo', () => {
  const { MON_NGOAI } = require('./data.js'), goc = new Map(fs.readFileSync(path.join(__dirname, 'sources/mon_an_ngoai.txt'), 'utf8').trim().split('\n').map(d => d.split('|')).map(d => [d[0], Number(d[1])]));
  assert(MON_NGOAI.length >= 150); MON_NGOAI.forEach(([ten, dv, kcal, , ma]) => assert(ten && dv && kcal > 0 && goc.get(ma) === kcal, ten));
  assert.deepStrictEqual(C.tachLuong('2 ly nước mía'), { so: 2, g: false, ten: 'nước mía' }); assert.deepStrictEqual(C.tachLuong('1,5kg xoài'), { so: 1500, g: true, ten: 'xoài' });
  assert.strictEqual(C.tachLuong('7 up').ten, 'up'); assert.strictEqual(C.tachLuong('gà nướng').so, null);
  const dau = q => C.timDaAn(q)[0], k = q => C.kcalDaAn(dau(q));
  assert.strictEqual(k('2 ly nước mía'), 458); assert.strictEqual(k('coca'), 139); assert.strictEqual(dau('phở bò').ten.startsWith('Phở bò'), true);
  const com = C.timDaAn('150g cơm trắng').find(x => x.dv[0].ten === 'g'); assert.strictEqual(C.kcalDaAn(com), 195);
  assert.strictEqual(C.kcalDaAn(C.timDaAn('200g dưa hấu').find(x => x.ten === 'Dưa hấu')), 36);
  ['trà sữa', 'tra sua', 'cơm tấm', 'bánh mì thịt', 'gà rán', 'cafe', 'bún thịt nướng', 'thịt kho', 'sữa chua', 'kem', 'nem rán', 'phở', 'hủ tiếu', 'trứng'].forEach(q => assert(C.timDaAn(q).length, 'không thấy ' + q));
  assert.deepStrictEqual(C.timDaAn('xyzabc'), []); assert.deepStrictEqual(C.timDaAn('2'), []);
  assert.strictEqual(C.kcalDaAn({ luong: NaN, chon: 0, dv: [{ ten: 'g', kcal1: 1 }] }), 0);
});
test('Mục tiêu ngày', () => {
  const f = (gioi, tuoi, kg, cm, vanDong, thamHut) => C.mucTieuNgay({ gioi, tuoi, kg, cm, vanDong, thamHut });
  let r = f('nu', 24, 50, 160, 'nhe', 'nhe'); gan(r.bmr, 1219); gan(r.duyTri, 1676); gan(r.mucTieu, 1509);
  r = f('nam', 24, 65, 170, 'vua', 'vua'); gan(r.bmr, 1598); gan(r.duyTri, 2476); gan(r.mucTieu, 2105);
  r = f('nu', 30, 45, 150, 'it', 'vua'); assert(r.chamSan); gan(r.mucTieu, 1200);
  r = f('nu', 24, 42, 160, 'nhe', 'vua'); gan(r.bmi, 16.4, 0.05); assert(r.khoaThamHut); assert.strictEqual(r.mucTieu, r.duyTri);
  assert(f('nu', 17, 50, 160, 'nhe', 'nhe').duoi18);
});
test('Chặn số nhập vô lý', () => {
  const k = x => C.kiemTraThongTin({ tuoi: '24', kg: '50', cm: '160', ...x }).hopLe;
  assert(k({}) && k({ kg: '50,5' }));
  [{ tuoi: '' }, { kg: '-5' }, { cm: '1.6' }, { cm: '1,6' }, { cm: 'abc' }, { tuoi: '200' }].forEach(x => assert(!k(x), JSON.stringify(x)));
});
console.log(hong ? `\n${hong} test hỏng` : '\nTất cả đều pass');
process.exit(hong ? 1 : 0);

// Toàn bộ phần tính toán. Không đụng tới giao diện nên test được bằng Node.
const D = typeof module !== 'undefined' ? require('./data.js') : { THUC_PHAM, CACH, NHOM, MON, LOAI_AN_VAT, AN_VAT, MON_NGOAI };

const MUC_CALO = [100, 150, 200, 250, 300, 400, 500, 600];
const HE_SO = [0.75, 1.3];
const VAN_DONG = { it: 1.2, nhe: 1.375, vua: 1.55, nhieu: 1.725 };
const THAM_HUT = { 0: 0, nhe: 0.10, vua: 0.15 };
const GIAM_TOI_DA = 500;

const kcalCua = (khoa, gram) => Math.round(gram * D.THUC_PHAM[khoa].kcal / 100);
const khongTinhGram = loai => loai === 'gia_vi' || loai === 'dau' || loai === 'nuoc_dung';

// Nguyên liệu gốc của món + dòng dầu tính theo cách chế biến
function nguyenLieuGoc(mon) {
  const nang = mon.nl.reduce((t, [k, g]) => t + (khongTinhGram(D.THUC_PHAM[k].loai) ? 0 : g), 0);
  const dau = D.CACH[mon.cach].dau * nang / 100;
  return dau > 0 ? [...mon.nl, ['dauan', dau]] : mon.nl;
}

const kcalGoc = mon => nguyenLieuGoc(mon).reduce((t, [k, g]) => t + g * D.THUC_PHAM[k].kcal / 100, 0);

function lamTron(khoa, gram) {
  const t = D.THUC_PHAM[khoa];
  const buoc = t.loai === 'dau' || t.loai === 'gia_vi' || t.trangThai === 'khô' ? 1 : 5;
  return Math.max(buoc, Math.round(gram / buoc) * buoc);
}

const lechChoPhep = muc => Math.max(muc * 0.05, 10);

// Nhân gram cả món theo hệ số, làm tròn rồi tính lại calo
function nhanMon(mon, heSo) {
  const dong = nguyenLieuGoc(mon).map(([khoa, g]) => {
    const gram = lamTron(khoa, g * heSo);
    return { khoa, gram, kcal: kcalCua(khoa, gram) };
  });
  const kcal = dong.reduce((t, d) => t + d.kcal, 0);
  const gram = dong.reduce((t, d) => t + (khongTinhGram(D.THUC_PHAM[d.khoa].loai) ? 0 : d.gram), 0);
  return { id: mon.id, ten: mon.ten, nhom: mon.nhom, cach: mon.cach, heSo, dong, kcal, gram };
}

// Chỉnh món về đúng mức calo. Trả về null nếu món không hợp với mức đó.
function tinhMon(mon, muc) {
  const heSo = muc / kcalGoc(mon);
  if (heSo < HE_SO[0] || heSo > HE_SO[1]) return null;
  const m = nhanMon(mon, heSo);
  return Math.abs(m.kcal - muc) <= lechChoPhep(muc) ? { ...m, muc } : null;
}

const monHopLe = (nhom, muc) => D.MON.filter(m => m.nhom === nhom).map(m => tinhMon(m, muc)).filter(Boolean);

// Random 1 món, bỏ qua món vừa rồi. Trả về null nếu không còn món nào khác.
function quay(nhom, muc, idVuaRoi) {
  const ds = monHopLe(nhom, muc).filter(m => m.id !== idVuaRoi);
  return ds.length ? ds[Math.floor(Math.random() * ds.length)] : null;
}

// ----- Combo 3 món -----
const MUC_COMBO = [300, 400, 500, 600, 700, 800];
const GRAM_COMBO = [400, 700];
const COM = { id: 'com', ten: 'Cơm trắng', nhom: 'bot', cach: 'com', nl: [['com', 130]] };

// Nguyên liệu nặng nhất, để không ghép 2 món cùng nguyên liệu chính (bí đỏ xào + canh bí đỏ)
const chinh = mon => mon.nl.filter(([k]) => !khongTinhGram(D.THUC_PHAM[k].loai)).reduce((a, b) => (b[1] > a[1] ? b : a))[0];

// Ghép thử 1 bộ món. Trả về null nếu không đạt calo hoặc gram.
function tinhCombo(bo, muc) {
  if (new Set(bo.map(chinh)).size < bo.length) return null;
  const heSo = muc / bo.reduce((t, m) => t + kcalGoc(m), 0);
  if (heSo < HE_SO[0] || heSo > HE_SO[1]) return null;
  const mon = bo.map(m => nhanMon(m, heSo));
  const kcal = mon.reduce((t, m) => t + m.kcal, 0), gram = mon.reduce((t, m) => t + m.gram, 0);
  if (Math.abs(kcal - muc) > muc * 0.05 || gram < GRAM_COMBO[0] || gram > GRAM_COMBO[1]) return null;
  return { khoa: bo.map(m => m.id).join('-'), mon, kcal, gram, muc };
}

// Không cơm: 1 thịt/cá + 1 rau + 1 canh. Có cơm: cơm + 1 thịt/cá + 1 rau hoặc canh.
function comboHopLe(coCom, muc, toiDa = Infinity) {
  const nhom = (...n) => D.MON.filter(m => n.includes(m.nhom)), ra = [];
  const b2 = coCom ? [COM] : nhom('canh'), b3 = coCom ? nhom('rau', 'canh') : nhom('rau');
  for (const a of nhom('thit', 'ca')) for (const b of b3) for (const c of b2) {
    const x = tinhCombo([a, b, c], muc);
    if (x) ra.push(x);
    if (ra.length >= toiDa) return ra;
  }
  return ra;
}

// giu: id các món muốn giữ lại, chỉ quay món còn lại
function quayCombo(coCom, muc, khoaVuaRoi, giu = []) {
  const ds = comboHopLe(coCom, muc).filter(x => x.khoa !== khoaVuaRoi && giu.every(id => x.mon.some(m => m.id === id)));
  return ds.length ? ds[Math.floor(Math.random() * ds.length)] : null;
}

// ----- Tìm món theo nguyên liệu -----
const thuong = s => s.normalize('NFC').toLowerCase().trim();
const boDau = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
// Tên gọi khác của nguyên liệu
const TEN_KHAC = { dauhu: 'đậu phụ tàu hũ', caloc: 'cá quả', ngao: 'ngao', thom: 'dứa khóm', khoqua: 'mướp đắng', dualeo: 'dưa chuột', lac: 'lạc', bongcaixanh: 'súp lơ', bidao: 'bí xanh', bido: 'bí ngô', mocnhi: 'nấm mèo', gioheo: 'chân giò', suon: 'thịt lợn', thanheo: 'lợn nạc', nacvai: 'lợn', bachi: 'lợn ba rọi', tom: 'tép', caithia: 'cải chíp', misoi: 'mì trứng', hutieu: 'hủ tíu' };
const chuNL = k => { const t = D.THUC_PHAM[k]; return thuong(`${t.loai === 'thit' && !k.startsWith('trung') ? 'thịt ' : ''}${t.ten.replace(/[()]/g, '')} ${TEN_KHAC[k] || ''}`); };

// Gõ có dấu thì so có dấu, gõ không dấu thì so không dấu. Mọi từ phải có trong cùng 1 tên.
function khop(chu, tu) {
  const khongDau = boDau(tu) === tu, c = (khongDau ? boDau(chu) : chu).split(/\s+/);
  const tung = tu.split(/\s+/);
  return tung.every((t, i) => c.some(x => (i === tung.length - 1 && t.length > 2 ? x.startsWith(t) : x === t)));
}

// '' -> tất cả. 'trứng, cà chua' -> món có đủ cả hai; không có món nào đủ thì trả về món có nhiều thứ nhất.
function timMon(cau) {
  const tu = cau.split(/[,+]/).map(thuong).filter(Boolean);
  if (!tu.length) return { du: true, mon: D.MON };
  const diem = D.MON.map(m => ({ m, d: tu.filter(t => khop(thuong(m.ten), t) || m.nl.some(([k]) => khop(chuNL(k), t))).length }));
  const cao = Math.max(...diem.map(x => x.d));
  return { du: cao === tu.length, mon: cao ? diem.filter(x => x.d === cao).map(x => x.m) : [] };
}

// Trái cây, sữa chua, kem, chè: khớp 1 trong các từ đang gõ là hiện
function timAnVat(cau) {
  const tu = cau.split(/[,+]/).map(thuong).filter(Boolean);
  return D.AN_VAT.filter(a => {
    const ten = thuong(D.THUC_PHAM[a.khoa].ten.replace(/[()]/g, ''));
    return tu.some(t => khop(`${ten} ${a.khac}`, t) || khop(thuong(D.LOAI_AN_VAT[a.loai].ten.replace(',', '')), t) || khop('ăn vặt', t));
  });
}

// ----- Ghi món đã ăn: người dùng chỉ nhập lượng, app tự tính calo -----
// Mỗi món có 1 hoặc nhiều đơn vị: { ten: 'phần', kcal1: kcal của 1 đơn vị, gram1 }
let khoMon = null;
function taoKhoMon() {
  const ngoai = D.MON_NGOAI.map(([ten, dv, kcal, khac]) => ({ ten, tim: thuong(`${ten.replace(/[()]/g, '')} ${khac}`), dv: [{ ten: dv, kcal1: kcal, gram1: 0 }], luong: 1 }));
  const nau = D.MON.map(m => {
    const x = nhanMon(m, 1), dv = [{ ten: 'phần', kcal1: x.kcal, gram1: x.gram }];
    // Món có nước dùng thì không quy ra gram được vì gram chỉ tính phần cái
    if (!m.nl.some(([k]) => D.THUC_PHAM[k].loai === 'nuoc_dung')) dv.push({ ten: 'g', kcal1: x.kcal / x.gram, gram1: 1 });
    return { ten: m.ten, tim: thuong(m.ten.replace(/[()]/g, '')), dv, luong: 1 };
  });
  const tho = Object.entries(D.THUC_PHAM).filter(([, t]) => !khongTinhGram(t.loai)).map(([k, t]) => {
    const a = D.AN_VAT.find(x => x.khoa === k);
    return { ten: t.ten, phu: t.loai === 'an_vat' || t.trangThai === 'chín' ? '' : `cân lúc ${t.trangThai}`, tim: chuNL(k) + ' ' + (a ? a.khac : ''), dv: [{ ten: 'g', kcal1: t.kcal / 100, gram1: 1 }], luong: a ? a.gram : 100 };
  });
  return [...ngoai, ...nau, ...tho];
}

// '2 ly nước mía' -> { so: 2, g: false, ten: 'nước mía' }; '150g cơm' -> { so: 150, g: true, ten: 'cơm' }
function tachLuong(cau) {
  const m = thuong(cau).match(/^(\d+(?:[.,]\d+)?)\s*(kg|gram|gr|g|tô|dĩa|đĩa|ly|cốc|cái|chén|bát|phần|suất|ổ|hộp|trái|quả|lon|chai|gói|cuốn|miếng|cây|viên|trứng)?(?=\s|$)\s*(.*)$/);
  if (!m) return { so: null, g: false, ten: thuong(cau) };
  const g = /^(kg|g|gr|gram)$/.test(m[2] || '');
  return { so: docSo(m[1]) * (m[2] === 'kg' ? 1000 : 1), g, ten: m[3] };
}

function timDaAn(cau, toiDa = 8) {
  const { so, g, ten } = tachLuong(cau);
  if (!ten) return [];
  khoMon = khoMon || taoKhoMon();
  const khongDau = boDau(ten) === ten, dau = x => { const s = khongDau ? boDau(thuong(x.ten)) : thuong(x.ten); return s === ten ? 0 : s.startsWith(ten) ? 1 : s.includes(ten) ? 2 : 3; };
  return khoMon.filter(x => khop(x.tim, ten)).map((x, i) => ({ x, i, d: dau(x) })).sort((a, b) => a.d - b.d || a.i - b.i).slice(0, toiDa).map(({ x }) => {
    const iG = x.dv.findIndex(v => v.ten === 'g'), chon = g && iG >= 0 ? iG : 0;
    const dung = so > 0 && g === (x.dv[chon].ten === 'g');
    return { ...x, chon, luong: dung ? so : x.luong };
  });
}

const luongDung = (luong, dv) => luong > 0 && luong <= (dv.ten === 'g' ? 3000 : 20);
const kcalDaAn = m => (luongDung(m.luong, m.dv[m.chon]) ? Math.round(m.luong * m.dv[m.chon].kcal1) : 0);

const mucCuaMon = mon => MUC_CALO.filter(m => tinhMon(mon, m));

// Đọc số người dùng gõ, nhận cả dấu phẩy kiểu Việt Nam
function docSo(x) {
  const s = String(x == null ? '' : x).trim().replace(',', '.');
  return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
}

function kiemTraThongTin({ tuoi, kg, cm }) {
  const t = docSo(tuoi), k = docSo(kg), c = docSo(cm), loi = {};
  if (!Number.isInteger(t) || t < 1 || t > 100) loi.tuoi = 'Nhập tuổi từ 1 đến 100';
  if (!(k >= 25 && k <= 300)) loi.kg = 'Nhập cân nặng từ 25 đến 300 kg';
  if (c > 0 && c < 3) loi.cm = `Nhập theo cm nha, ví dụ ${Math.round(c * 100)}`;
  else if (!(c >= 100 && c <= 250)) loi.cm = 'Nhập chiều cao từ 100 đến 250 cm';
  return { hopLe: !Object.keys(loi).length, loi, tuoi: t, kg: k, cm: c };
}

// info: { gioi: 'nu'|'nam', tuoi, kg, cm, vanDong, thamHut }
function mucTieuNgay(info) {
  if (info.tuoi < 18) return { duoi18: true };
  const bmr = 10 * info.kg + 6.25 * info.cm - 5 * info.tuoi + (info.gioi === 'nam' ? 5 : -161);
  const duyTri = bmr * VAN_DONG[info.vanDong];
  const bmi = info.kg / (info.cm / 100) ** 2;
  const khoaThamHut = bmi < 18.5;
  const tiLe = khoaThamHut ? 0 : (THAM_HUT[info.thamHut] || 0);
  const muonAn = duyTri - Math.min(duyTri * tiLe, GIAM_TOI_DA);
  const san = Math.max(bmr, info.gioi === 'nam' ? 1500 : 1200);
  return {
    bmr: Math.round(bmr), duyTri: Math.round(duyTri), bmi, khoaThamHut,
    chamSan: tiLe > 0 && muonAn < san,
    mucTieu: Math.round(Math.min(duyTri, Math.max(san, muonAn))),
  };
}

const tongKcal = ds => ds.reduce((t, m) => t + m.kcal, 0);
const conLai = (mucTieu, daAn) => mucTieu - tongKcal(daAn);
const mucGoiY = con => MUC_CALO.filter(m => m <= con).pop() || null;

// Ngày theo giờ trên máy. Không dùng toISOString vì ở Việt Nam sẽ lệch ngày trước 7h sáng.
const ngayCua = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');

// Món đã ăn của 1 ngày: hôm nay nằm ở daAn, ngày khác nằm ở lich
const anNgay = (luu, ngay) => (ngay === luu.ngay ? luu.daAn : (luu.lich || {})[ngay] || []);

// Sang ngày mới: cất danh sách hôm cũ vào lịch, hôm nay bắt đầu lại
function sangNgay(luu, ngay) {
  if (luu.ngay === ngay) return luu;
  const lich = { ...luu.lich };
  if (luu.daAn.length) lich[luu.ngay] = luu.daAn; else delete lich[luu.ngay];
  const daAn = lich[ngay] || [];
  delete lich[ngay];
  return { ...luu, ngay, daAn, lich };
}

// 7 ngày (thứ 2 đến chủ nhật) của tuần chứa ngày đó
function tuanCua(ngay) {
  const [y, m, d] = ngay.split('-').map(Number), thu = (new Date(y, m - 1, d).getDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => ngayCua(new Date(y, m - 1, d - thu + i)));
}

// Dọn kết quả AI trả về: chỉ giữ món có tên và kcal hợp lý
function donKetQua(kq) {
  const ds = kq && Array.isArray(kq.mon) ? kq.mon : [];
  return ds.slice(0, 20).map(m => ({ ten: String((m && m.ten) || '').trim().slice(0, 60), kcal: Math.round(Number(m && m.kcal)), gram: Math.round(Number(m && m.gram)) || 0 }))
    .filter(m => m.ten && m.kcal >= 1 && m.kcal <= 5000).map(m => ({ ...m, gram: m.gram > 0 && m.gram <= 5000 ? m.gram : 0 }));
}

if (typeof module !== 'undefined') {
  module.exports = { MUC_CALO, HE_SO, nguyenLieuGoc, kcalGoc, kcalCua, khongTinhGram, lechChoPhep, tinhMon, monHopLe, quay, MUC_COMBO, GRAM_COMBO, chinh, comboHopLe, quayCombo, timMon, timAnVat, mucCuaMon, docSo, kiemTraThongTin, mucTieuNgay, tongKcal, conLai, mucGoiY, ngayCua, sangNgay, anNgay, tuanCua, donKetQua, tachLuong, timDaAn, luongDung, kcalDaAn };
}

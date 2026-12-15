// Toàn bộ phần tính toán. Không đụng tới giao diện nên test được bằng Node.
const D = typeof module !== 'undefined' ? require('./data.js') : { THUC_PHAM, CACH, NHOM, MON, COM_TRANG };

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

// Chỉnh món về đúng mức calo. Trả về null nếu món không hợp với mức đó.
function tinhMon(mon, muc) {
  const heSo = muc / kcalGoc(mon);
  if (heSo < HE_SO[0] || heSo > HE_SO[1]) return null;
  const dong = nguyenLieuGoc(mon).map(([khoa, g]) => {
    const gram = lamTron(khoa, g * heSo);
    return { khoa, gram, kcal: kcalCua(khoa, gram) };
  });
  const kcal = dong.reduce((t, d) => t + d.kcal, 0);
  if (Math.abs(kcal - muc) > lechChoPhep(muc)) return null;
  const gram = dong.reduce((t, d) => t + (khongTinhGram(D.THUC_PHAM[d.khoa].loai) ? 0 : d.gram), 0);
  return { id: mon.id, ten: mon.ten, nhom: mon.nhom, cach: mon.cach, muc, heSo, dong, kcal, gram };
}

const monHopLe = (nhom, muc) => D.MON.filter(m => m.nhom === nhom).map(m => tinhMon(m, muc)).filter(Boolean);

// Random 1 món, bỏ qua món vừa rồi. Trả về null nếu không còn món nào khác.
function quay(nhom, muc, idVuaRoi) {
  const ds = monHopLe(nhom, muc).filter(m => m.id !== idVuaRoi);
  return ds.length ? ds[Math.floor(Math.random() * ds.length)] : null;
}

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

// Sang ngày mới thì danh sách đã ăn bắt đầu lại, các phần khác giữ nguyên
const sangNgay = (luu, ngay) => (luu.ngay === ngay ? luu : { ...luu, ngay, daAn: [] });

// ===== Combo 3 món =====
const MUC_COMBO = [400, 500, 600, 700, 800];
const KIEU_COMBO = { khongBot: 'Không tinh bột', coCom: 'Có cơm' };
const GRAM_COMBO = [400, 700];
const coTinhBot = mon => mon.nl.some(([k]) => D.THUC_PHAM[k].loai === 'tinh_bot');

// Các bộ 3 món gốc (chưa nhân hệ số) theo kiểu
function boBaMon(kieu) {
  const nhom = ns => D.MON.filter(m => ns.includes(m.nhom));
  const ds = [];
  if (kieu === 'khongBot') {
    const sach = ms => ms.filter(m => !coTinhBot(m));
    for (const a of sach(nhom(['rau']))) for (const b of sach(nhom(['canh']))) for (const c of sach(nhom(['thit', 'ca']))) ds.push([a, b, c]);
  } else if (kieu === 'coCom') {
    for (const b of nhom(['thit', 'ca'])) for (const c of nhom(['rau', 'canh'])) ds.push([D.COM_TRANG, b, c]);
  }
  return ds;
}

// Nhân cả combo theo 1 hệ số rồi làm tròn gram. Trả về null nếu không đạt điều kiện.
function tinhCombo(baMon, muc, kieu) {
  const heSo = muc / baMon.reduce((t, m) => t + kcalGoc(m), 0);
  if (heSo < HE_SO[0] || heSo > HE_SO[1]) return null;
  const mon = baMon.map(m => {
    const dong = nguyenLieuGoc(m).map(([khoa, g]) => { const gram = lamTron(khoa, g * heSo); return { khoa, gram, kcal: kcalCua(khoa, gram) }; });
    return { id: m.id, ten: m.ten, nhom: m.nhom, cach: m.cach, dong,
      kcal: dong.reduce((t, d) => t + d.kcal, 0),
      gram: dong.reduce((t, d) => t + (khongTinhGram(D.THUC_PHAM[d.khoa].loai) ? 0 : d.gram), 0) };
  });
  const kcal = mon.reduce((t, m) => t + m.kcal, 0), gram = mon.reduce((t, m) => t + m.gram, 0);
  if (Math.abs(kcal - muc) > muc * 0.05) return null;
  if (gram < GRAM_COMBO[0] || gram > GRAM_COMBO[1]) return null;
  return { khoa: mon.map(m => m.id).join('-'), kieu, muc, heSo, mon, kcal, gram };
}

const comboHopLe = (muc, kieu) => boBaMon(kieu).map(b => tinhCombo(b, muc, kieu)).filter(Boolean);

// Random 1 combo, bỏ qua combo vừa rồi. Trả về null nếu không còn combo nào khác.
function quayCombo(muc, kieu, khoaVuaRoi) {
  const ds = comboHopLe(muc, kieu).filter(c => c.khoa !== khoaVuaRoi);
  return ds.length ? ds[Math.floor(Math.random() * ds.length)] : null;
}

// ===== Tự chọn nguyên liệu =====
const boDau = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();

function timThucPham(q) {
  const t = boDau(q);
  if (!t) return [];
  return Object.entries(D.THUC_PHAM).filter(([, f]) => boDau(f.ten).includes(t))
    .map(([khoa, f]) => ({ khoa, ten: f.ten, trangThai: f.trangThai, kcal: f.kcal }));
}

const laDauGiaVi = khoa => ['dau', 'gia_vi'].includes(D.THUC_PHAM[khoa].loai);
const gramMacDinh = khoa => (laDauGiaVi(khoa) ? 5 : 100);
// Gram hợp lệ: số dương. Trống, 0, âm hay chữ đều trả về null.
const docGram = x => { const g = docSo(x); return g > 0 ? g : null; };

// ds: [{ khoa, gram }]
function tinhTuChon(ds) {
  const dong = ds.map(({ khoa, gram }) => ({ khoa, gram, kcal: kcalCua(khoa, gram) }));
  return {
    dong,
    kcal: Math.round(ds.reduce((t, d) => t + d.gram * D.THUC_PHAM[d.khoa].kcal / 100, 0)),
    gram: ds.reduce((t, d) => t + (khongTinhGram(D.THUC_PHAM[d.khoa].loai) ? 0 : d.gram), 0),
  };
}

// Món có sẵn chứa tất cả nguyên liệu đang chọn (bỏ qua dầu và gia vị)
function monCoNguyenLieu(khoas) {
  const can = [...new Set(khoas)].filter(k => !laDauGiaVi(k));
  if (!can.length) return [];
  return D.MON.filter(m => can.every(k => m.nl.some(([x]) => x === k)));
}

// Công thức gốc của món (gram gốc, có dòng dầu), dạng giống món đã quay
function congThucGoc(mon) {
  const dong = nguyenLieuGoc(mon).map(([khoa, g]) => { const gram = lamTron(khoa, g); return { khoa, gram, kcal: kcalCua(khoa, gram) }; });
  return { id: mon.id, ten: mon.ten, nhom: mon.nhom, cach: mon.cach, dong,
    kcal: dong.reduce((t, d) => t + d.kcal, 0),
    gram: dong.reduce((t, d) => t + (khongTinhGram(D.THUC_PHAM[d.khoa].loai) ? 0 : d.gram), 0) };
}

if (typeof module !== 'undefined') {
  module.exports = { MUC_CALO, HE_SO, nguyenLieuGoc, kcalGoc, kcalCua, khongTinhGram, lechChoPhep, tinhMon, monHopLe, quay, docSo, kiemTraThongTin, mucTieuNgay, tongKcal, conLai, mucGoiY, ngayCua, sangNgay,
    MUC_COMBO, KIEU_COMBO, GRAM_COMBO, coTinhBot, boBaMon, tinhCombo, comboHopLe, quayCombo,
    boDau, timThucPham, laDauGiaVi, gramMacDinh, docGram, tinhTuChon, monCoNguyenLieu, congThucGoc };
}

// Toàn bộ phần tính toán. Không đụng tới giao diện nên test được bằng Node.
const D = typeof module !== 'undefined' ? require('./data.js') : { THUC_PHAM, CACH, NHOM, MON, LOAI_AN_VAT, AN_VAT, MON_NGOAI, KHO_NL, KHO_MON };

const MUC_CALO = [100, 150, 200, 250, 300, 400, 500, 600, 700, 800, 1000];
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

const nhoKcal = new Map();
const kcalGoc = mon => { if (!nhoKcal.has(mon)) nhoKcal.set(mon, nguyenLieuGoc(mon).reduce((t, [k, g]) => t + g * D.THUC_PHAM[k].kcal / 100, 0)); return nhoKcal.get(mon); };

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

// ----- Món tính theo phần (bảng món ăn của Viện) để quay chung với món nấu -----
// Không biết gram nên không chia nhỏ, chỉ xếp vào mức calo gần nhất và luôn hiện đúng số của Viện.
// Không đem ra quay: phần cho nhiều người, đồ nêm, rượu bia, tên lạ hoặc trùng với món khác
const KHONG_QUAY = /lẩu|rượu|^bia|bò húc|hành củ|kiệu|củ sắn|cá ngừ sống|heo mẹt|cơm trắng|bình dân|cơm bụi|hộp|cuốn bỗng|bánh đa(?! cua)|bánh tẻ|bánh cốm|cốm làng|nhộng|trạch|bao tử luộc|tiệt trùng|thanh trùng|sữa bột|đặc có đường|váng sữa|trà neste|vitamin|vfresh|3 trong 1|monte|set |dồi|phá lấu|huyết luộc|mì chờ|mì trọn|bánh gối chiên|bánh cam (mè|ngọt|mật|mặn|đường)|bánh dày|trứng cút luộc|chiếc dài|khoanh cắt|bánh mì (cay|que 1|không|vuông|ngọt)|bánh bỏng|bánh (gio|khoai|bắp$)|củ (từ|dong)|cá (diếc|chày|trôi|trắm|mè|bống|trạch)|dê tái|phô mai chiên|lòng heo luộc|lưỡi heo|đuôi heo|giò xào|quẩy (đùi|đường|chiên|nóng)|xiên giò|nem tai|nem thính|trâu|sủi dìn|bánh (trôi tàu|đúc tàu)|bún (ngâm|đậu mẹt|gánh)|riêu gánh|ngoắc|chao dầu|thịt mông|xôi chảo|bắp chiên$|cá tẩm|tần|ngải cứu|cỡ l|cỡ m|bánh bèo 2|sụn|nấu đông|mắc mật|mì que$|giá bể|bánh (tiêu|chocopie|quy|sữa|quế|gấu|gạo|đậu xanh|trứng custas|kem xốp)|kẹo|snack|vải$|cháo (khoái|dinh dưỡng)|bê |thịt bê|dừa dầm|nếp$|kho$/i;
const LOAI_PHAN = [
  ['uong', /^(trà|nước|sinh tố|cà phê|coca|pepsi|7 up|sữa (tươi trân châu|bắp|milo|chua uống)|sữa chua trân châu)/i],
  ['ngot', /^(chè|kem|sữa chua|thạch|tàu hũ|bánh (flan|trôi|chay|bông lan|su kem|crepe|kem|chuối|dẻo|nướng trứng|trung thu|xu xê|gai|cốm)|nha đam|trái cây|xoài dầm|trái cóc|sô cô la)/i],
  ['com', /^(cơm|xôi)/i],
  ['bot', /^(phở(?! (chiên phồng|cuốn))|bún|miến|mì|hủ tiếu|bánh canh|bánh đa cua|cháo|súp)/i],
  ['banh', /^(bánh(?! (tráng (trộn|nướng)))|phở (chiên phồng|cuốn)|hamburger|burger|pizza|chả giò|bò bía|giò cháo quẩy$)/i],
  ['canh', /^canh/i],
  ['rau', /^(gỏi (xoài|rau|ngó|hoa)|salad|rau|đậu hũ(?!.*thịt)|củ cải|khoai tây xào)/i],
  ['vat', /(^(bánh tráng|khoai|bắp|hạt|đậu phộng|đậu nành|nem chua|phô mai|pho mai|cá viên|bò viên|tôm viên|mực viên|xúc xích|thịt bò khô|mực khô|phồng tôm|sushi|trứng chén|hột vịt|chân gà|ốc|nghêu|sò|hàu|gỏi khô|nem lụi|cơm cháy|kẹo)|nem nướng \()/i],
  ['ca', /^(cá |tôm|mực|lươn|ghẹ|cua|chả (cá|mực|rươi))/i],
  ['thit', /^(thịt|sườn|gà|vịt|bò|heo|chả|trứng|cánh|đùi|chim|bồ câu|ếch|tim|gan|lòng|nem|giò|bì)/i],
];
const gonTen = s => boDau(s.toLowerCase()).replace(/^thit (?=(bo|ga|vit|ech) )/, '').replace(/\(.*?\)|binh dan|pate/g, x => (x === 'pate' ? x : '')).replace(/\s+/g, ' ').trim();
let dsPhan = null;
function monPhan() {
  if (dsPhan) return dsPhan;
  const co = new Set(D.MON.map(m => gonTen(m.ten))), maCo = new Set(D.MON.map(m => m.ma)), ra = [];
  const them = (ten, dv, kcal, ma, nhom, khoa, gram) => { const g = gonTen(ten); if (co.has(g) || (ma && maCo.has(ma)) || kcal < 30 || kcal > 1250) return; co.add(g); ra.push({ id: 'p' + ra.length, ten, dv, kcal: Math.round(kcal), nhom, ...(khoa ? { khoa, gram } : {}), muc: MUC_CALO.reduce((a, b) => (Math.abs(b - kcal) < Math.abs(a - kcal) ? b : a)) }); };
  for (const a of D.AN_VAT) them(D.THUC_PHAM[a.khoa].ten, 'phần', kcalCua(a.khoa, a.gram), '', ['suatuoi', 'suaduong', 'scuong', 'milo'].includes(a.khoa) ? 'uong' : 'ngot', a.khoa, a.gram);
  for (const [ten, dv, kcal, ma] of [...D.MON_NGOAI.map(x => [x[0], x[1], x[2], x[4]]), ...D.KHO_MON.map(x => [x[0], 'phần', x[1], x[3]])]) {
    if (KHONG_QUAY.test(ten)) continue;
    const l = LOAI_PHAN.find(x => x[1].test(ten)); if (l) them(ten, dv, kcal, ma, l[0]);
  }
  return (dsPhan = ra);
}
const dsQuay = (nhom, muc) => [...monHopLe(nhom, muc), ...monPhan().filter(m => m.nhom === nhom && m.muc === muc)];
// ganDay: id các món vừa ra. Tránh hết các món đó, hết món mới thì mới lặp lại món cũ nhất.
function quayMoi(nhom, muc, ganDay = []) {
  const ds = dsQuay(nhom, muc), moi = ds.filter(m => !ganDay.includes(m.id));
  if (moi.length) return moi[Math.floor(Math.random() * moi.length)];
  return ds.length > 1 ? ds.reduce((a, b) => (ganDay.lastIndexOf(b.id) < ganDay.lastIndexOf(a.id) ? b : a)) : null;
}

// ----- Combo 3 món -----
const MUC_COMBO = [300, 400, 500, 600, 700, 800];
const GRAM_COMBO = [400, 700];
const COM = { id: 'com', ten: 'Cơm trắng', nhom: 'bot', cach: 'com', nl: [['com', 130]] };

// Nguyên liệu nặng nhất, để không ghép 2 món cùng nguyên liệu chính (bí đỏ xào + canh bí đỏ)
const nhoChinh = new Map();
const chinh = mon => { if (!nhoChinh.has(mon)) nhoChinh.set(mon, mon.nl.filter(([k]) => !khongTinhGram(D.THUC_PHAM[k].loai)).reduce((a, b) => (b[1] > a[1] ? b : a))[0]); return nhoChinh.get(mon); };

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
// ganDay: id các món vừa ra, tránh lặp lại. Bốc thử trước cho nhanh, không được mới dò hết.
function quayCombo(coCom, muc, khoaVuaRoi, giu = [], ganDay = []) {
  const nhom = (...n) => { const l = D.MON.filter(m => n.includes(m.nhom)), g = l.filter(m => giu.includes(m.id)); return g.length ? g : l; }, boc = l => l[Math.floor(Math.random() * l.length)];
  const a = nhom('thit', 'ca'), b = coCom ? nhom('rau', 'canh') : nhom('rau'), c = coCom ? [COM] : nhom('canh');
  for (let i = 0; i < 3000; i++) {
    const bo = [boc(a), boc(b), boc(c)]; if (i < 2000 && bo.some(m => ganDay.includes(m.id) && !giu.includes(m.id))) continue;
    const x = tinhCombo(bo, muc); if (x && x.khoa !== khoaVuaRoi && giu.every(id => x.mon.some(m => m.id === id))) return x;
  }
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
// Gõ đúng các tên này thì lấy ngay thực phẩm đó
const TEN_GOI = {
  scduong: ['sữa chua', 'yaourt', 'da ua'], com: ['cơm', 'cơm trắng'], trung: ['trứng', 'trứng gà', 'hột gà'], xalach: ['rau sống', 'rau', 'salad', 'xà lách'], banhtrang: ['bánh tráng'],
  xidau: ['xì dầu', 'nước tương', 'tàu vị yểu'], ucga: ['gà', 'ức gà', 'thịt gà'], thanheo: ['thịt', 'thịt heo', 'thịt lợn', 'heo'], bo: ['bò', 'thịt bò'], chuoigia: ['chuối'], khoailang: ['khoai', 'khoai lang'],
  dauhu: ['đậu hũ', 'đậu phụ', 'tàu hũ'], dauan: ['dầu', 'dầu ăn'], suatuoi: ['sữa', 'sữa tươi'], mayo: ['mayo', 'mayonnaise', 'sốt mè rang mayonnaise'], migoi: ['mì gói', 'mì tôm', 'mì ăn liền'], phomai: ['phô mai', 'cheese'],
  dauoliu: ['dầu oliu', 'dầu olive'], sandwich: ['sandwich', 'bánh mì sandwich'], chabong: ['chà bông', 'ruốc'], maggi: ['maggi'], rauthom: ['rau thơm'], xoai: ['xoài'], duduchin: ['đu đủ'], bo_trai: ['bơ', 'trái bơ'], occho: ['óc chó'], hanhnhan: ['hạnh nhân'],
  macca: ['mắc ca', 'macca'], chaca: ['chả cá'], tom: ['tôm'], duong: ['đường'], nuocmam: ['nước mắm'], lac: ['đậu phộng', 'lạc'], gaolut: ['gạo lứt'], bun: ['bún'], banhpho: ['bánh phở'], caloc: ['cá'], nacvai: ['nạc vai'], bachi: ['ba chỉ', 'ba rọi'],
};
// Ước lượng gram cho 1 trái, 1 cái khi người dùng không cân
const MOT_CAI = { trung: 50, trungcut: 10, trungvit: 65, longdo: 17, longtrang: 33, banhtrang: 10, migoi: 75, xucxich: 40, khoailangluoc: 150, khoailang: 150, khoaitay: 120, baplu: 150, sandwich: 35, suadaunanh: 250, nuoccam: 250, dualeo: 100, cachua: 100, carot: 80 };
const tenSach = s => thuong(s.replace(/[()]/g, ' ').replace(/\s+/g, ' '));

function taoKhoMon() {
  const ngoai = D.MON_NGOAI.map(([ten, dv, kcal, khac]) => ({ ten, tim: tenSach(`${ten} ${khac}`), goi: [tenSach(ten)], dv: [{ ten: dv, kcal1: kcal, gram1: 0 }], luong: 1 }));
  const nau = D.MON.map(m => {
    const x = nhanMon(m, 1), dv = [{ ten: 'phần', kcal1: x.kcal, gram1: x.gram }];
    // Món có nước dùng thì không quy ra gram được vì gram chỉ tính phần cái
    if (!m.nl.some(([k]) => D.THUC_PHAM[k].loai === 'nuoc_dung')) dv.push({ ten: 'g', kcal1: x.kcal / x.gram, gram1: 1 });
    return { ten: m.ten, tim: tenSach(m.ten), goi: [tenSach(m.ten)], dv, luong: 1 };
  });
  const tho = Object.entries(D.THUC_PHAM).map(([k, t]) => {
    const a = D.AN_VAT.find(x => x.khoa === k), k1 = t.kcal / 100, long = ['gia_vi', 'dau', 'nuoc_dung'].includes(t.loai) && t.trangThai === 'lỏng' || ['suatuoi', 'suaduong', 'scuong', 'milo', 'suadaunanh', 'nuoccam'].includes(k);
    const dv = [{ ten: 'g', kcal1: k1, gram1: 1 }];
    // ml và muỗng của đồ lỏng là quy đổi gần đúng
    if (long) { const n = t.loai === 'dau' ? 0.92 : 1; dv.push({ ten: 'ml', kcal1: k1 * n, gram1: n }); if (t.loai !== 'an_vat') dv.push({ ten: 'muỗng canh', kcal1: k1 * 15 * n, gram1: 15 * n }, { ten: 'muỗng cà phê', kcal1: k1 * 5 * n, gram1: 5 * n }); }
    const le = ['gia_vi', 'dau'].includes(t.loai);
    return { ten: t.ten, phu: ['sống', 'khô'].includes(t.trangThai) && !le ? `cân lúc ${t.trangThai}` : '', tim: `${chuNL(k)} ${a ? a.khac : ''} ${(TEN_GOI[k] || []).join(' ')}`, goi: [tenSach(t.ten)], uuTien: TEN_GOI[k] || [], dv, luong: a ? a.gram : le ? 10 : 100, cai: MOT_CAI[k] || (a ? a.gram : 0) };
  });
  const nl = D.KHO_NL.map(([ten, kcal, tt, goc, long]) => ({ ten, phu: tt ? `cân lúc ${tt}` : '', tim: tenSach(`${ten} ${goc}`), goi: [tenSach(ten), tenSach(goc)], luong: 100, dv: [{ ten: 'g', kcal1: kcal / 100, gram1: 1 }, ...(long ? [{ ten: 'ml', kcal1: kcal / 100, gram1: 1 }] : [])] }));
  const mon = D.KHO_MON.map(([ten, kcal, goc]) => ({ ten, tim: tenSach(`${ten} ${goc}`), goi: [tenSach(ten), tenSach(goc)], luong: 1, dv: [{ ten: 'phần', kcal1: kcal, gram1: 0 }] }));
  return [...ngoai, ...nau, ...tho, ...nl, ...mon];
}

const DON_VI = 'kg|gram|gr|g|lít|ml|muỗng canh|thìa canh|muỗng cà phê|thìa cà phê|muỗng|thìa|tô|dĩa|đĩa|ly|cốc|cái|chén|bát|phần|suất|ổ|hộp|hũ|trái|quả|lon|chai|gói|cuốn|miếng|cây|viên|trứng|lát|nồi|thanh|con|xiên|củ|bắp';
const CUNG_DV = { gram: 'g', gr: 'g', 'thìa canh': 'muỗng canh', 'muỗng': 'muỗng canh', 'thìa': 'muỗng canh', 'thìa cà phê': 'muỗng cà phê', 'đĩa': 'dĩa', 'cốc': 'ly', 'bát': 'chén', 'suất': 'phần', 'quả': 'trái' };

// '2 ly nước mía' -> { so: 2, dv: 'ly', ten: 'nước mía' }. Nhận cả '200gr sữa chua' lẫn 'sữa chua 200gr'.
function tachLuong(cau) {
  const s = thuong(cau).replace(/(\d),(\d)/g, '$1.$2');
  let m = s.match(new RegExp(`^(\\d+(?:\\.\\d+)?)\\s*(${DON_VI})?(?=\\s|$)\\s*(.*)$`)), so = 0, dv = '', ten = '';
  if (m) [, so, dv, ten] = m;
  else if ((m = s.match(new RegExp(`^(.+?)\\s+(\\d+(?:\\.\\d+)?)\\s*(${DON_VI})$`)))) [, ten, so, dv] = m;
  else return { so: null, dv: '', ten: tenSach(s) };
  so = Number(so); dv = CUNG_DV[dv] || dv || '';
  if (dv === 'kg') { so *= 1000; dv = 'g'; }
  if (dv === 'lít') { so *= 1000; dv = 'ml'; }
  return { so, dv, ten: tenSach(ten) };
}

// Đặt lượng người dùng gõ vào món: chọn đúng đơn vị, hoặc quy 1 trái, 1 cái ra gram
function datLuong(x, so, dv) {
  let chon = x.dv.findIndex(v => v.ten === dv), luong = so;
  if (!(so > 0)) return { ...x, chon: 0, luong: x.luong, khopDv: true };
  if (chon >= 0) return { ...x, chon, luong, khopDv: true };
  if (dv === 'ml' && x.dv[0].ten === 'g') return { ...x, chon: 0, luong, khopDv: true };
  if (dv === 'g' || dv === 'ml') return { ...x, chon: 0, luong: x.luong, khopDv: false };
  if (x.dv[0].ten !== 'g') return { ...x, chon: 0, luong, khopDv: !dv || dv === 'phần' };
  return so > 20 && !dv ? { ...x, chon: 0, luong, khopDv: true } : { ...x, chon: 0, luong: Math.round(so * (x.cai || x.luong)), khopDv: !!x.cai };
}

// rieng: món người dùng tự đặt tên, luôn được ưu tiên
function timDaAn(cau, toiDa = 8, rieng = []) {
  const { so, dv, ten } = tachLuong(cau);
  if (!ten) return [];
  khoMon = khoMon || taoKhoMon();
  const khongDau = boDau(ten) === ten, ch = s => (khongDau ? boDau(s) : s);
  const diem = x => { const n = ch(tenSach(x.ten)); return (x.uuTien || []).some(g => ch(g) === ten) ? -1 : x.goi.some(g => ch(g) === ten) ? 0 : n.startsWith(ten + ' ') || n.startsWith(ten) ? 1 : n.includes(ten) ? 2 : 3; };
  const kho = [...rieng.map(r => ({ ...r, tim: tenSach(r.ten), goi: [tenSach(r.ten)], rieng: true })), ...khoMon];
  return kho.filter(x => khop(x.tim, ten)).map((x, i) => { const y = datLuong(x, so, dv), d = diem(x); return { y, i, d: d + (y.khopDv ? 0 : 1.5) - (x.rieng ? (d < 1 ? 5 : 0.5) : 0) + Math.min(0.4, x.ten.length / 150), chinhXac: d < 1 }; })
    .sort((a, b) => a.d - b.d || a.i - b.i).slice(0, toiDa).map(({ y, chinhXac }) => ({ ...y, chinhXac }));
}

// Tách cả câu thành từng món: '200gr sữa chua, 100gr táo'
const tachDoan = cau => String(cau).replace(/(\d),(\d)/g, '$1.$2').split(/[,;+\n]|\s+và\s+/).map(x => x.trim()).filter(Boolean);

// 'gỏi cuốn trứng (1 phần 2 cuốn)' -> { ten: 'gỏi cuốn trứng', so: 2, dv: 'cuốn' }
function tachTen(cau) {
  const m = String(cau).match(/^(.*?)\s*\(?\s*1\s*phần\s*(?:=|là|gồm|có)?\s*(\d+)\s*([^\d\s()]+)\s*\)?\s*$/i);
  const ten = (m ? m[1] : String(cau)).replace(/\s+/g, ' ').trim().slice(0, 60);
  return m && Number(m[2]) > 0 && Number(m[2]) <= 50 ? { ten, so: Number(m[2]), dv: thuong(m[3]) } : { ten, so: 0, dv: '' };
}

// Tính cả câu. Viết 'tên = ...' hoặc 'tên: ...' thì đặt tên luôn.
function tinhCau(cau, rieng = []) {
  const m = String(cau).match(/^([^=:\n]{2,80})[=:]\s*([\s\S]+)$/), mon = [], la = [];
  for (const d of tachDoan(m ? m[2] : cau)) { const x = timDaAn(d, 1, rieng)[0]; if (x && (x.chinhXac || x.rieng || tachLuong(d).ten.includes(' ') || tachLuong(d).ten.length > 3)) mon.push(x); else la.push(d); }
  return { dat: m ? m[1].trim() : '', mon, la };
}

// Gộp các món thành 1 món riêng có tên
function taoMonRieng(tenCau, ds) {
  const { ten, so, dv } = tachTen(tenCau), kcal = ds.reduce((t, m) => t + kcalDaAn(m), 0);
  const gram = ds.every(m => m.dv[m.chon].gram1 > 0) ? Math.round(ds.reduce((t, m) => t + m.luong * m.dv[m.chon].gram1, 0)) : 0;
  const dvs = [{ ten: 'phần', kcal1: kcal, gram1: gram }];
  if (so && dv !== 'phần') dvs.push({ ten: dv, kcal1: kcal / so, gram1: gram / so });
  if (gram) dvs.push({ ten: 'g', kcal1: kcal / gram, gram1: 1 });
  return { ten, luong: 1, dv: dvs, phu: ds.map(m => `${String(m.luong).replace('.', ',')}${m.dv[m.chon].ten === 'g' || m.dv[m.chon].ten === 'ml' ? '' : ' '}${m.dv[m.chon].ten} ${thuong(m.ten)}`).join(', ').slice(0, 300) };
}

const luongDung = (luong, dv) => luong > 0 && luong <= (dv.ten === 'g' || dv.ten === 'ml' ? 3000 : 50);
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
  module.exports = { monPhan, dsQuay, quayMoi, MUC_CALO, HE_SO, nguyenLieuGoc, kcalGoc, kcalCua, khongTinhGram, lechChoPhep, tinhMon, monHopLe, quay, MUC_COMBO, GRAM_COMBO, chinh, comboHopLe, quayCombo, timMon, timAnVat, mucCuaMon, docSo, kiemTraThongTin, mucTieuNgay, tongKcal, conLai, mucGoiY, ngayCua, sangNgay, anNgay, tuanCua, donKetQua, tachLuong, timDaAn, tachTen, tinhCau, taoMonRieng, luongDung, kcalDaAn };
}

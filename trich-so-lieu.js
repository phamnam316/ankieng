// Trích số liệu từ sources/ ra data.js, rồi in các phép kiểm tra chéo.
// Chạy: node trich-so-lieu.js
//
// sources/vien_dinh_duong.txt : mã|tên|tên tiếng Anh|kcal|đạm|béo|bột đường (trên 100g ăn được)
//   Lấy từ https://viendinhduong.vn/vi/cong-cu-va-tien-ich/gia-tri-dinh-duong-thuc-pham
// sources/mon_an_vien_dinh_duong.txt : mã|tên món|kcal cả phần, dùng để đối chiếu món có thật (calo của app không lấy từ đây)
//   Lấy từ https://viendinhduong.vn/vi/cong-cu-va-tien-ich/gia-tri-dinh-duong-mon-an
// sources/mon_an_ngoai.txt : mã|kcal 1 phần|tên trong app|đơn vị|tên gọi khác, cùng nguồn với danh mục món
// sources/usda_sr_legacy.txt  : fdc_id|tên|kcal|đạm|béo|bột đường
//   Lấy từ FoodData_Central_sr_legacy_food_csv_2018-04.zip (food.csv + food_nutrient.csv)
//
// Thêm thực phẩm: thêm dòng gốc vào file trong sources/, thêm 1 dòng vào CHON, chạy lại script.
const fs = require('fs');
const path = require('path');
const o = f => path.join(__dirname, f);
const doc = f => fs.readFileSync(o('sources/' + f), 'utf8').trim().split('\n').map(d => d.split('|'));
const so = x => (x === '' ? 0 : Number(x)); // ô trống trong nguồn = không có chất đó

const VDD = new Map(doc('vien_dinh_duong.txt').map(([ma, ten, en, ...s]) => [ma, { ten, en, s: s.map(so) }]));
const USDA = new Map(doc('usda_sr_legacy.txt').map(([ma, ten, ...s]) => [ma, { ten, s: s.map(so) }]));

// khóa | tên hiện trong app | loại | trạng thái | ghi chú | nguồn (V = Viện Dinh dưỡng, U = USDA) | mã | mã USDA để so chéo
const CHON = `
thanheo|Thịt thăn heo|thit|sống|bỏ xương|V|7085|168249
nacvai|Thịt nạc vai heo|thit|sống|bỏ xương|V|7083|167845
bachi|Thịt ba chỉ heo|thit|sống|bỏ xương|V|7018|
suon|Sườn heo|thit|sống|đã bỏ xương|V|7053|167853
bo|Thịt bò nạc|thit|sống|bỏ xương|V|7003|173998
bapbo|Bắp bò|thit|sống|bỏ xương|V|7094|169441
ucga|Ức gà|thit|sống|bỏ xương|V|7089|171077
duiga|Đùi gà|thit|sống|đã bỏ xương|V|7088|173627
gata|Thịt gà ta|thit|sống|đã bỏ xương|V|7013|172394
canhga|Cánh gà|thit|sống|đã bỏ xương|V|7087|172390
vit|Thịt vịt|thit|sống|đã bỏ xương|V|7028|172408
ganheo|Gan heo|thit|sống||V|7041|167862
giolua|Giò lụa|thit|chín||V|7069|
trung|Trứng gà|thit|sống|đã bỏ vỏ|V|9012|171287
trungcut|Trứng cút|thit|sống|đã bỏ vỏ|V|9007|172191
rophi|Cá rô phi|ca|sống|đã bỏ xương|V|8024|175176
caloc|Cá lóc|ca|sống|đã bỏ xương|V|8022|
cathu|Cá thu|ca|sống|đã bỏ xương|V|8026|173673
canuc|Cá nục|ca|sống|đã bỏ xương|V|8020|
cangu|Cá ngừ|ca|sống|đã bỏ xương|V|8019|175156
tom|Tôm biển|ca|sống|đã bỏ vỏ|V|8051|175179
muc|Mực|ca|sống|đã làm sạch|V|8040|174223
ngao|Nghêu|ca|sống|đã bỏ vỏ|V|8066|174214
cuadong|Cua đồng|ca|sống|đã bỏ vỏ|V|8034|
cachep|Cá chép|ca|sống|đã bỏ xương|V|8003|171952
dauhu|Đậu hũ|dau_hat|sống||V|3025|172476
lac|Đậu phộng|dau_hat|khô|đã bỏ vỏ|V|3017|172430
raumuong|Rau muống|rau|sống|đã nhặt|V|4083|169301
bapcai|Bắp cải|rau|sống|đã nhặt|V|4010|169975
bongcaixanh|Bông cải xanh|rau|sống|đã nhặt|V|4100|170379
susu|Su su|rau|sống|đã gọt vỏ|V|4098|170402
carot|Cà rốt|rau|sống|đã gọt vỏ|V|4007|170393
caingot|Cải ngọt|rau|sống|đã nhặt|V|4108|
caithia|Cải thìa|rau|sống|đã nhặt|V|4015|170390
namhuong|Nấm hương|rau|sống|nấm tươi|V|4127|169242
cachua|Cà chua|rau|sống||V|4005|170457
gia|Giá đỗ|rau|sống||V|4036|169957
muop|Mướp|rau|sống|đã gọt vỏ|V|4054|168414
namrom|Nấm rơm|rau|sống|nấm tươi|V|4129|
bido|Bí đỏ|rau|sống|đã gọt vỏ|V|4003|168448
catim|Cà tím|rau|sống||V|4009|169228
dualeo|Dưa leo|rau|sống||V|4027|168409
nammo|Nấm mỡ|rau|sống|nấm tươi|V|4128|169251
xalach|Xà lách|rau|sống|đã nhặt|V|4090|169249
hanhtay|Hành tây|rau|sống|đã bóc vỏ|V|4039|170000
suhao|Su hào|rau|sống|đã gọt vỏ|V|4096|168424
khoqua|Khổ qua|rau|sống|đã bỏ ruột|V|4055|168393
bidao|Bí đao|rau|sống|đã gọt vỏ|V|4002|170069
raungot|Rau ngót|rau|sống|đã nhặt|V|4086|
mongtoi|Mồng tơi|rau|sống|đã nhặt|V|4080|170474
caixanh|Cải xanh|rau|sống|đã nhặt|V|4016|169256
bau|Bầu|rau|sống|đã gọt vỏ|V|4001|169232
duacai|Dưa cải chua|rau|sống|đã muối chua|V|4116|
docmung|Bạc hà (dọc mùng)|rau|sống|đã tước vỏ|V|4026|
mocnhi|Mộc nhĩ|rau|khô|chưa ngâm|V|4125|
thom|Thơm (dứa)|rau|sống|đã gọt vỏ|V|5015|169124
otxanh|Ớt chuông xanh|rau|sống|đã bỏ hạt|V|4063|170427
hanhtim|Hành tím|gia_vi|sống||V|4037|170499
hanhla|Hành lá|gia_vi|sống||V|4038|170005
toi|Tỏi|gia_vi|sống|đã bóc vỏ|V|4103|169230
gung|Gừng|gia_vi|sống||V|13003|169231
rauthom|Rau thơm|gia_vi|sống|đã nhặt|V|4094|
nuocmam|Nước mắm|gia_vi|lỏng||V|13015|174531
xidau|Xì dầu|gia_vi|lỏng||V|13022|174277
duong|Đường|gia_vi|khô||V|12014|169655
chanh|Nước cốt chanh|gia_vi|sống||V|5003|167746
dauan|Dầu ăn|dau|lỏng||V|6010|171411
nuocbo|Nước dùng bò|nuoc_dung|chín||U|172883|
nuocga|Nước dùng gà|nuoc_dung|chín||U|172884|
nuocca|Nước dùng cá|nuoc_dung|chín||U|172885|
com|Cơm trắng|tinh_bot|chín||U|169757|
gao|Gạo tẻ|tinh_bot|khô|chưa nấu|V|1004|169756
bun|Bún tươi|tinh_bot|chín||V|1020|168914
banhpho|Bánh phở tươi|tinh_bot|chín||V|1013|
misoi|Mì sợi|tinh_bot|khô|chưa luộc|V|1022|
mien|Miến dong|tinh_bot|khô|chưa ngâm|V|2015|
miquang|Sợi mì Quảng|tinh_bot|khô|chưa luộc|V|1045|
banhmi|Bánh mì|tinh_bot|chín||V|1012|172675
botgao|Bột gạo|tinh_bot|khô||V|1017|169714
botnang|Bột năng|tinh_bot|khô||V|13046|169717
khoailang|Khoai lang|tinh_bot|sống|đã gọt vỏ|V|2008|168482
rauden|Rau dền|rau|sống|đã nhặt|V|4072|
raulang|Rau lang|rau|sống|đã nhặt|V|4076|
raubi|Rau bí|rau|sống|đã tước vỏ|V|4066|
mangtuoi|Măng tươi|rau|sống|đã luộc bỏ nước|V|4053|
ngaicuu|Ngải cứu|rau|sống|đã nhặt|V|4057|
dudu|Đu đủ xanh|rau|sống|đã gọt vỏ|V|4033|
gioheo|Giò heo|thit|sống|đã bỏ xương|V|7032|
caro|Cá rô đồng|ca|sống|đã bỏ xương|V|8023|
rauram|Rau răm|gia_vi|sống|đã nhặt|V|4088|
sa|Sả|gia_vi|sống||U|168573|
nuocdua|Nước dừa tươi|nuoc_dung|lỏng||V|14006|
nep|Gạo nếp|tinh_bot|khô|chưa nấu|V|1002|
dauxanh|Đậu xanh|tinh_bot|khô|chưa ngâm|V|3010|
hutieu|Hủ tiếu|tinh_bot|chín|đã trụng|U|168914|
scduong|Sữa chua có đường|an_vat|ăn liền||V|10035|
sckhong|Sữa chua không đường|an_vat|ăn liền||V|10036|
scuong|Sữa chua uống|an_vat|ăn liền||V|10031|
suatuoi|Sữa tươi không đường|an_vat|ăn liền||V|10001|
suaduong|Sữa tươi có đường|an_vat|ăn liền||V|10015|
milo|Sữa Milo hộp|an_vat|ăn liền||V|10048|
kembap|Kem bắp|an_vat|ăn liền||V|12073|
kemsocola|Kem que sô cô la|an_vat|ăn liền||V|12077|
kemdauxanh|Kem đậu xanh|an_vat|ăn liền||V|12078|
flan|Bánh flan|an_vat|ăn liền||V|15040|
chebuoi|Chè bưởi|an_vat|ăn liền||V|15045|
chechuoi|Chè chuối|an_vat|ăn liền||V|15046|
cheden|Chè đậu đen|an_vat|ăn liền||V|15048|
chedo|Chè đậu đỏ|an_vat|ăn liền||V|15049|
chexanh|Chè đậu xanh|an_vat|ăn liền||V|15050|
chesen|Chè hạt sen|an_vat|ăn liền||V|15051|
chethai|Chè Thái|an_vat|ăn liền||V|15055|
buoi|Bưởi|an_vat|ăn liền|đã bỏ vỏ, hạt|V|5001|
cam|Cam|an_vat|ăn liền|đã bỏ vỏ, hạt|V|5002|
chomchom|Chôm chôm|an_vat|ăn liền|đã bỏ vỏ, hạt|V|5004|
chuoixiem|Chuối xiêm|an_vat|ăn liền|đã bỏ vỏ, hạt|V|5006|
chuoigia|Chuối già|an_vat|ăn liền|đã bỏ vỏ, hạt|V|5007|
dautay|Dâu tây|an_vat|ăn liền|đã bỏ vỏ, hạt|V|5009|
duahau|Dưa hấu|an_vat|ăn liền|đã bỏ vỏ, hạt|V|5011|
dao|Đào|an_vat|ăn liền|đã bỏ vỏ, hạt|V|5016|
duduchin|Đu đủ chín|an_vat|ăn liền|đã bỏ vỏ, hạt|V|5017|
man|Mận|an_vat|ăn liền|đã bỏ vỏ, hạt|V|5018|
hong|Hồng đỏ|an_vat|ăn liền|đã bỏ vỏ, hạt|V|5020|
sapoche|Sa pô chê|an_vat|ăn liền|đã bỏ vỏ, hạt|V|5022|
le|Lê|an_vat|ăn liền|đã bỏ vỏ, hạt|V|5023|
luu|Lựu|an_vat|ăn liền|đã bỏ vỏ, hạt|V|5024|
mangcauxiem|Mãng cầu xiêm|an_vat|ăn liền|đã bỏ vỏ, hạt|V|5025|
manbac|Mận tím (mận Bắc)|an_vat|ăn liền|đã bỏ vỏ, hạt|V|5027|
mit|Mít|an_vat|ăn liền|đã bỏ vỏ, hạt|V|5028|
na|Mãng cầu ta (na)|an_vat|ăn liền|đã bỏ vỏ, hạt|V|5034|
nhan|Nhãn|an_vat|ăn liền|đã bỏ vỏ, hạt|V|5035|
nho|Nho|an_vat|ăn liền|đã bỏ vỏ, hạt|V|5037|
oi|Ổi|an_vat|ăn liền|đã bỏ vỏ, hạt|V|5040|
bo_trai|Trái bơ|an_vat|ăn liền|đã bỏ vỏ, hạt|V|5042|
thanhlong|Thanh long|an_vat|ăn liền|đã bỏ vỏ, hạt|V|5044|
quyt|Quýt|an_vat|ăn liền|đã bỏ vỏ, hạt|V|5047|
saurieng|Sầu riêng|an_vat|ăn liền|đã bỏ vỏ, hạt|V|5048|
tao|Táo|an_vat|ăn liền|đã bỏ vỏ, hạt|V|5051|
vai|Vải|an_vat|ăn liền|đã bỏ vỏ, hạt|V|5052|
vusua|Vú sữa|an_vat|ăn liền|đã bỏ vỏ, hạt|V|5054|
xoai|Xoài chín|an_vat|ăn liền|đã bỏ vỏ, hạt|V|5055|
kiwi|Kiwi|an_vat|ăn liền|đã bỏ vỏ, hạt|V|5056|
dualuoi|Dưa lưới|an_vat|ăn liền|đã bỏ vỏ, hạt|V|5060|
mangcut|Măng cụt|an_vat|ăn liền|đã bỏ vỏ, hạt|V|5061|
`.trim().split('\n').map(d => d.split('|'));

const ra = [];
const lech15 = [];
const lech20 = [];
for (const [khoa, ten, loai, trangThai, ghiChu, ng, ma, maSo] of CHON) {
  const goc = (ng === 'V' ? VDD : USDA).get(ma);
  if (!goc) throw new Error(`Không thấy mã ${ma} (${ten}) trong nguồn`);
  const [kcal, dam, beo, bot] = goc.s;
  if (!(kcal > 1)) throw new Error(`${ten}: kcal trong nguồn không dùng được (${kcal})`);
  const nguon = ng === 'V' ? 'Viện Dinh dưỡng' : 'USDA SR Legacy';
  ra.push(`  ${khoa}: ${JSON.stringify({ ten, loai, kcal, dam, beo, bot, trangThai, ghiChu, nguon, ma })},`);

  const tinh = 4 * dam + 9 * beo + 4 * bot;
  if (Math.abs(tinh - kcal) / kcal > 0.15) lech15.push(`${ten} (${ma}): nguồn ${kcal}, tính lại ${tinh.toFixed(0)} kcal`);
  if (maSo) {
    const u = USDA.get(maSo);
    if (!u) throw new Error(`Không thấy mã USDA ${maSo}`);
    const d = (kcal - u.s[0]) / u.s[0];
    if (Math.abs(d) > 0.2) lech20.push(`${ten}: VDD ${kcal} | USDA ${u.s[0]} (${u.ten}) | ${(d * 100).toFixed(0)}%`);
  }
}

const ngoai = doc('mon_an_ngoai.txt').map(([ma, kcal, ten, dv, khac]) => `  ${JSON.stringify([ten, dv, Number(kcal), khac, ma])},`);

const A = '/* TỰ SINH: bắt đầu, đừng sửa tay, chạy trich-so-lieu.js */';
const B = '/* TỰ SINH: kết thúc */';
const cu = fs.readFileSync(o('data.js'), 'utf8');
const i = cu.indexOf(A), j = cu.indexOf(B);
if (i < 0 || j < 0) throw new Error('data.js thiếu dấu mốc TỰ SINH');
fs.writeFileSync(o('data.js'), cu.slice(0, i) + `${A}\nconst THUC_PHAM = {\n${ra.join('\n')}\n};\n// Món ăn ngoài, kcal cho 1 phần: [tên, đơn vị, kcal, tên gọi khác, mã]\nconst MON_NGOAI = [\n${ngoai.join('\n')}\n];\n` + cu.slice(j));

// Bảng rút gọn cho máy chủ PHP dùng khi hỏi AI
const bangAi = CHON.map(([, ten, , trangThai, , ng, ma]) => `${ten} (${trangThai}): ${(ng === 'V' ? VDD : USDA).get(ma).s[0]}`);
fs.writeFileSync(o('may-chu/angi/bang-calo.txt'), `kcal trong 100g: ${bangAi.join('; ')}\nkcal của 1 phần ăn ngoài: ${doc('mon_an_ngoai.txt').map(([, kcal, ten, dv]) => `${ten} (1 ${dv}): ${kcal}`).join('; ')}\n`);

console.log(`Đã ghi ${ngoai.length} món ăn ngoài`);
console.log(`Đã ghi ${ra.length} thực phẩm vào data.js`);
console.log(`\nkcal lệch hơn 15% so với 4×đạm + 9×béo + 4×bột đường: ${lech15.length}\n  ` + lech15.join('\n  '));
console.log(`\nLệch hơn 20% giữa 2 nguồn: ${lech20.length}\n  ` + lech20.join('\n  '));

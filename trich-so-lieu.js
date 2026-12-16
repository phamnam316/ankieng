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
gaolut|Gạo lứt|them|khô|chưa nấu|V|1005|
baplu|Bắp nếp luộc|them|chín||V|1023|
sandwich|Bánh mì sandwich ngọt|them|ăn liền||V|1032|
migoi|Mì gói|them|khô|cả vắt, chưa nấu|V|1043|
xoicam|Xôi nếp cẩm|them|chín||V|1024002|
khoailangluoc|Khoai lang đã luộc|them|chín||V|2008002|
khoaitayluoc|Khoai tây đã luộc|them|chín||V|2014002|
khoaitay|Khoai tây|them|sống|đã gọt vỏ|V|2014|
khoaimon|Khoai môn|them|sống|đã gọt vỏ|V|2010|
banhtrang|Bánh tráng|them|khô||V|1010|
suadaunanh|Sữa đậu nành|them|ăn liền||V|3032|
hatdieu|Hạt điều|them|khô||V|3015|
hanhnhan|Hạnh nhân rang|them|khô||V|3042011|
occho|Óc chó rang|them|khô||V|3043011|
macca|Hạt mắc ca rang|them|khô||V|3044011|
decuoi|Hạt dẻ cười rang|them|khô||V|3046011|
huongduong|Hạt hướng dương rang|them|khô||V|3041011|
hatbi|Hạt bí rang|them|khô||V|3028|
me|Mè rang|them|khô||V|3020011|
cuidua|Cơm dừa già|them|ăn liền||V|3001|
dauque|Đậu que|them|sống|đã nhặt|V|4029|
daudua|Đậu đũa|them|sống|đã nhặt|V|4030|
cantay|Cần tây|them|sống|đã nhặt|V|4018|
tano|Tần ô (cải cúc)|them|sống|đã nhặt|V|4013|
xalachxoong|Xà lách xoong|them|sống|đã nhặt|V|4014|
rauday|Rau đay|them|sống|đã nhặt|V|4070|
ngonsusu|Ngọn su su|them|sống|đã nhặt|V|4110|
cucai|Củ cải trắng|them|sống|đã gọt vỏ|V|4021|
cusan|Củ sắn (củ đậu)|them|sống|đã gọt vỏ|V|4023|
bapnon|Bắp non|them|sống||V|4058|
bapchuoi|Bắp chuối|them|sống||V|4043|
diepca|Diếp cá|them|sống|đã nhặt|V|4071|
ngori|Ngò rí|them|sống|đã nhặt|V|4081|
ngogai|Ngò gai|them|sống|đã nhặt|V|4082|
rauhung|Rau húng|them|sống|đã nhặt|V|4075|
bongcaitrang|Bông cải trắng|them|sống|đã nhặt|V|4099|
mangtay|Măng tây|them|sống|đã nhặt|V|4052|
caithao|Cải thảo|them|sống|đã nhặt|V|4109|
kimcham|Nấm kim châm|them|sống|nấm tươi|V|4133|
otdo|Ớt chuông đỏ|them|sống|đã bỏ hạt|V|4061|
caphao|Cà pháo muối|them|ăn liền||V|4113|
duabapcai|Dưa bắp cải muối|them|ăn liền||V|4115|
cukieu|Củ kiệu muối|them|ăn liền||V|4121|
hanhmuoi|Hành muối|them|ăn liền||V|4120|
raucau|Rau câu tươi|them|sống||V|4068|
tuongot|Tương ớt|gia_vi|lỏng||V|13021|
mayo|Sốt mayonnaise|gia_vi|lỏng||V|13023|
dauhao|Dầu hào|gia_vi|lỏng||V|13027|
mamtom|Mắm tôm|gia_vi|lỏng||V|13011|
maggi|Nước tương Maggi|gia_vi|lỏng||V|13010|
giam|Giấm|gia_vi|lỏng||V|13034|
sate|Sa tế|gia_vi|lỏng||V|13054|
mutat|Mù tạt|gia_vi|lỏng||V|13044|
tuonghot|Tương nếp|gia_vi|lỏng||V|13020|
matong|Mật ong|gia_vi|lỏng||V|12026|
suadac|Sữa đặc|gia_vi|lỏng||V|10008|
dauoliu|Dầu ô liu|dau|lỏng||V|6014|
daume|Dầu mè|dau|lỏng||V|6012|
bolat|Bơ lạt (bơ động vật)|them|ăn liền||V|6001|
thanluoc|Thịt thăn heo đã luộc|them|chín||V|7085002|
vailuoc|Thịt nạc vai đã luộc|them|chín||V|7083002|
duigaluoc|Đùi gà đã luộc|them|chín|đã bỏ xương|V|7088002|
canhgaluoc|Cánh gà đã luộc|them|chín|đã bỏ xương|V|7087002|
bapbohap|Bắp bò đã hấp|them|chín||V|7094003|
ucvit|Ức vịt đã luộc|them|chín||V|7113002|
pate|Pate heo|them|chín||V|7063|
dambong|Thịt nguội (dăm bông)|them|chín||V|7066|
lapxuong|Lạp xưởng|them|khô||V|7071|
chabong|Chà bông heo|them|khô||V|7074|
khobo|Khô bò|them|khô||V|7075|
xaxiu|Thịt xá xíu|them|chín||V|7142|
xucxich|Xúc xích bò|them|chín||V|7143|
chalon|Chả heo chiên|them|chín||V|7064|
giobo|Giò bò|them|chín||V|7068|
timheo|Tim heo|them|sống||V|7057|
taiheo|Tai heo đã luộc|them|chín||V|7054002|
huyet|Huyết heo đã luộc|them|chín||V|7059|
ech|Thịt ếch|them|sống|đã bỏ xương|V|7080|
mega|Mề gà|them|sống||V|7048|
cahoi|Cá hồi|them|sống|đã bỏ xương|V|8011|
basa|Cá basa|them|sống|đã bỏ xương|V|8092|
dieuhong|Cá điêu hồng|them|sống|đã bỏ xương|V|8062|
cangohop|Cá ngừ hộp|them|ăn liền||V|11022|
cathuhop|Cá thu hộp|them|ăn liền||V|11015|
chaca|Chả cá basa|them|chín||V|8064|
tomkho|Tôm khô|them|khô||V|8053|
khomuc|Khô mực|them|khô||V|8039|
tomluoc|Tôm đã luộc|them|chín|đã bỏ vỏ|V|8051002|
sodiep|Sò điệp đã luộc|them|chín|đã bỏ vỏ|V|8080002|
ghe|Ghẹ|them|sống|đã bỏ vỏ|V|8035|
cuabien|Cua biển|them|sống|đã bỏ vỏ|V|8033|
luon|Lươn|them|sống|đã bỏ xương|V|8038|
ocmongtay|Ốc móng tay đã luộc|them|chín|đã bỏ vỏ|V|8074002|
phongtom|Bánh phồng tôm chiên|them|ăn liền||V|8055|
longdo|Lòng đỏ trứng gà|them|sống||V|9002|
longtrang|Lòng trắng trứng gà|them|sống||V|9003|
trungvit|Trứng vịt|them|sống|đã bỏ vỏ|V|9004|
scbeo|Sữa chua tách béo|them|ăn liền||V|10005|
phomai|Phô mai|them|ăn liền||V|10009|
coc|Trái cóc|them|ăn liền|đã bỏ vỏ, hạt|V|5043|
taota|Táo ta|them|ăn liền|đã bỏ hạt|V|5050|
nuoccam|Nước cam nguyên chất|them|ăn liền||V|14005|
ngucoc|Bánh ngũ cốc cao năng lượng|them|ăn liền||V|12086|
snackgao|Snack gạo mặn|them|ăn liền||V|12066|
keolac|Kẹo đậu phộng|them|ăn liền||V|12020|
banhbonglan|Bánh bông lan (theo gram)|them|ăn liền||V|12084|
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

// ----- Phần còn lại của 2 bảng Viện Dinh dưỡng, dùng cho tìm kiếm và ghi món đã ăn -----
// Viện dùng tên miền Bắc: đổi sang tên miền Nam để hiện, giữ tên gốc để tìm
const DOI = [['bánh quẩy', 'giò cháo quẩy'], ['bánh mỳ', 'bánh mì'], ['mỳ chính', 'bột ngọt'], ['mỳ', 'mì'], ['bate', 'pate'], ['pa tê', 'pate'], ['patê', 'pate'], ['nem rán', 'chả giò'], ['nem chua rán', 'nem chua chiên'], ['bánh rán', 'bánh cam'], ['rán', 'chiên'], ['thịt chân giò', 'giò heo'], ['chân giò', 'giò heo'],
  ['củ sắn dây', 'củ sắn dây'], ['bột sắn dây', 'bột sắn dây'], ['củ sắn', 'khoai mì'], ['sắn, củ', 'khoai mì'], ['lá sắn', 'lá khoai mì'], ['bột sắn', 'bột khoai mì'], ['trân châu sắn', 'trân châu'], ['xôi sắn', 'xôi khoai mì'], ['chè sắn', 'chè khoai mì'], ['sắn luộc', 'khoai mì luộc'], ['củ đậu', 'củ sắn'],
  ['trứng vịt lộn', 'hột vịt lộn'], ['lợn', 'heo'], ['ngô bao tử', 'bắp non'], ['bỏng ngô', 'bắp rang'], ['ngô', 'bắp'], ['đậu phụ', 'đậu hũ'], ['tào phớ', 'tàu hũ nước đường'], ['đỗ tương', 'đậu nành'], ['đậu tương', 'đậu nành'], ['đỗ', 'đậu'], ['giá đậu', 'giá'], ['đậu cove', 'đậu que'], ['đậu cô ve', 'đậu que'], ['lạc', 'đậu phộng'], ['vừng', 'mè'], ['dứa', 'thơm'], ['nộm', 'gỏi'], ['dưa chuột', 'dưa leo'],
  ['súp lơ', 'bông cải'], ['mướp đắng', 'khổ qua'], ['bí ngô', 'bí đỏ'], ['bí xanh', 'bí đao'], ['cá quả', 'cá lóc'], ['tiết', 'huyết'], ['bầu dục', 'cật'], ['dạ dày', 'bao tử'], ['ruốc', 'chà bông'], ['hồng xiêm', 'sa pô chê'], ['rau giền', 'rau dền'], ['rau rút', 'rau nhút'], ['rau mùi', 'ngò'], ['vằn thắn', 'hoành thánh'], ['chim câu', 'bồ câu'], ['cùi dừa', 'cơm dừa'], ['ngao', 'nghêu'], ['dọc mùng', 'bạc hà'], ['thìa là', 'thì là'], ['quả', 'trái'], ['bì', 'da'], ['miệng bát', 'đầy chén'], ['caramen', 'bánh flan'], ['hoa quả', 'trái cây'], ['muỗm, quéo', 'xoài quéo'], ['mộc nhĩ', 'nấm mèo'], ['chanh leo', 'chanh dây'], ['quẩy', 'giò cháo quẩy']];
const GIU = /^(Bì bò|Bột ngô|Rau bì)/; // tên riêng, không đổi
const hoa = s => s.charAt(0).toUpperCase() + s.slice(1);
function nam(ten) {
  if (GIU.test(ten)) return ten;
  let s = ' ' + ten.normalize('NFC') + ' ';
  const ra = [];
  for (const [b, n] of DOI) s = s.replace(new RegExp(`(^|[\\s(,+/])(${b})(?=[\\s),+/])`, 'gi'), (_, t, x) => { ra.push(x === x.toLowerCase() ? n : hoa(n)); return `${t}\u0001${ra.length - 1}\u0002`; });
  return hoa(s.replace(/\u0001(\d+)\u0002/g, (_, i) => ra[i]).trim().replace(/\s+/g, ' ').replace(/(\S+ \S+) \(\1\)/gi, '$1'));
}
const bo = s => s.replace(/\s+,/g, ',').replace(/,\s*/g, ' ').replace(/\s+/g, ' ').trim();
const LONG = /^(nước|rượu|bia|dầu|coca|cốc tain|cô nhắc|sữa dê|mỡ heo nước)/i;
const coMa = new Set(CHON.map(c => c[6])), coTen = new Set([...CHON.map(c => c[1].toLowerCase()), ...doc('mon_an_ngoai.txt').map(d => d[2].toLowerCase())]);
const conNL = doc('nguyen_lieu_con_lai.txt').filter(([ma]) => !coMa.has(ma)).map(([ma, goc, kcal]) => {
  let g = goc.normalize('NFC'), tt = '';
  const m = g.match(/,?\s*(tươi|sống|raw|khô)\s*$/i);
  if (m && !/^(hành|thịt trâu|mít)/i.test(g)) { tt = /khô/i.test(m[1]) ? 'khô' : 'sống'; g = g.slice(0, m.index); }
  if (tt === 'sống' && /^(quả|dứa|dâu|dưa|chuối|hồng|mít|mơ|nho|nhót|quất|mắc|muỗm|nước|cùi)/i.test(goc)) tt = '';
  const ten = bo(nam(g.replace(/^Quả (?!trứng)/, ''))).replace(/^Củ (cà rốt|su hào|cải)/, (_, x) => hoa(x));
  return [hoa(ten) + (tt === 'khô' ? ' khô' : ''), Number(kcal), tt, bo(g).toLowerCase(), LONG.test(g) ? 1 : 0, ma];
});
const conMon = doc('mon_an_con_lai.txt').map(([ma, goc, kcal]) => [nam(goc).replace('Cơn hến', 'Cơm hến').replace('chân trâu', 'trân châu'), Number(kcal), goc.normalize('NFC').toLowerCase(), ma.replace(/^V/, 'VPF-000')]).filter(x => !coTen.has(x[0].toLowerCase()));

const A = '/* TỰ SINH: bắt đầu, đừng sửa tay, chạy trich-so-lieu.js */';
const B = '/* TỰ SINH: kết thúc */';
const cu = fs.readFileSync(o('data.js'), 'utf8');
const i = cu.indexOf(A), j = cu.indexOf(B);
if (i < 0 || j < 0) throw new Error('data.js thiếu dấu mốc TỰ SINH');
fs.writeFileSync(o('data.js'), cu.slice(0, i) + `${A}\nconst THUC_PHAM = {\n${ra.join('\n')}\n};\n// Món ăn ngoài, kcal cho 1 phần: [tên, đơn vị, kcal, tên gọi khác, mã]\nconst MON_NGOAI = [\n${ngoai.join('\n')}\n];\n// Nguyên liệu còn lại của bảng Viện Dinh dưỡng: [tên, kcal/100g, trạng thái, tên gốc, là đồ lỏng, mã]\nconst KHO_NL = [\n${conNL.map(x => '  ' + JSON.stringify(x)).join(',\n')}\n];\n// Món ăn còn lại: [tên, kcal 1 phần, tên gốc, mã]\nconst KHO_MON = [\n${conMon.map(x => '  ' + JSON.stringify(x)).join(',\n')}\n];\n` + cu.slice(j));

console.log(`Đã ghi ${ngoai.length} món ăn ngoài, ${conNL.length} nguyên liệu và ${conMon.length} món của phần còn lại`);
console.log(`Đã ghi ${ra.length} thực phẩm vào data.js`);
console.log(`\nkcal lệch hơn 15% so với 4×đạm + 9×béo + 4×bột đường: ${lech15.length}\n  ` + lech15.join('\n  '));
console.log(`\nLệch hơn 20% giữa 2 nguồn: ${lech20.length}\n  ` + lech20.join('\n  '));

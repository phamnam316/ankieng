<?php
// Trang cài đặt, dùng 1 lần: dán key Gemini rồi bấm Lưu. Lưu xong trang tự khóa.
// Muốn đổi key: xóa file du-lieu/cau-hinh.php trên hosting rồi mở lại trang này.
declare(strict_types=1);
ini_set('display_errors', '0');
header('Cache-Control: no-store');
header('X-Frame-Options: DENY');
header('Referrer-Policy: no-referrer');
$file = __DIR__ . '/du-lieu/cau-hinh.php';
$https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https' || getenv('ANGI_THU') === '1';
$xong = is_file($file); $loi = '';
if (!$xong && $https && ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    $key = trim((string) ($_POST['key'] ?? ''));
    if (!preg_match('/^[A-Za-z0-9_.\-]{20,200}$/', $key)) $loi = 'Key chưa đúng. Copy lại nguyên dòng key trong Google AI Studio nha.';
    else {
        $f = @fopen($file, 'x'); // 'x': chỉ tạo được khi chưa có file
        if ($f && fwrite($f, '<?php return ' . var_export(['key' => $key], true) . ';') !== false) { fclose($f); @chmod($file, 0600); $xong = true; }
        else $loi = 'Hosting không cho ghi vào thư mục du-lieu. Đặt quyền thư mục này là 755 rồi thử lại.';
    }
}
$thieu = !function_exists('curl_init') ? 'Hosting chưa bật PHP cURL. Vào phần chọn phiên bản PHP, bật curl.' : '';
?><!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Cài đặt chụp hình món ăn</title>
<style>*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:16px;font:16px/1.55 system-ui,sans-serif;color:#2A2532;background:linear-gradient(140deg,#EEDDFF,#FFF9E3 50%,#CFF3FF)}main{width:100%;max-width:440px;background:#fff;border-radius:28px;padding:26px}h1{font-size:23px;margin:0 0 10px}input{width:100%;min-height:52px;border:1px solid #ddd5e6;border-radius:16px;padding:10px 14px;font-size:16px;margin:8px 0 12px}button{width:100%;min-height:54px;border:0;border-radius:99px;background:#FFB869;font-size:17px;font-weight:600;color:#2A2532}.l{color:#8A3A16}a{color:#5B3FC4}</style></head><body><main>
<?php if ($xong): ?><h1>Đã cài xong 🎉</h1><p>Key đã lưu trên hosting. Mở lại app là chụp hình được.</p><p><a href="https://phamnam316.github.io/ankieng/">Mở app Ăn gì ta?</a></p>
<?php elseif (!$https): ?><h1>Cần mở bằng https</h1><p>Địa chỉ trang này phải bắt đầu bằng <b>https://</b> để key không bị lộ.</p>
<?php else: ?><h1>Dán key Gemini</h1><p>Lấy key miễn phí tại <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio</a>, bấm Create API key rồi copy.</p>
<?php if ($thieu) echo '<p class="l">' . $thieu . '</p>'; if ($loi) echo '<p class="l">' . htmlspecialchars($loi) . '</p>'; ?>
<form method="post" autocomplete="off"><label for="k">Key</label><input id="k" name="key" type="password" required autocomplete="off" spellcheck="false"><button>Lưu key</button></form>
<?php endif; ?></main></body></html>

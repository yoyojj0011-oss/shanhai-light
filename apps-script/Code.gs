/**
 * 山海光點：自動寄送證書（Google Apps Script，免費）
 * 部署方式見同資料夾「設定說明.md」。
 * 安全設計：主旨與內文由伺服器固定產生（不接受任意內容，避免被當寄信跳板）；
 * 只接受 PNG 附件、限制大小、同一 Email 每 6 小時最多 3 封、檢查每日配額。
 */
function doGet() {
  return json_({ ok: true, service: 'shanhai-light-certificate-mail' });
}

function doPost(e) {
  try {
    var data = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    var expectedToken = PropertiesService.getScriptProperties().getProperty('SHARED_SECRET') || '';
    if (expectedToken && data.token !== expectedToken) return json_({ ok: false, error: 'unauthorized' });

    var email = String(data.email || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return json_({ ok: false, error: 'invalid_email' });
    }

    var imageBase64 = String(data.imageBase64 || '');
    // 證書 PNG 約 220KB；base64 上限約 1.5MB，超過視為異常請求。
    if (!imageBase64 || imageBase64.length > 1500000) return json_({ ok: false, error: 'invalid_image' });
    var bytes = Utilities.base64Decode(imageBase64);
    // PNG 簽章：89 50 4E 47（有號 byte 為 -119, 80, 78, 71）
    if (bytes.length < 8 || bytes[0] !== -119 || bytes[1] !== 80 || bytes[2] !== 78 || bytes[3] !== 71) {
      return json_({ ok: false, error: 'invalid_image' });
    }

    var cache = CacheService.getScriptCache();
    var rateKey = 'certmail:' + Utilities.base64EncodeWebSafe(email.toLowerCase());
    var sentCount = Number(cache.get(rateKey) || 0);
    if (sentCount >= 3) return json_({ ok: false, error: 'rate_limited' });

    if (MailApp.getRemainingDailyQuota() < 1) return json_({ ok: false, error: 'quota_exceeded' });

    var name = String(data.name || '森林守護者').slice(0, 20);
    var correct = clampInt_(data.correct, 0, 6);
    var score = clampInt_(data.score, 0, 99999);
    var keys = clampInt_(data.keys, 0, 7);
    var seeds = clampInt_(data.seeds, 0, 9);
    var action = String(data.action || '').slice(0, 60);
    var mode = data.mode === 'quick' ? '快速通關模式' : '探索模式';

    var blob = Utilities.newBlob(bytes, 'image/png', '山海光點_森林守護證書.png');
    MailApp.sendEmail({
      to: email,
      subject: '山海光點：森林守護任務證書',
      body: name + '，恭喜完成森林守護任務！\n\n'
        + '答對 ' + correct + '/6 題・分數 ' + score + '・鑰匙 ' + keys + '/7・光種子 ' + seeds + '/9\n'
        + '完成模式：' + mode + '\n'
        + '今日守護行動：' + action + '\n\n'
        + '你的森林守護證書 PNG 已附在這封信裡。',
      name: '山海光點：森林守護任務',
      attachments: [blob]
    });

    cache.put(rateKey, String(sentCount + 1), 21600); // 6 小時
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: 'send_failed' });
  }
}

function clampInt_(value, min, max) {
  var n = Math.round(Number(value) || 0);
  return Math.max(min, Math.min(max, n));
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

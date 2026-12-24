
/* GAME MAKERS 2027 — Telegram-native card sharing.
   Uses a separate Edge Function. Does not alter message assignment. */
(function () {
  "use strict";

  const API = "https://eqjdhxexiefpzgxeljbi.supabase.co/functions/v1/smart-function";
  const FILE_NAME = "game-makers-2027-message.jpg";

  function convertToJpeg(blob) {
    return createImageBitmap(blob).then(function (bitmap) {
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1350;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#080d0c";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();

      return new Promise(function (resolve, reject) {
        canvas.toBlob(function (jpeg) {
          if (jpeg) resolve(jpeg);
          else reject(new Error("تعذّر تحويل البطاقة إلى JPEG."));
        }, "image/jpeg", 0.92);
      });
    });
  }

  function blobToBase64(blob) {
    return new Promise(function (resolve, reject) {
      const reader = new FileReader();
      reader.onerror = function () {
        reject(new Error("تعذّرت قراءة صورة البطاقة."));
      };
      reader.onload = function () {
        const dataUrl = String(reader.result || "");
        resolve(dataUrl.slice(dataUrl.indexOf(",") + 1));
      };
      reader.readAsDataURL(blob);
    });
  }

  async function prepareImage(blob, initData, caption, prepareShare) {
    if (!blob) throw new Error("لم يتم إنشاء صورة البطاقة.");
    if (!initData) throw new Error("افتح التجربة من داخل Telegram أولاً.");

    const jpeg = await convertToJpeg(blob);
    const imageBase64 = await blobToBase64(jpeg);

    const response = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        initData: initData,
        imageBase64: imageBase64,
        caption: caption || "GAME MAKERS 2027",
        prepareShare: Boolean(prepareShare)
      })
    });

    const data = await response.json().catch(function () { return {}; });
    if (!response.ok) {
      throw new Error(data.error || "تعذّر تجهيز البطاقة عبر البوت.");
    }
    return data;
  }

  async function download(blob, fileName, initData) {
    const data = await prepareImage(blob, initData, "", false);
    const tg = window.Telegram && window.Telegram.WebApp;

    if (!data.downloadUrl) throw new Error("لم يصل رابط تنزيل الصورة.");

    if (
      tg &&
      typeof tg.downloadFile === "function" &&
      (!tg.isVersionAtLeast || tg.isVersionAtLeast("8.0"))
    ) {
      tg.downloadFile({
        url: data.downloadUrl + "&download=1",
        file_name: fileName || FILE_NAME
      }, function (accepted) {
        if (!accepted && tg.showAlert) {
          tg.showAlert("لم يتم تأكيد تنزيل الصورة.");
        }
      });
      return data;
    }

    if (tg && typeof tg.openLink === "function") tg.openLink(data.downloadUrl);
    else window.open(data.downloadUrl, "_blank", "noopener");

    return data;
  }

  async function share(blob, messageText, initData) {
    const tg = window.Telegram && window.Telegram.WebApp;

    if (!tg || typeof tg.shareMessage !== "function") {
      throw new Error("تحديث Telegram مطلوب لدعم مشاركة الصور من Mini App (الإصدار 8.0 أو أحدث).");
    }

    if (tg.isVersionAtLeast && !tg.isVersionAtLeast("8.0")) {
      throw new Error("حدّث Telegram إلى الإصدار 8.0 أو أحدث ثم أعد المحاولة.");
    }

    const caption = (messageText || "") + "\n\nGAME MAKERS 2027";
    const data = await prepareImage(blob, initData, caption, true);

    if (!data.preparedMessageId) {
      throw new Error("لم يتمكن البوت من تجهيز رسالة المشاركة.");
    }

    tg.shareMessage(data.preparedMessageId, function (sent) {
      if (!sent && tg.showAlert) {
        tg.showAlert("لم يتم إرسال البطاقة. يمكنك المحاولة مرة أخرى.");
      }
    });

    return data;
  }

  window.GMShare = Object.freeze({
    download: download,
    share: share
  });
})();

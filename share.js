
/* GAME MAKERS 2027 — Local image save and share */
(function () {
  "use strict";

  const FILE_NAME = "game-makers-2027-message.png";

  function makeFile(blob, fileName) {
    if (!blob) throw new Error("لم يتم إنشاء صورة البطاقة.");

    const type = blob.type || "image/png";
    return new File(
      [blob],
      fileName || FILE_NAME,
      { type }
    );
  }

  async function download(blob, fileName) {
    const file = makeFile(blob, fileName);
    const url = URL.createObjectURL(file);

    const link = document.createElement("a");
    link.href = url;
    link.download = file.name;
    link.style.display = "none";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 60000);

    return { success: true };
  }

  async function share(blob, messageText) {
    const file = makeFile(blob, FILE_NAME);
    const text = (
      (messageText || "") + "\n\nGAME MAKERS 2027"
    ).trim();

    if (navigator.share) {
      try {
        const payload = {
          files: [file],
          title: "GAME MAKERS 2027",
          text
        };

        if (
          !navigator.canShare ||
          navigator.canShare({ files: [file] })
        ) {
          await navigator.share(payload);
          return { success: true };
        }
      } catch (error) {
        if (error.name === "AbortError") {
          return { success: false, cancelled: true };
        }
      }
    }

    await download(file, FILE_NAME);

    const message =
      "المشاركة المباشرة غير مدعومة هنا. تم تجهيز تنزيل الصورة؛ افتحها من التنزيلات واختر مشاركة.";

    const tg = window.Telegram && window.Telegram.WebApp;

    if (tg && tg.showAlert) {
      tg.showAlert(message);
    } else {
      alert(message);
    }

    return { success: true, fallback: true };
  }

  window.GMShare = Object.freeze({
    download,
    share
  });
})();

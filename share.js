
/* GAME MAKERS 2027 — Telegram-friendly local image save and share */
(function () {
  "use strict";

  const FILE_NAME = "game-makers-2027-message.png";

  function makeFile(blob, fileName) {
    if (!blob) throw new Error("لم يتم إنشاء صورة البطاقة.");
    return new File([blob], fileName || FILE_NAME, {
      type: blob.type || "image/png"
    });
  }

  function showMessage(message) {
    const tg = window.Telegram && window.Telegram.WebApp;
    if (tg && tg.showAlert) tg.showAlert(message);
    else alert(message);
  }

  async function download(blob, fileName) {
    const file = makeFile(blob, fileName || FILE_NAME);

    if (navigator.share && navigator.canShare) {
      try {
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: "GAME MAKERS 2027"
          });
          return { success: true, method: "native-share-sheet" };
        }
      } catch (error) {
        if (error && error.name === "AbortError") {
          return { success: false, cancelled: true };
        }
      }
    }

    const url = URL.createObjectURL(file);
    const opened = window.open(url, "_blank");

    if (!opened) {
      const link = document.createElement("a");
      link.href = url;
      link.download = file.name;
      link.target = "_blank";
      link.rel = "noopener";
      document.body.appendChild(link);
      link.click();
      link.remove();
    }

    setTimeout(() => URL.revokeObjectURL(url), 5 * 60 * 1000);

    showMessage(
      "إذا لم تُحفَظ الصورة تلقائياً، ستُفتح لك الصورة. اضغط عليها مطولاً ثم اختر تنزيل الصورة أو حفظها."
    );

    return { success: true, method: "image-viewer" };
  }

  async function share(blob, messageText) {
    const file = makeFile(blob, FILE_NAME);
    const text = ((messageText || "") + "\n\nGAME MAKERS 2027").trim();

    if (navigator.share) {
      try {
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: "GAME MAKERS 2027",
            text
          });
          return { success: true };
        }
      } catch (error) {
        if (error && error.name === "AbortError") {
          return { success: false, cancelled: true };
        }
      }
    }

    return await download(blob, FILE_NAME);
  }

  window.GMShare = Object.freeze({ download, share });
})();

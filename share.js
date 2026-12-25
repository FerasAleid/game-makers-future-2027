
/* GAME MAKERS 2027 — Android & iPhone image sharing */
(function () {
  "use strict";

  const FILE_NAME = "game-makers-2027-message.png";

  function makeFile(blob) {
    if (!blob) throw new Error("لم يتم إنشاء صورة البطاقة.");
    return new File([blob], FILE_NAME, {
      type: blob.type || "image/png"
    });
  }

  function showMessage(message) {
    const tg = window.Telegram && window.Telegram.WebApp;
    if (tg && tg.showAlert) tg.showAlert(message);
    else alert(message);
  }

  function getSupport(file) {
    const ua = navigator.userAgent || "";
    const device = /iPhone|iPad|iPod/i.test(ua)
      ? "iPhone/iPad"
      : /Android/i.test(ua) ? "Android" : "Other";

    let fileShare = false;
    try {
      fileShare = !!(
        navigator.share &&
        navigator.canShare &&
        navigator.canShare({ files: [file] })
      );
    } catch (_) {}

    return {
      device,
      secure: window.isSecureContext,
      shareApi: typeof navigator.share === "function",
      fileShare
    };
  }

  async function fallback(file) {
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = file.name;
    link.target = "_blank";
    link.rel = "noopener";
    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 10 * 60 * 1000);

    showMessage(
      "لم تعمل المشاركة الأصلية. حاول فتح الصورة من التنزيلات، أو افتح التجربة في متصفح Chrome أو Safari."
    );

    return { success: false, fallback: true };
  }

  async function download(blob) {
    const file = makeFile(blob);
    const support = getSupport(file);

    if (support.secure && support.fileShare) {
      try {
        await navigator.share({
          files: [file],
          title: "GAME MAKERS 2027"
        });
        return { success: true, method: "native-share" };
      } catch (error) {
        if (error && error.name === "AbortError") {
          return { success: false, cancelled: true };
        }

        showMessage(
          "فشلت المشاركة. الجهاز: " + support.device +
          "\nالخطأ: " + (error.name || "غير معروف")
        );
        return await fallback(file);
      }
    }

    showMessage(
      "نتيجة فحص المشاركة:" +
      "\nالجهاز: " + support.device +
      "\nHTTPS: " + (support.secure ? "نعم" : "لا") +
      "\nواجهة المشاركة: " + (support.shareApi ? "متاحة" : "غير متاحة") +
      "\nمشاركة الملفات: " + (support.fileShare ? "مدعومة" : "غير مدعومة") +
      "\nسنحاول التنزيل بالطريقة البديلة."
    );

    return await fallback(file);
  }

  async function share(blob, messageText) {
    const file = makeFile(blob);
    const support = getSupport(file);
    const text = ((messageText || "") + "\n\nGAME MAKERS 2027").trim();

    if (support.secure && support.fileShare) {
      try {
        await navigator.share({
          files: [file],
          title: "GAME MAKERS 2027",
          text
        });
        return { success: true };
      } catch (error) {
        if (error.name === "AbortError") {
          return { success: false, cancelled: true };
        }
        showMessage(
          "تعذّرت المشاركة. الجهاز: " + support.device +
          "\nالخطأ: " + (error.name || "غير معروف")
        );
      }
    }

    return await fallback(file);
  }

  window.GMShare = Object.freeze({ download, share });
})();

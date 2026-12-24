
/* GAME MAKERS 2027 — isolated image sharing helper
   No Telegram/Supabase/API or message-assignment logic is changed here. */

(function () {
  "use strict";

  const FILE_NAME = "game-makers-2027-message.png";
  const MIME = "image/png";

  function makeFile(blob) {
    return new File([blob], FILE_NAME, {
      type: MIME,
      lastModified: Date.now()
    });
  }

  function showFallback(message) {
    const note = document.querySelector("#cardPreview p");
    if (note) note.textContent = message;
  }

  function download(blob, fileName) {
    if (!blob) return false;

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = fileName || FILE_NAME;
    link.rel = "noopener";
    link.style.position = "fixed";
    link.style.left = "-10000px";

    document.body.appendChild(link);
    link.click();
    link.remove();

    // Keep URL alive briefly for Android/WebView handling.
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 60000);

    showFallback(
      "إذا لم يبدأ الحفظ تلقائياً، اضغط مطولاً على صورة البطاقة واختر حفظ الصورة. ويمكنك بعدها إرفاقها في Telegram من المعرض."
    );

    return true;
  }

  function share(blob, messageText) {
    if (!blob) return;

    // Must be called directly from the user's tap.
    if (typeof navigator.share === "function") {
      let file;

      try {
        file = makeFile(blob);
      } catch (e) {
        download(blob, FILE_NAME);
        return;
      }

      try {
        const payload = {
          files: [file],
          title: "GAME MAKERS 2027",
          text:
            (messageText || "") +
            "\n\nGAME MAKERS 2027"
        };

        if (
          typeof navigator.canShare === "function" &&
          !navigator.canShare({ files: [file] })
        ) {
          download(blob, FILE_NAME);

          showFallback(
            "هذه النافذة لا تقبل مشاركة ملفات الصور. بدأنا حفظ البطاقة؛ افتح Telegram وأرفق الصورة من المعرض."
          );
          return;
        }

        // Invoke immediately inside the button click.
        const result = navigator.share(payload);

        Promise.resolve(result)
          .then(function () {
            // User chooses Telegram and the destination chat.
          })
          .catch(function (error) {
            if (error && error.name === "AbortError") {
              return;
            }

            download(blob, FILE_NAME);

            showFallback(
              "تعذّرت المشاركة المباشرة من نافذة Telegram. بدأ حفظ الصورة؛ أرفقها من المعرض داخل المحادثة."
            );
          });

      } catch (error) {
        download(blob, FILE_NAME);

        showFallback(
          "تعذّرت المشاركة المباشرة. بدأ حفظ الصورة؛ أرفقها من المعرض داخل Telegram."
        );
      }

      return;
    }

    download(blob, FILE_NAME);

    showFallback(
      "المشاركة المباشرة للصور غير مدعومة في هذه النافذة. احفظ البطاقة ثم أرفقها من معرض الهاتف في Telegram."
    );
  }

  window.GMShare = Object.freeze({
    share: share,
    download: download
  });

})();

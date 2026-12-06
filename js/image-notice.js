(function () {
    "use strict";

    var notice = document.getElementById("imageNotice");
    if (!notice) { return; }

    var noticeKey = "pfImageNoticeSeen";
    try {
        if (window.sessionStorage.getItem(noticeKey)) { return; }
        window.sessionStorage.setItem(noticeKey, "1");
    } catch (e) {
        // The notice still works if browser storage is disabled.
    }

    var timer;

    function dismissNotice() {
        notice.hidden = true;
        window.clearTimeout(timer);
    }

    function startDismissTimer() {
        window.clearTimeout(timer);
        timer = window.setTimeout(dismissNotice, 11000);
    }

    notice.querySelector(".image-notice-close").addEventListener("click", dismissNotice);
    notice.addEventListener("mouseenter", function () { window.clearTimeout(timer); });
    notice.addEventListener("mouseleave", startDismissTimer);
    notice.addEventListener("focusin", function () { window.clearTimeout(timer); });
    notice.addEventListener("focusout", startDismissTimer);

    // This script is loaded immediately after the notice at the start of <body>,
    // so the message can appear while the rest of the page is still parsing.
    notice.hidden = false;
    startDismissTimer();
})();

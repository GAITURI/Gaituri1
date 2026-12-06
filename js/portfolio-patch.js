/*!
 * Portfolio patch: screenshot gallery + lightbox for .pf-card blocks.
 * Loaded AFTER js/scripts.js. Uses jQuery + Bootstrap 4 modal that the
 * page already loads, so smooth-scroll and scrollspy are untouched.
 */
(function ($) {
    "use strict";

    var PLACEHOLDER =
        "data:image/svg+xml;charset=utf-8," +
        encodeURIComponent(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000">' +
            '<rect width="1600" height="1000" fill="#f1f3f5"/>' +
            '<text x="800" y="500" text-anchor="middle" font-family="Arial,sans-serif" ' +
            'font-size="56" font-weight="700" fill="#adb5bd">Screenshot coming soon</text></svg>'
        );

    // ---- 1. Missing screenshots fall back to a neutral placeholder ----------
    function useFallback(img) {
        if (img.getAttribute("src") !== PLACEHOLDER) {
            img.setAttribute("src", PLACEHOLDER);
        }
    }
    // 'error' does not bubble, so listen in the capture phase.
    document.addEventListener(
        "error",
        function (e) {
            var t = e.target;
            if (t && t.tagName === "IMG" && $(t).closest(".pf-card, #pfLightbox").length) {
                useFallback(t);
            }
        },
        true
    );
    // Catch images that failed before this script attached the listener.
    $(window).on("load", function () {
        $(".pf-card img").each(function () {
            if (this.complete && this.naturalWidth === 0) { useFallback(this); }
        });
    });

    // ---- 2. Card gallery: thumbnail swaps the large screenshot --------------
    var $modal = $("#pfLightbox");
    var $img = $("#pfLightboxImg");
    var $title = $("#pfLightboxTitle");
    var $caption = $("#pfLightboxCaption");
    var $count = $("#pfLightboxCount");
    var items = [];
    var current = 0;

    function showInCard($card, i) {
        var $thumbs = $card.find(".pf-thumb");
        var $t = $thumbs.eq(i);
        if (!$t.length) { return; }
        var $ti = $t.find("img");
        $thumbs.removeClass("active").removeAttr("aria-current");
        $t.addClass("active").attr("aria-current", "true");
        $card.find(".pf-hero img").attr({ src: $ti.attr("src"), alt: $ti.attr("alt") || "" });
        $card.data("pfIndex", i);
    }

    $(".pf-card").each(function () {
        showInCard($(this), 0);
    });

    $(document).on("click", ".pf-thumb", function () {
        var $card = $(this).closest(".pf-card");
        showInCard($card, $card.find(".pf-thumb").index(this));
    });

    // ---- 3. Lightbox ---------------------------------------------------------
    function render(i) {
        if (!items.length) { return; }
        current = (i + items.length) % items.length;
        $img.attr({ src: items[current].src, alt: items[current].alt });
        $caption.text(items[current].alt);
        $count.text(current + 1 + " / " + items.length);
    }

    $(document).on("click", ".pf-hero", function () {
        var $card = $(this).closest(".pf-card");
        items = $card.find(".pf-thumb img").map(function () {
            return { src: this.getAttribute("src"), alt: this.getAttribute("alt") || "" };
        }).get();
        $title.text($card.attr("data-title") || "Screenshots");
        render($card.data("pfIndex") || 0);
        $modal.modal("show");
    });

    $modal.on("click", ".pf-prev", function () { render(current - 1); });
    $modal.on("click", ".pf-next", function () { render(current + 1); });

    $modal.on("shown.bs.modal", function () {
        $(document).on("keydown.pf", function (e) {
            if (e.which === 37) { render(current - 1); }
            if (e.which === 39) { render(current + 1); }
        });
    });
    $modal.on("hidden.bs.modal", function () { $(document).off("keydown.pf"); });

    // touch swipe on the lightbox image
    var startX = null;
    $modal.find(".modal-body")
        .on("touchstart", function (e) { startX = e.originalEvent.touches[0].clientX; })
        .on("touchend", function (e) {
            if (startX === null) { return; }
            var dx = e.originalEvent.changedTouches[0].clientX - startX;
            if (Math.abs(dx) > 40) { render(current + (dx < 0 ? 1 : -1)); }
            startX = null;
        });

})(jQuery);

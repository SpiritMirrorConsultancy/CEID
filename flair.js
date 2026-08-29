/*
 * CEID — flair.js
 *
 * Purely visual companion to script.js. Never writes price
 * data, never touches script.js's job — only reacts to DOM
 * changes script.js already makes, and handles scroll reveal.
 */

(function () {

    "use strict";

    var reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;


    /* ---------------------------------------------------
       Scroll reveal
       --------------------------------------------------- */

    var revealEls = document.querySelectorAll(".reveal");

    if (reduceMotion || !("IntersectionObserver" in window)) {

        revealEls.forEach(function (el) {
            el.classList.add("in-view");
        });

    } else {

        var io = new IntersectionObserver(
            function (entries) {

                entries.forEach(function (entry) {

                    if (entry.isIntersecting) {
                        entry.target.classList.add("in-view");
                        io.unobserve(entry.target);
                    }

                });

            },
            { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
        );

        revealEls.forEach(function (el) {
            io.observe(el);
        });

    }


    /* ---------------------------------------------------
       Direction-aware price flash

       Watches every live price cell (the price table and
       the CoinMarketCap grid). When script.js updates a
       cell's text, this compares the new number to the
       previous one and flashes green (up) or rust (down).
       --------------------------------------------------- */

    if (!reduceMotion) {

        var cells = document.querySelectorAll(
            '#price-table td[id], .cmc-card strong[id]'
        );

        var lastValue = new WeakMap();

        function parseNumber(text) {

            var cleaned = String(text).replace(/[^0-9.\-]/g, "");
            var n = parseFloat(cleaned);

            return isNaN(n) ? null : n;

        }

        function flash(el, direction) {

            el.classList.remove("flash-up", "flash-down");

            // restart the animation even if it's still running
            void el.offsetWidth;

            el.classList.add(direction);

        }

        cells.forEach(function (cell) {

            lastValue.set(cell, parseNumber(cell.textContent));

            var observer = new MutationObserver(function () {

                var next = parseNumber(cell.textContent);
                var prev = lastValue.get(cell);

                if (next !== null && prev !== null && next !== prev) {
                    flash(cell, next > prev ? "flash-up" : "flash-down");
                }

                lastValue.set(cell, next);

            });

            observer.observe(cell, {
                childList: true,
                characterData: true,
                subtree: true
            });

        });

    }

})();

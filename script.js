/*
 * ============================================================
 * CEID CLIENT
 * ============================================================
 *
 * The browser talks only to the Cloudflare Worker.
 *
 * The browser never receives:
 *
 * - Bitpanda API key
 * - any other private credential
 *
 * Refresh interval:
 *
 * 60 seconds
 *
 * ============================================================
 */


const WORKER_URL =
    "https://ceid.vallorstand.workers.dev/api/prices";


const REFRESH_INTERVAL =
    60 * 1000;


/* ============================================================
   FETCH CEID DATA
   ============================================================ */

async function fetchCEIDData() {

    const status =
        document.getElementById(
            "connection-status"
        );


    try {

        if (status) {

            status.textContent =
                "Updating...";

            status.className =
                "status";

        }


        const response =
            await fetch(
                WORKER_URL,
                {
                    method: "GET",

                    cache: "no-store"
                }
            );


        if (!response.ok) {

            throw new Error(
                `Worker returned HTTP ${response.status}`
            );

        }


        const data =
            await response.json();


        if (data.error) {

            throw new Error(
                data.error
            );

        }


        displayExchangePrices(
            data.exchanges
        );


        displayCoinMarketCap(
            data.coinmarketcap
        );


        updateLastUpdated(
            data.timestamp
        );


        if (status) {

            status.textContent =
                "Live";

            status.className =
                "status connected";

        }


    } catch (error) {

        console.error(
            "CEID data error:",
            error
        );


        if (status) {

            status.textContent =
                "Data error";

            status.className =
                "status error";

        }


        const lastUpdated =
            document.getElementById(
                "last-updated"
            );


        if (lastUpdated) {

            lastUpdated.textContent =
                "Unable to update";

        }

    }

}


/* ============================================================
   EXCHANGE PRICE DISPLAY
   ============================================================ */

function displayExchangePrices(
    exchanges
) {

    if (!exchanges) {

        return;

    }


    for (
        const [
            exchange,
            exchangeData
        ]
        of Object.entries(
            exchanges
        )
    ) {


        if (
            !exchangeData ||
            !exchangeData.prices
        ) {

            continue;

        }


        for (
            const asset of
            Object.keys(
                exchangeData.prices
            )
        ) {


            const element =
                document.getElementById(
                    `${exchange}-${asset}`
                );


            if (!element) {

                continue;

            }


            const assetData =
                exchangeData.prices[
                    asset
                ];


            if (
                !assetData ||
                assetData.price === null ||
                assetData.price === undefined ||
                Number.isNaN(
                    Number(
                        assetData.price
                    )
                )
            ) {

                element.textContent =
                    "—";

                continue;

            }


            const formatted =
                formatPrice(
                    assetData.price
                );


            element.textContent =
                assetData.quote
                    ? `${formatted} ${assetData.quote}`
                    : formatted;

        }

    }

}


/* ============================================================
   COINMARKETCAP DISPLAY
   ============================================================ */

function displayCoinMarketCap(
    cmc
) {

    if (
        !cmc ||
        !cmc.prices
    ) {

        return;

    }


    for (
        const asset of
        Object.keys(
            cmc.prices
        )
    ) {


        const element =
            document.getElementById(
                `cmc-${asset}`
            );


        if (!element) {

            continue;

        }


        const assetData =
            cmc.prices[
                asset
            ];


        if (
            !assetData ||
            assetData.price === null ||
            assetData.price === undefined
        ) {

            element.textContent =
                "—";

            continue;

        }


        element.textContent =
            `$${formatPrice(
                assetData.price
            )}`;

    }


    const updated =
        document.getElementById(
            "cmc-last-updated"
        );


    if (
        updated &&
        cmc.timestamp
    ) {

        updated.textContent =
            `Updated ${formatTime(
                cmc.timestamp
            )}`;

    }

}


/* ============================================================
   PRICE FORMATTER
   ============================================================ */

function formatPrice(
    value
) {

    const number =
        Number(
            value
        );


    if (
        !Number.isFinite(
            number
        )
    ) {

        return "—";

    }


    return number.toLocaleString(
        "en-US",
        {
            minimumFractionDigits:
                2,

            maximumFractionDigits:
                2
        }
    );

}


/* ============================================================
   TIME FORMATTER
   ============================================================ */

function formatTime(
    timestamp
) {

    const date =
        new Date(
            timestamp
        );


    if (
        Number.isNaN(
            date.getTime()
        )
    ) {

        return "—";

    }


    return date.toLocaleTimeString(
        undefined,
        {
            hour:
                "2-digit",

            minute:
                "2-digit",

            second:
                "2-digit"
        }
    );

}


/* ============================================================
   LAST UPDATED
   ============================================================ */

function updateLastUpdated(
    timestamp
) {

    const element =
        document.getElementById(
            "last-updated"
        );


    if (
        !element ||
        !timestamp
    ) {

        return;

    }


    element.textContent =
        formatTime(
            timestamp
        );

}


/* ============================================================
   INITIAL LOAD
   ============================================================ */

fetchCEIDData();


/* ============================================================
   REFRESH — EXACTLY ONCE PER 60 SECONDS
   ============================================================ */

setInterval(
    fetchCEIDData,
    REFRESH_INTERVAL
);
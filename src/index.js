const ETH_SPOT_URL = "https://api.coinbase.com/v2/prices/ETH-USD/spot";

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function wantsJson(request, url) {
  if (url.searchParams.get("format") === "json") {
    return true;
  }
  const accept = request.headers.get("Accept") ?? "";
  return accept.includes("application/json") && !accept.includes("text/html");
}

async function handleEthPrice(request, url) {
  try {
    const response = await fetch(ETH_SPOT_URL, {
      headers: {
        Accept: "application/json",
        "User-Agent": "cloudflare-hello-world-worker",
      },
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      console.error(
        JSON.stringify({
          event: "eth_fetch_failed",
          status: response.status,
          url: ETH_SPOT_URL,
        })
      );
      return Response.json(
        { error: "Upstream API error", status: response.status },
        { status: 502 }
      );
    }

    const payload = await response.json();
    const amount = payload?.data?.amount;
    const base = payload?.data?.base ?? "ETH";
    const currency = payload?.data?.currency ?? "USD";

    if (typeof amount !== "string" && typeof amount !== "number") {
      console.error(
        JSON.stringify({ event: "eth_parse_failed", url: ETH_SPOT_URL })
      );
      return Response.json(
        { error: "Unexpected JSON format from upstream API" },
        { status: 502 }
      );
    }

    const numericAmount = Number(amount);
    const updatedAt = new Date().toISOString();

    console.log(
      JSON.stringify({
        event: "eth_fetch_ok",
        pair: `${base}-${currency}`,
        amount: String(amount),
      })
    );

    if (wantsJson(request, url)) {
      return Response.json(
        {
          pair: `${base}-${currency}`,
          base,
          currency,
          amount: numericAmount,
          amount_raw: String(amount),
          source: "coinbase",
          updated_at: updatedAt,
        },
        {
          headers: {
            "Cache-Control": "no-store",
          },
        }
      );
    }

    const formattedPrice = numericAmount.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
    });

    const html = `<!doctype html>
<html lang="ru">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(base)}/${escapeHtml(currency)} — ${escapeHtml(formattedPrice)}</title>
    <style>
      body {
        margin: 0;
        min-height: 100dvh;
        display: grid;
        place-items: center;
        padding: 24px;
        font-family: system-ui, -apple-system, sans-serif;
        background: #fdfaf1;
        color: #111827;
      }
      main {
        text-align: center;
      }
      .label {
        font-size: 14px;
        color: #6b7280;
        margin-bottom: 8px;
      }
      .price {
        font-size: clamp(2.5rem, 8vw, 4rem);
        font-weight: 700;
        letter-spacing: -0.03em;
        margin: 0 0 12px;
      }
      .meta {
        font-size: 13px;
        color: #6b7280;
      }
      a {
        color: #111827;
      }
    </style>
  </head>
  <body>
    <main>
      <div class="label">${escapeHtml(base)} / ${escapeHtml(currency)} (Coinbase)</div>
      <div class="price">${escapeHtml(formattedPrice)}</div>
      <div class="meta">
        Обновлено: ${escapeHtml(updatedAt)} · <a href="/eth?format=json">JSON</a> · <a href="/">На главную</a>
      </div>
    </main>
  </body>
</html>`;

    return new Response(html, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error(
      JSON.stringify({
        event: "eth_fetch_exception",
        message: error instanceof Error ? error.message : String(error),
      })
    );
    return Response.json(
      { error: "Failed to fetch ETH price" },
      { status: 502 }
    );
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/eth" || url.pathname === "/eth/") {
      return handleEthPrice(request, url);
    }

    return env.ASSETS.fetch(request);
  },
};

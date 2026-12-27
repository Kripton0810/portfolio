type SearchHit = {
  title: string
  url: string
  snippet: string
}

export function isGoogleSearchUrl(rawUrl: string) {
  try {
    const url = new URL(rawUrl)
    const host = url.hostname.replace(/^www\./, "").toLowerCase()
    return (host === "google.com" || host.endsWith(".google.com")) && url.pathname.startsWith("/search")
  } catch {
    return false
  }
}

export function googleSearchBlocked(html: string) {
  return html.includes("/httpservice/retry/enablejs") || html.includes("not supported anymore")
}

export async function renderGoogleSearchPage(pageUrl: string, browseBase: string) {
  const query = new URL(pageUrl).searchParams.get("q") || ""
  const hits = query ? await fetchSearchHits(query) : []
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(query ? `${query} - Google Search` : "Google Search")}</title>
  <style>
    body { margin: 0; font-family: Arial, sans-serif; color: #202124; background: #fff; }
    header { display: flex; gap: 16px; align-items: center; padding: 16px 20px; border-bottom: 1px solid #ebebeb; }
    header strong { font-size: 22px; color: #4285f4; }
    form { display: flex; flex: 1; max-width: 640px; }
    input { flex: 1; border: 1px solid #dfe1e5; border-radius: 24px; padding: 10px 16px; font-size: 16px; }
    button { margin-left: 8px; border: 0; border-radius: 4px; background: #f8f9fa; padding: 0 16px; cursor: pointer; }
    main { padding: 18px 20px 32px; max-width: 720px; }
    .hit { margin: 0 0 22px; }
    .hit a { color: #1a0dab; font-size: 20px; text-decoration: none; }
    .hit .url { color: #202124; font-size: 14px; margin: 4px 0; }
    .hit p { margin: 0; color: #4d5156; font-size: 14px; line-height: 1.5; }
    .note { color: #5f6368; }
  </style>
</head>
<body>
  <header>
    <strong>Google</strong>
    <form>
      <input name="q" value="${escapeAttr(query)}" aria-label="Search Google">
      <button type="submit">Search</button>
    </form>
  </header>
  <main>
    ${hits.length ? hits.map(hitHtml).join("") : `<p class="note">${query ? "No results found." : "Type a search to see results."}</p>`}
  </main>
  <script>
    (function(){
      var PAGE=${JSON.stringify(pageUrl)};
      try { parent.postMessage({ type: "sd-ie-location", url: PAGE }, "*"); } catch (e) {}
      function go(url) {
        if (parent !== window) {
          try { parent.postMessage({ type: "sd-ie-navigate", url: url }, "*"); } catch (e) {}
        } else {
          location.href = ${JSON.stringify(browseBase)} + "?url=" + encodeURIComponent(url);
        }
      }
      document.addEventListener("submit", function(event) {
        event.preventDefault();
        var q = (event.target.q && event.target.q.value || "").trim();
        go(q ? "https://www.google.com/search?q=" + encodeURIComponent(q) : "https://www.google.com/");
      });
      document.addEventListener("click", function(event) {
        var link = event.target && event.target.closest ? event.target.closest("a[data-url]") : null;
        if (!link) return;
        event.preventDefault();
        go(link.getAttribute("data-url"));
      });
    })();
  </script>
</body>
</html>`
}

async function fetchSearchHits(query: string): Promise<SearchHit[]> {
  const response = await fetch(`https://www.bing.com/search?q=${encodeURIComponent(query)}`, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      Accept: "text/html",
      "Accept-Language": "en-US,en;q=0.9",
    },
    signal: AbortSignal.timeout(15000),
  })
  const html = await response.text()
  return parseBingHits(html)
}

function parseBingHits(html: string): SearchHit[] {
  const hits: SearchHit[] = []
  const blocks = html.split('class="b_algo"').slice(1)
  for (const block of blocks) {
    const link = block.match(/<h2[^>]*>\s*<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i)
    if (!link) continue
    const url = decodeBingUrl(decodeHtml(link[1]))
    const title = stripTags(link[2])
    if (!url || !title) continue
    const snippetMatch = block.match(/<p[^>]*>([\s\S]*?)<\/p>/i)
    hits.push({
      title,
      url,
      snippet: snippetMatch ? stripTags(snippetMatch[1]) : "",
    })
    if (hits.length >= 10) break
  }
  return hits
}

function decodeBingUrl(href: string) {
  try {
    const url = new URL(href, "https://www.bing.com")
    const encoded = url.searchParams.get("u")
    if (encoded && encoded.startsWith("a1")) {
      return Buffer.from(encoded.slice(2), "base64").toString("utf8")
    }
    if (url.hostname.endsWith("bing.com")) return ""
    return url.href
  } catch {
    return ""
  }
}

function hitHtml(hit: SearchHit) {
  return `<article class="hit">
    <a href="${escapeAttr(hit.url)}" data-url="${escapeAttr(hit.url)}">${escapeHtml(hit.title)}</a>
    <div class="url">${escapeHtml(hit.url)}</div>
    ${hit.snippet ? `<p>${escapeHtml(hit.snippet)}</p>` : ""}
  </article>`
}

function stripTags(value: string) {
  return decodeHtml(value.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim())
}

function decodeHtml(value: string) {
  let current = value
  for (let i = 0; i < 3; i += 1) {
    const next = current
      .replace(/&amp;/g, "&")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&#(\d+);/g, (_match, code) => String.fromCharCode(Number(code)))
      .replace(/&#x([0-9a-f]+);/gi, (_match, code) => String.fromCharCode(parseInt(code, 16)))
    if (next === current) break
    current = next
  }
  return current
}

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
}

function escapeAttr(value: string) {
  return escapeHtml(value).replace(/"/g, "&quot;")
}

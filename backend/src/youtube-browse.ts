type VideoCard = {
  id: string
  title: string
  channel: string
  length: string
}

export function isYouTubeUrl(rawUrl: string) {
  try {
    const host = new URL(rawUrl).hostname.replace(/^www\./, "").toLowerCase()
    return host === "youtube.com" || host === "m.youtube.com" || host === "youtu.be" || host === "youtube-nocookie.com"
  } catch {
    return false
  }
}

export function renderYouTubePage(pageUrl: string, html: string, browseBase: string) {
  const url = new URL(pageUrl)
  const videoId = watchId(url)
  const query = url.searchParams.get("search_query") || url.searchParams.get("q") || ""
  const videos = extractVideos(html)
  const title = videoId ? watchTitle(html) || videos.find((item) => item.id === videoId)?.title || "YouTube" : query ? `${query} - YouTube` : "YouTube"

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(title)}</title>
  <style>
    body { margin: 0; font-family: Arial, sans-serif; background: #fff; color: #0f0f0f; }
    header { display: flex; gap: 12px; align-items: center; padding: 12px 16px; border-bottom: 1px solid #e5e5e5; }
    header strong { font-size: 18px; }
    form { display: flex; flex: 1; max-width: 560px; }
    input { flex: 1; border: 1px solid #ccc; border-right: 0; border-radius: 18px 0 0 18px; padding: 8px 14px; font-size: 14px; }
    button { border: 1px solid #ccc; border-radius: 0 18px 18px 0; background: #f8f8f8; padding: 8px 16px; cursor: pointer; }
    main { padding: 16px; }
    .note { color: #606060; margin: 0 0 16px; }
    .player { width: 100%; max-width: 960px; aspect-ratio: 16 / 9; border: 0; background: #000; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 16px; }
    a.card { color: inherit; text-decoration: none; }
    img { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; background: #eee; border-radius: 10px; }
    h2 { font-size: 14px; margin: 8px 0 4px; }
    p { margin: 0; color: #606060; font-size: 12px; }
  </style>
</head>
<body>
  <header>
    <strong>YouTube</strong>
    <form method="get" action="${escapeAttr(browseBase)}">
      <input type="hidden" name="url" value="https://www.youtube.com/results">
      <input name="search_query" value="${escapeAttr(query)}" placeholder="Search" aria-label="Search YouTube">
      <button type="submit">Search</button>
    </form>
  </header>
  <main>
    ${videoId ? `<iframe class="player" src="https://www.youtube.com/embed/${escapeAttr(videoId)}" title="${escapeAttr(title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>` : ""}
    ${videos.length ? `<div class="grid">${videos.map((video) => cardHtml(video, browseBase)).join("")}</div>` : videoId ? "" : `<p class="note">Search for a video to start watching.</p>`}
  </main>
  <script>
    (function(){
      var PAGE=${JSON.stringify(pageUrl)};
      try { parent.postMessage({ type: "sd-ie-location", url: PAGE }, "*"); } catch (e) {}
      document.addEventListener("submit", function(event) {
        var form = event.target;
        if (!form || form.tagName !== "FORM") return;
        event.preventDefault();
        var q = (form.search_query && form.search_query.value || "").trim();
        var next = q ? "https://www.youtube.com/results?search_query=" + encodeURIComponent(q) : "https://www.youtube.com/";
        if (parent !== window) {
          try { parent.postMessage({ type: "sd-ie-navigate", url: next }, "*"); } catch (e) {}
        } else {
          location.href = ${JSON.stringify(browseBase)} + "?url=" + encodeURIComponent(next);
        }
      });
      document.addEventListener("click", function(event) {
        var link = event.target && event.target.closest ? event.target.closest("a[href]") : null;
        if (!link) return;
        event.preventDefault();
        var next = link.getAttribute("data-url") || link.href;
        if (parent !== window) {
          try { parent.postMessage({ type: "sd-ie-navigate", url: next }, "*"); } catch (e) {}
        } else {
          location.href = link.href;
        }
      });
    })();
  </script>
</body>
</html>`
}

function cardHtml(video: VideoCard, browseBase: string) {
  const watch = `https://www.youtube.com/watch?v=${video.id}`
  const href = `${browseBase}?url=${encodeURIComponent(watch)}`
  return `<a class="card" href="${escapeAttr(href)}" data-url="${escapeAttr(watch)}">
    <img src="https://i.ytimg.com/vi/${escapeAttr(video.id)}/hqdefault.jpg" alt="">
    <h2>${escapeHtml(video.title)}</h2>
    <p>${escapeHtml([video.channel, video.length].filter(Boolean).join(" · "))}</p>
  </a>`
}

function watchTitle(html: string) {
  const data = parseInitialData(html)
  let title = ""
  walk(data, (node) => {
    if (title || !node.videoPrimaryInfoRenderer || typeof node.videoPrimaryInfoRenderer !== "object") return
    title = textOf((node.videoPrimaryInfoRenderer as { title?: unknown }).title)
  })
  return title
}

function addVideo(videos: VideoCard[], seen: Set<string>, video: VideoCard) {
  if (!video.id || seen.has(video.id)) return
  seen.add(video.id)
  videos.push({ ...video, title: video.title || video.id })
}

function watchId(url: URL) {
  if (url.hostname.replace(/^www\./, "") === "youtu.be") return url.pathname.replace("/", "") || null
  return url.searchParams.get("v")
}

function extractVideos(html: string) {
  const data = parseInitialData(html)
  const videos: VideoCard[] = []
  const seen = new Set<string>()
  walk(data, (node) => {
    const renderer =
      node.videoRenderer ||
      node.compactVideoRenderer ||
      node.gridVideoRenderer ||
      node.playlistVideoRenderer ||
      node.endScreenVideoRenderer
    if (renderer && typeof renderer === "object") {
      const item = renderer as Record<string, unknown>
      addVideo(videos, seen, {
        id: typeof item.videoId === "string" ? item.videoId : "",
        title: textOf(item.title),
        channel: textOf(item.ownerText) || textOf(item.shortBylineText),
        length: textOf(item.lengthText),
      })
      return
    }
    if (node.lockupViewModel && typeof node.lockupViewModel === "object") {
      const lockup = node.lockupViewModel as {
        contentId?: string
        contentType?: string
        metadata?: { lockupMetadataViewModel?: { title?: { content?: string }; metadata?: { contentMetadataViewModel?: { metadataRows?: Array<{ metadataParts?: Array<{ text?: { content?: string } }> }> } } } }
      }
      if (lockup.contentType && lockup.contentType !== "LOCKUP_CONTENT_TYPE_VIDEO") return
      const rows = lockup.metadata?.lockupMetadataViewModel?.metadata?.contentMetadataViewModel?.metadataRows || []
      addVideo(videos, seen, {
        id: lockup.contentId || "",
        title: lockup.metadata?.lockupMetadataViewModel?.title?.content || "",
        channel: rows[0]?.metadataParts?.[0]?.text?.content || "",
        length: "",
      })
    }
  })
  return videos.slice(0, 24)
}

function parseInitialData(html: string) {
  const marker = "var ytInitialData = "
  const start = html.indexOf(marker)
  if (start < 0) return null
  const from = start + marker.length
  const end = html.indexOf(";</script>", from)
  if (end < 0) return null
  try {
    return JSON.parse(html.slice(from, end)) as unknown
  } catch {
    return null
  }
}

function walk(node: unknown, visit: (node: Record<string, unknown>) => void) {
  if (!node || typeof node !== "object") return
  if (Array.isArray(node)) {
    node.forEach((item) => walk(item, visit))
    return
  }
  const record = node as Record<string, unknown>
  visit(record)
  Object.values(record).forEach((value) => walk(value, visit))
}

function textOf(value: unknown) {
  if (!value || typeof value !== "object") return ""
  const record = value as { simpleText?: string; runs?: Array<{ text?: string }> }
  if (record.simpleText) return record.simpleText
  return (record.runs || []).map((run) => run.text || "").join("")
}

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
}

function escapeAttr(value: string) {
  return escapeHtml(value).replace(/"/g, "&quot;")
}

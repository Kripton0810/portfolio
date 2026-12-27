import { lookup } from "node:dns/promises"
import { isIP } from "node:net"
import { googleSearchBlocked, isGoogleSearchUrl, renderGoogleSearchPage } from "./google-browse.js"
import { isYouTubeUrl, renderYouTubePage } from "./youtube-browse.js"

const MAX_BYTES = 25 * 1024 * 1024
const MAX_REDIRECTS = 5
const FETCH_TIMEOUT_MS = 15_000
const USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"

export class BrowseError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message)
  }
}

export type BrowseResult = {
  body: Buffer
  contentType: string
  finalUrl: string
}

type BrowseRequest = {
  url: string
  method: string
  contentType?: string
  body?: string
  browseBase: string
  userAgent?: string
}

export async function browsePage(input: BrowseRequest): Promise<BrowseResult> {
  const method = input.method.toUpperCase() === "POST" ? "POST" : "GET"
  const { response, finalUrl } = await fetchPublic(input.url, {
    method,
    headers: requestHeaders(input.contentType, input.userAgent),
    body: method === "POST" ? input.body : undefined,
  })

  const buffer = Buffer.from(await response.arrayBuffer())
  if (buffer.byteLength > MAX_BYTES) {
    throw new BrowseError("That page is too large to open here.", 413)
  }

  const contentType = response.headers.get("content-type") || sniffType(buffer)
  if (method === "GET" && isHtml(contentType, buffer)) {
    const rawHtml = buffer.toString("utf8")
    if ((isGoogleSearchUrl(finalUrl) || isGoogleSearchUrl(input.url)) && googleSearchBlocked(rawHtml)) {
      return {
        body: Buffer.from(await renderGoogleSearchPage(finalUrl, input.browseBase), "utf8"),
        contentType: "text/html; charset=utf-8",
        finalUrl,
      }
    }
    if (isYouTubeUrl(finalUrl) || isYouTubeUrl(input.url)) {
      const pageHtml = await youtubeHtml(rawHtml)
      return {
        body: Buffer.from(renderYouTubePage(finalUrl, pageHtml, input.browseBase), "utf8"),
        contentType: "text/html; charset=utf-8",
        finalUrl,
      }
    }
    const html = rewriteHtml(rawHtml, finalUrl, input.browseBase)
    return {
      body: Buffer.from(html, "utf8"),
      contentType: "text/html; charset=utf-8",
      finalUrl,
    }
  }

  if (method === "GET" && isCss(contentType, finalUrl)) {
    const css = rewriteCss(buffer.toString("utf8"), finalUrl, input.browseBase)
    return {
      body: Buffer.from(css, "utf8"),
      contentType: contentType.includes("charset") ? contentType : "text/css; charset=utf-8",
      finalUrl,
    }
  }

  return {
    body: buffer,
    contentType,
    finalUrl,
  }
}

export function browseErrorPage(message: string) {
  const safe = escapeHtml(message)
  return `<!doctype html><html><head><meta charset="utf-8"><title>Internet Explorer</title></head><body style="font-family:Tahoma,sans-serif;padding:28px;color:#333;background:#f4f4f4"><p><strong>This page could not be opened.</strong></p><p>${safe}</p></body></html>`
}

async function youtubeHtml(html: string) {
  if (html.includes('"videoId"')) return html
  try {
    const fallback = await fetchPublic("https://www.youtube.com/results?search_query=popular+videos", {
      method: "GET",
      headers: requestHeaders(),
    })
    return Buffer.from(await fallback.response.arrayBuffer()).toString("utf8")
  } catch {
    return html
  }
}

async function fetchPublic(
  rawUrl: string,
  init: { method: string; headers: Record<string, string>; body?: string },
  hops = 0,
): Promise<{ response: Response; finalUrl: string }> {
  const url = await assertPublicUrl(rawUrl)
  let response: Response
  try {
    response = await fetch(url, {
      method: init.method,
      headers: init.headers,
      body: init.body,
      redirect: "manual",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    })
  } catch {
    throw new BrowseError("The site did not respond.", 502)
  }

  if ([301, 302, 303, 307, 308].includes(response.status)) {
    if (hops >= MAX_REDIRECTS) throw new BrowseError("The site redirected too many times.", 502)
    const location = response.headers.get("location")
    if (!location) throw new BrowseError("The site returned an incomplete redirect.", 502)
    const next = new URL(location, url).href
    const keepMethod = response.status === 307 || response.status === 308
    return fetchPublic(
      next,
      keepMethod ? init : { method: "GET", headers: init.headers },
      hops + 1,
    )
  }

  if (!response.ok && response.status >= 400) {
    const buffer = Buffer.from(await response.arrayBuffer())
    if (buffer.byteLength > MAX_BYTES) throw new BrowseError("That page is too large to open here.", 413)
    return {
      response: new Response(buffer, { status: response.status, headers: response.headers }),
      finalUrl: url,
    }
  }

  return { response, finalUrl: url }
}

async function assertPublicUrl(rawUrl: string) {
  let parsed: URL
  try {
    parsed = new URL(rawUrl)
  } catch {
    throw new BrowseError("Enter a valid http or https address.", 400)
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new BrowseError("Only http and https addresses can be opened.", 400)
  }

  const host = parsed.hostname.replace(/^\[|\]$/g, "").toLowerCase()
  if (!host || isBlockedHostname(host)) {
    throw new BrowseError("That address cannot be opened.", 400)
  }

  let addresses: string[]
  try {
    addresses = isIP(host) ? [host] : (await lookup(host, { all: true })).map((item) => item.address)
  } catch {
    throw new BrowseError("That address could not be resolved.", 400)
  }
  if (!addresses.length || addresses.some((address) => isPrivateIp(address))) {
    throw new BrowseError("That address cannot be opened.", 400)
  }

  return parsed.href
}

function isBlockedHostname(host: string) {
  return (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host === "metadata.google.internal"
  )
}

function isPrivateIp(ip: string) {
  const mapped = ip.toLowerCase().startsWith("::ffff:") ? ip.slice(7) : ip
  if (isIP(mapped) === 4) {
    const [a, b] = mapped.split(".").map(Number)
    if (a === 0 || a === 10 || a === 127 || a >= 224) return true
    if (a === 169 && b === 254) return true
    if (a === 172 && b >= 16 && b <= 31) return true
    if (a === 192 && b === 168) return true
    if (a === 100 && b >= 64 && b <= 127) return true
    return false
  }

  const lower = ip.toLowerCase()
  return (
    lower === "::1" ||
    lower === "::" ||
    lower.startsWith("fc") ||
    lower.startsWith("fd") ||
    lower.startsWith("fe8") ||
    lower.startsWith("fe9") ||
    lower.startsWith("fea") ||
    lower.startsWith("feb")
  )
}

function requestHeaders(contentType?: string, userAgent = USER_AGENT) {
  const headers: Record<string, string> = {
    "User-Agent": userAgent,
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
  }
  if (contentType) headers["Content-Type"] = contentType
  return headers
}

function sniffType(buffer: Buffer) {
  const start = buffer.subarray(0, 64).toString("utf8").trim().toLowerCase()
  if (start.startsWith("<!doctype html") || start.startsWith("<html")) return "text/html; charset=utf-8"
  return "application/octet-stream"
}

function isHtml(contentType: string, buffer: Buffer) {
  if (/text\/html|application\/xhtml\+xml/i.test(contentType)) return true
  return sniffType(buffer).startsWith("text/html")
}

function isCss(contentType: string, url: string) {
  return /text\/css/i.test(contentType) || /\.css(\?|$)/i.test(url)
}

function rewriteHtml(html: string, pageUrl: string, browseBase: string) {
  let out = html
    .replace(/<meta[^>]+http-equiv=["']?Content-Security-Policy["']?[^>]*>/gi, "")
    .replace(/<meta[^>]+http-equiv=["']?X-Frame-Options["']?[^>]*>/gi, "")
    .replace(/<base\b[^>]*>/gi, "")

  out = out.replace(/<a\b([^>]*?)\shref=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi, (full, attrs: string, dq?: string, sq?: string, uq?: string) => {
    const rewritten = rewriteResource(dq ?? sq ?? uq ?? "", pageUrl, browseBase)
    return rewritten ? `<a${attrs} href="${escapeAttr(rewritten)}"` : full
  })

  out = out.replace(/<form\b([^>]*?)\saction=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi, (full, attrs: string, dq?: string, sq?: string, uq?: string) => {
    const rewritten = rewriteResource(dq ?? sq ?? uq ?? "", pageUrl, browseBase)
    return rewritten ? `<form${attrs} action="${escapeAttr(rewritten)}"` : full
  })

  out = out.replace(/<iframe\b([^>]*?)\ssrc=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi, (full, attrs: string, dq?: string, sq?: string, uq?: string) => {
    const rewritten = rewriteResource(dq ?? sq ?? uq ?? "", pageUrl, browseBase)
    return rewritten ? `<iframe${attrs} src="${escapeAttr(rewritten)}"` : full
  })

  const inject = `<base href="${escapeAttr(pageUrl)}">${bridgeScript(pageUrl, browseBase)}`
  if (/<head[^>]*>/i.test(out)) return out.replace(/<head[^>]*>/i, (match) => `${match}${inject}`)
  return `${inject}${out}`
}

function rewriteCss(css: string, pageUrl: string, browseBase: string) {
  return css
    .replace(/url\((['"]?)([^'")]+)\1\)/gi, (full, quote: string, value: string) => {
      const rewritten = rewriteResource(value, pageUrl, browseBase)
      return rewritten ? `url(${quote}${rewritten}${quote})` : full
    })
    .replace(/@import\s+(['"])([^'"]+)\1/gi, (full, quote: string, value: string) => {
      const rewritten = rewriteResource(value, pageUrl, browseBase)
      return rewritten ? `@import ${quote}${rewritten}${quote}` : full
    })
}

function decodeHtml(value: string) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
}

function rewriteResource(value: string, pageUrl: string, browseBase: string) {
  const trimmed = decodeHtml(value.trim())
  if (!trimmed || trimmed.startsWith("#") || /^(javascript|mailto|data|blob|about):/i.test(trimmed)) return null
  try {
    const absolute = new URL(trimmed, pageUrl)
    if (absolute.protocol !== "http:" && absolute.protocol !== "https:") return null
    if (absolute.href.startsWith(browseBase)) return absolute.href
    return `${browseBase}?url=${encodeURIComponent(absolute.href)}`
  } catch {
    return null
  }
}

function bridgeScript(pageUrl: string, browseBase: string) {
  return `<script>(function(){
    var PAGE=${JSON.stringify(pageUrl)};
    var PROXY=${JSON.stringify(browseBase)};
    function abs(url){try{return new URL(url,PAGE).href}catch(e){return url}}
    function proxied(url){
      var absolute=abs(url);
      if(!/^https?:/i.test(absolute)) return url;
      if(absolute.indexOf(PROXY)===0) return absolute;
      return PROXY+"?url="+encodeURIComponent(absolute);
    }
    function tell(type,url){try{parent.postMessage({type:type,url:url},"*")}catch(e){}}
    function framed(){return parent!==window}
    function browseTo(url){
      var absolute=abs(url);
      if(!/^https?:/i.test(absolute)) return false;
      if(absolute.indexOf(PROXY)===0) return false;
      if(absolute.split("#")[0]===PAGE.split("#")[0]) return false;
      tell("sd-ie-navigate", absolute);
      return true;
    }
    tell("sd-ie-location", PAGE);
    if(framed()){
      var push=history.pushState.bind(history);
      var replace=history.replaceState.bind(history);
      history.pushState=function(state, title, url){
        if(url && browseTo(String(url))) return;
        return push(state, title, url);
      };
      history.replaceState=function(state, title, url){
        if(url && browseTo(String(url))) return;
        return replace(state, title, url);
      };
      if(window.navigation && window.navigation.addEventListener){
        window.navigation.addEventListener("navigate", function(e){
          var dest=e.destination && e.destination.url;
          if(!dest || dest.indexOf(location.origin)===0) return;
          if(!/^https?:/i.test(dest)) return;
          if(e.canIntercept){
            e.intercept({handler:function(){ browseTo(dest); }});
          }
        });
      }
    }
    document.addEventListener("click", function(e){
      var node=e.target;
      var a=node && node.closest ? node.closest("a[href]") : null;
      if(!a || a.target==="_blank" || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var href=a.getAttribute("href");
      if(!href || href.charAt(0)==="#" || href.indexOf("javascript:")===0 || href.indexOf("mailto:")===0) return;
      e.preventDefault();
      tell("sd-ie-navigate", abs(a.href || href));
    }, true);
    document.addEventListener("submit", function(e){
      var form=e.target;
      if(!form || form.tagName!=="FORM") return;
      var method=(form.getAttribute("method") || "get").toLowerCase();
      if(method!=="get") return;
      e.preventDefault();
      var action=abs(form.getAttribute("action") || PAGE);
      var url=new URL(action);
      var data=new FormData(form);
      data.forEach(function(value,key){url.searchParams.set(key, String(value))});
      tell("sd-ie-navigate", url.href);
    }, true);
    var origFetch=window.fetch;
    if(origFetch){
      window.fetch=function(input, init){
        try{
          var url=typeof input==="string"?input:(input && input.url);
          if(url){
            var next=proxied(url);
            input=typeof input==="string"?next:new Request(next, input);
          }
        }catch(e){}
        return origFetch.call(this, input, init);
      };
    }
    var open=XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open=function(method, url){
      arguments[1]=proxied(String(url));
      return open.apply(this, arguments);
    };
  })();</script>`
}

function escapeAttr(value: string) {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;")
}

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
}

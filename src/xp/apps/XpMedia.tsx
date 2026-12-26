import type { MediaAsset, PlaceholderValue } from "../../content/types"
import { assetUrl } from "../../lib/api"

export function XpPlaceholder({ field }: { field: PlaceholderValue }) {
  if (!field.placeholder) return <span>{field.value}</span>
  return <span className="xp-muted">Not published</span>
}

export function XpMedia({ asset, className = "" }: { asset: MediaAsset; className?: string }) {
  if (asset.placeholder) return null
  return (
    <figure className={className} style={{ margin: 0, border: "1px solid #7f9db9", background: "#fff" }}>
      <img
        src={assetUrl(asset.src)}
        alt={asset.alt}
        loading="lazy"
        style={{ display: "block", width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }}
      />
    </figure>
  )
}

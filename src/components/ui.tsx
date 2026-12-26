import type { MediaAsset, PlaceholderValue } from "../content/types"
import { assetUrl } from "../lib/api"

export function SectionLabel({ index, children }: { index: string; children: string }) {
  return (
    <p className="text-sm font-medium text-accent">
      {index} · {children}
    </p>
  )
}

export function PlaceholderNote({ field, className = "" }: { field: PlaceholderValue; className?: string }) {
  if (!field.placeholder) return <span className={className}>{field.value}</span>
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span className="label border border-rule px-2 py-1 text-[10px] text-copy">Placeholder</span>
      <span>{field.value}</span>
    </span>
  )
}

export function MediaFrame({
  asset,
  className = "",
  imgClassName = "h-full w-full object-cover",
}: {
  asset: MediaAsset
  className?: string
  imgClassName?: string
}) {
  return (
    <figure className={`relative overflow-hidden bg-panel ${className}`}>
      <img
        src={assetUrl(asset.src)}
        alt={asset.alt}
        width={1600}
        height={1000}
        loading="lazy"
        className={imgClassName}
      />
      {asset.placeholder ? (
        <figcaption className="label absolute bottom-3 left-3 bg-night/85 px-2 py-1 text-[10px] text-ink">
          {asset.caption ?? "Placeholder asset"}
        </figcaption>
      ) : null}
    </figure>
  )
}

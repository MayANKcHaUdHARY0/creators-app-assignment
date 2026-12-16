import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Image as ImageIcon, Warning } from '@phosphor-icons/react'

const BOX = 376
const RING = 280
const OUT = 320

type Props = {
  /** null = upload failed state */
  src: string | null
  onCancel: () => void
  onRetry: () => void
  onSave: (dataUrl: string) => void
}

/** "Crop your photo" + "Upload failed" cards from 3f. */
export default function CropModal({ src, onCancel, onRetry, onSave }: Props) {
  const [img, setImg] = useState<HTMLImageElement | null>(null)
  const [zoom, setZoom] = useState(1.48)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null)

  useEffect(() => {
    if (!src) return
    const i = new Image()
    i.onload = () => setImg(i)
    i.src = src
  }, [src])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCancel()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCancel])

  // base scale so the image covers the box
  const base = img ? Math.max(BOX / img.naturalWidth, BOX / img.naturalHeight) : 1
  const scale = base * zoom
  const w = img ? img.naturalWidth * scale : BOX
  const h = img ? img.naturalHeight * scale : BOX

  // keep the ring fully covered by the image
  const clamp = (o: { x: number; y: number }) => {
    const mx = Math.max(0, (w - RING) / 2)
    const my = Math.max(0, (h - RING) / 2)
    return { x: Math.min(mx, Math.max(-mx, o.x)), y: Math.min(my, Math.max(-my, o.y)) }
  }
  const pos = clamp(offset)

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, y: e.clientY, ox: pos.x, oy: pos.y }
  }
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    setOffset(clamp({ x: drag.current.ox + e.clientX - drag.current.x, y: drag.current.oy + e.clientY - drag.current.y }))
  }
  const onUp = () => (drag.current = null)

  const save = () => {
    if (!img) return
    const canvas = document.createElement('canvas')
    canvas.width = OUT
    canvas.height = OUT
    const ctx = canvas.getContext('2d')!
    // ring top-left in image coordinates
    const imgLeft = BOX / 2 - w / 2 + pos.x
    const imgTop = BOX / 2 - h / 2 + pos.y
    const ringLeft = (BOX - RING) / 2
    const sx = (ringLeft - imgLeft) / scale
    const sy = (ringLeft - imgTop) / scale
    const sSize = RING / scale
    ctx.drawImage(img, sx, sy, sSize, sSize, 0, 0, OUT, OUT)
    onSave(canvas.toDataURL('image/jpeg', 0.9))
  }

  const failed = !src

  return (
    <div className="crop-layer" role="dialog" aria-modal="true" aria-labelledby="crop-title">
      <div className="crop-card">
        <h2 id="crop-title" className="crop-title">
          {failed ? 'Upload failed' : 'Crop your photo'}
        </h2>
        <p className="crop-sub">
          {failed
            ? 'Check your connection and try again.'
            : 'For best results, use a PNG or JPG image at least 300 × 300px.'}
        </p>

        {failed ? (
          <div className="crop-box crop-box--failed">
            <span className="crop-failed-icon">
              <Warning size={28} color="#353241" />
            </span>
            <span className="crop-failed-text">Upload failed</span>
          </div>
        ) : (
          <>
            <div
              className="crop-box"
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              onWheel={(e) => setZoom((z) => Math.min(3, Math.max(1, z - e.deltaY * 0.0015)))}
            >
              {img && (
                <img
                  src={img.src}
                  alt=""
                  draggable={false}
                  style={{
                    width: w,
                    height: h,
                    transform: `translate(${BOX / 2 - w / 2 + pos.x}px, ${BOX / 2 - h / 2 + pos.y}px)`,
                  }}
                />
              )}
              <span className="crop-ring" />
            </div>
            <div className="crop-zoom">
              <ImageIcon size={16} color="#353241" />
              <input
                type="range"
                min={1}
                max={3}
                step={0.01}
                value={zoom}
                aria-label="Zoom"
                onChange={(e) => setZoom(+e.target.value)}
                style={{ ['--p' as string]: `${((zoom - 1) / 2) * 100}%` }}
              />
              <ImageIcon size={20} color="#353241" />
            </div>
          </>
        )}

        <div className="crop-actions">
          <button type="button" className="crop-cancel" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="crop-save" onClick={failed ? onRetry : save} disabled={!failed && !img}>
            {failed ? 'Try Again' : 'Save Photo'}
          </button>
        </div>
      </div>
    </div>
  )
}

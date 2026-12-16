import './MediaSlot.css'

/* Görsel / video alanı.
   - kind="video" ve `src` varsa  → <video> (poster ile)
   - `src` ya da `poster` varsa    → <img>
   - hiçbiri yoksa                 → oran + prompt numarası etiketli yer tutucu

   ratio:        "21/9"  (tablet / masaüstü)
   mobileRatio:  "4/5"   (mobilde farklı kadraj — opsiyonel)
   fill:         true → ebeveyni tamamen kaplar (oran yok sayılır)
   videoRef:     videoyu dışarıdan oynatıp durdurmak için */
export default function MediaSlot({
  ratio = '16/9',
  mobileRatio,
  kind = 'image',
  index,
  title,
  note,
  src,
  poster,
  alt = '',
  fill = false,
  autoPlay = true,
  muted = true,
  loop = true,
  controls = false,
  videoRef,
  className = '',
}) {
  const label = (r) => r.replace('/', ':')
  const ratioText = mobileRatio && mobileRatio !== ratio ? `${label(ratio)} · mobil ${label(mobileRatio)}` : label(ratio)
  const isVideo = kind === 'video' && Boolean(src)
  const image = isVideo ? null : src || poster

  return (
    <figure
      className={`media ${fill ? 'media--fill' : ''} ${className}`}
      style={{ '--ratio': ratio, '--ratio-m': mobileRatio || ratio }}
    >
      <div className="media__inner">
        {isVideo ? (
          <video
            ref={videoRef}
            className="media__asset"
            src={src}
            poster={poster || undefined}
            autoPlay={autoPlay}
            muted={muted}
            loop={loop}
            controls={controls}
            playsInline
            preload={autoPlay ? 'auto' : 'metadata'}
          />
        ) : image ? (
          <img className="media__asset" src={image} alt={alt} loading="lazy" decoding="async" />
        ) : (
          <div className="media__ph" aria-hidden="true">
            <span className="media__corner media__corner--tl" />
            <span className="media__corner media__corner--tr" />
            <span className="media__corner media__corner--bl" />
            <span className="media__corner media__corner--br" />
            <span className="media__cross" />
            <span className="media__label t-mono">
              <span className="media__kind">
                {kind === 'video' ? 'Video' : 'Görsel'} {index}
              </span>
              {title && <span>{title}</span>}
              <span className="t-muted">
                {ratioText}
                {note ? ` · ${note}` : ''}
              </span>
            </span>
          </div>
        )}
      </div>
    </figure>
  )
}

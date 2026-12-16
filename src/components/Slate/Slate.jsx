import './Slate.css'

/* Klaket — çizgili çubuk (menteşeden açılıp kapanır) + yazı yüzeyi.
   fields: üst satırdaki küçük kutular  [{ k: 'Scene', v: '01' }, …]
   children: asıl yazı alanı (kâğıda yazar gibi)
   Çubuğu hareket ettirmek için: .slate__stick öğesini döndür. */
export default function Slate({ fields = [], children, className = '' }) {
  return (
    <div className={`slate ${className}`}>
      <div className="slate__clap" aria-hidden="true">
        <span className="slate__stick" />
        <span className="slate__bar" />
      </div>
      <div className="slate__body">
        {fields.length > 0 && (
          <dl className="slate__fields t-mono">
            {fields.map((f) => (
              <div key={f.k} className="slate__field">
                <dt>{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="slate__main">{children}</div>
      </div>
    </div>
  )
}

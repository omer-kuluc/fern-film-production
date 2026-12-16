/* Bölüm başlığı
   [ad ················ alt başlık]
   ───────────────────────────────
   BÜYÜK BAŞLIK
   title dizi verilirse her parça ayrı satırdır ve variant'a göre kaydırılır
   (head--process, head--herbarium → sections.css).
   Animasyonu: reveals.js → revealHead(q) */
export default function SectionHead({ name, kicker, title, intro, variant = '' }) {
  const parts = Array.isArray(title) ? title : null
  return (
    <header className={`head ${variant ? `head--${variant}` : ''}`}>
      <p className="head__label" data-reveal>
        <span className="head__name">{name}</span>
        <span className="head__kicker">{kicker}</span>
      </p>
      <span className="rule head__rule" aria-hidden="true" />
      {parts ? (
        <h2 className="head__parts t-display">
          {parts.map((part, i) => (
            <span key={part} className={`head__part head__part--${i + 1}`} data-reveal>
              {part}{' '}
            </span>
          ))}
        </h2>
      ) : (
        <h2 className="head__title t-h1" data-reveal>
          {title}
        </h2>
      )}
      {intro && (
        <p className="head__intro" data-reveal>
          {intro}
        </p>
      )}
    </header>
  )
}

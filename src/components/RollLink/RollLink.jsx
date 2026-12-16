/* Navbar'daki hover'ın aynısı, tek bağlantı olarak: düz Outfit yukarı kayar,
   altından italik serif gelir. Stiller: Navbar.css → .roll
   Satır yüksekliği --roll-h ile verilir. */
export default function RollLink({ href, children, className = '', mono = false }) {
  return (
    <a className={`roll-link ${className}`} href={href}>
      <span className="roll">
        <span className={`roll__a ${mono ? 't-mono' : ''}`}>{children}</span>
        <span className="roll__b" aria-hidden="true">
          {children}
        </span>
      </span>
    </a>
  )
}

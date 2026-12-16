/** Section header — Cairn-style kicker + serif title. */
export default function PageIntro({ kicker, title, subtitle, children, className = '' }) {
  return (
    <header className={`page-intro ${className}`.trim()}>
      {kicker ? <p className="vc-kicker">{kicker}</p> : null}
      <h1 className="page-title vc-serif">{title}</h1>
      {subtitle ? <p className="page-subtitle">{subtitle}</p> : null}
      {children}
    </header>
  );
}
export default function Hero({ onShare }) {
  return (
    <section className="hero bg-primary text-white overflow-hidden" aria-labelledby="hero-title">
      <div className="row gx-4 align-items-center">
        <div className="col-12 col-md-8">
          <div className="hero-kicker text-accent fw-bold text-uppercase mb-3">Lire. Partager. Découvrir.</div>
          <h1 id="hero-title">Les belles histoires se partagent.</h1>
          <p className="mb-4">Donnez une seconde vie à vos livres et découvrez votre prochaine lecture.</p>
          <button type="button" className="btn btn-accent d-inline-flex align-items-center gap-2" onClick={onShare}>
            <span aria-hidden="true">＋</span> Partager un livre
          </button>
        </div>
        <div className="col-md-4 d-none d-md-flex justify-content-end">
          <svg className="hero-decoration mw-100 text-accent" viewBox="0 0 250 220" fill="none" aria-hidden="true">
            <circle cx="125" cy="110" r="100" stroke="var(--bs-white)" strokeOpacity=".12" />
            <circle cx="125" cy="110" r="77" stroke="var(--bs-white)" strokeOpacity=".12" />
            <g className="text-primary" transform="rotate(-12 125 110)">
              <rect x="63" y="39" width="118" height="148" rx="12" fill="var(--bs-secondary)" />
              <rect x="77" y="31" width="118" height="148" rx="12" fill="var(--bs-accent)" stroke="currentColor" strokeWidth="2" />
              <path d="M94 44v120M111 66h62M111 79h42" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M131 111c10-12 23-12 33 0-10 12-23 12-33 0Z" stroke="currentColor" strokeWidth="2" />
              <circle cx="147" cy="111" r="4" fill="currentColor" />
            </g>
            <path d="M37 46v22m-11-11h22M210 149v24m-12-12h24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      </div>
    </section>
  );
}

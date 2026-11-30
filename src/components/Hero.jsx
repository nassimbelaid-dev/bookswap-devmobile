export default function Hero({ onShare }) {
  return (
<section className="hero" aria-labelledby="hero-title">
            <div>
                <div className="hero-kicker mb-3">Lire. Partager. Découvrir.</div>
                <h1 id="hero-title">Les belles histoires se partagent.</h1>
                <p className="mb-4">Donnez une seconde vie à vos livres et découvrez votre prochaine lecture.</p>
                <button type="button" className="btn btn-accent" onClick={onShare}><span aria-hidden="true">＋</span> Partager un livre</button>
            </div>
            <svg className="hero-decoration" viewBox="0 0 250 220" fill="none" aria-hidden="true">
                <circle cx="125" cy="110" r="100" stroke="#ffffff" strokeOpacity=".12"/>
                <circle cx="125" cy="110" r="77" stroke="#ffffff" strokeOpacity=".12"/>
                <g transform="rotate(-12 125 110)"><rect x="63" y="39" width="118" height="148" rx="12" fill="#efecfa"/><rect x="77" y="31" width="118" height="148" rx="12" fill="#ddf47a" stroke="#30265c" strokeWidth="2"/><path d="M94 44v120M111 66h62M111 79h42" stroke="#30265c" strokeWidth="2.5" strokeLinecap="round"/><path d="M131 111c10-12 23-12 33 0-10 12-23 12-33 0Z" stroke="#30265c" strokeWidth="2"/><circle cx="147" cy="111" r="4" fill="#30265c"/></g>
                <path d="M37 46v22m-11-11h22M210 149v24m-12-12h24" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
        </section>
  );
}

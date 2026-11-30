import { useState } from "react";

export default function Header({ location = "", locationAttribution, onProfile }) {
  const [expanded, setExpanded] = useState(false);
  return (
<header className="site-header">
        <nav className="navbar navbar-expand-lg page-shell" aria-label="Navigation principale">
            <a className="navbar-brand" href="#" aria-label="BookSwap, accueil">
                <span className="brand-mark" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 7v14M3 4h4c3 0 5 2 5 3 0-1 2-3 5-3h4v15h-4c-3 0-5 2-5 2s-2-2-5-2H3z"/></svg></span>
                <span>bookswap.</span>
            </a>
            <button className="navbar-toggler ms-auto" type="button" onClick={() => setExpanded(v => !v)} aria-controls="menuLinks" aria-expanded={expanded} aria-label="Afficher le menu"><span className="navbar-toggler-icon"></span></button>
            <div className={`collapse navbar-collapse${expanded ? " show" : ""}`} id="menuLinks">
                <ul className="navbar-nav ms-auto gap-lg-1 align-items-lg-center">
                    <li className="nav-item"><a className="nav-link active" aria-current="page" href="#">Accueil</a></li>
                    <li className="nav-item"><a className="nav-link" href="#">Mes livres</a></li>
                    <li className="nav-item"><a className="nav-link" href="#">Messages</a></li>
                    <li className="nav-item"><button className="nav-link" type="button" onClick={onProfile}>Profil</button></li>
                    <li className="nav-item"><span id="user-location" className="location-info" aria-live="polite" title={locationAttribution}>{location}</span></li>
                </ul>
            </div>
        </nav>
    </header>
  );
}

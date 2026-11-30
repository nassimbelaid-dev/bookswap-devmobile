import { useRef } from "react";

export default function Catalogue({ children, query, onQueryChange }) {
  const searchRef = useRef(null);
  return (
<section aria-labelledby="catalogue-title">
            <div className="catalogue-heading d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
                <div><h2 id="catalogue-title" className="mb-1">À découvrir</h2><p className="text-body-secondary mb-0">Livres disponibles à l’échange</p></div>
                <div className="search-bar d-flex gap-2" role="search">
                    <input type="search" id="search" ref={searchRef} value={query} onChange={event => onQueryChange(event.target.value)} className="form-control" placeholder="Un titre, un auteur…" aria-label="Rechercher par titre ou auteur" />
                    <button className="btn btn-primary btn-icon" type="button" aria-label="Rechercher" onClick={() => searchRef.current?.focus()}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg></button>
                </div>
            </div>
            <div className="row books-grid">{children}</div>
        </section>
  );
}

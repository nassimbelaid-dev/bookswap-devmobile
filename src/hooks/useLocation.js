import { useEffect, useState } from 'react';
import { loadLocationMenuItem, ATTRIBUTION } from '../services/location.js';
export function useLocation() {
  const [state, setState] = useState({label: ''});
  useEffect(() => {
    let active = true;
    setState({label: 'Localisation en cours...'});
    loadLocationMenuItem().then(label => {
      if (active) setState({label, attribution: ATTRIBUTION});
    }).catch(error => {
      if (active) setState({label: error.code === 1 ? 'Localisation refusée' : 'Localisation indisponible'});
    });
    return () => { active = false; };
  }, []);
  return state;
}

import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { useCamera } from '../hooks/useCamera.js';
import { useBootstrapModal } from '../hooks/useBootstrapModal.js';
import { shareBook } from '../services/books.js';
import CameraPanel from './CameraPanel.jsx';

const ShareModal = forwardRef(function ShareModal({onShared}, ref) {
  const formRef = useRef(null), sendingRef = useRef(false);
  const [saveCover, setSaveCover] = useState(true);
  const [sending, setSending] = useState(false), [status, setStatus] = useState('');
  const camera = useCamera({storageKey: 'bookswap-cover', facingMode: 'environment', shouldSave: saveCover});
  const modal = useBootstrapModal({
    onHide: event => { if (sendingRef.current) event.preventDefault(); else camera.stop(); },
    onHidden: () => { formRef.current.reset(); setSaveCover(true); camera.reset(); setStatus(''); }
  });
  useImperativeHandle(ref, () => ({show: modal.show}), [modal.show]);
  async function submit(event) {
    event.preventDefault();
    if (sendingRef.current) return;
    if (!camera.hasPhoto) { setStatus('Prenez une photo de couverture avant de partager.'); return; }
    const data = new FormData(event.currentTarget);
    sendingRef.current = true; setSending(true); setStatus('Envoi en cours...'); camera.stop();
    try {
      const blob = await camera.getBlob();
      if (!blob) throw new Error('Photo indisponible');
      data.append('cover', blob, 'couverture.jpg');
      const book = await shareBook(data);
      onShared(book);
      sendingRef.current = false;
      modal.hide();
    } catch (error) { setStatus(`Échec : ${error.message}. Vous pouvez réessayer.`); }
    finally { sendingRef.current = false; setSending(false); }
  }
  return <div ref={modal.elementRef} className="modal fade" id="shareModal" tabIndex={-1} aria-labelledby="shareTitle" aria-hidden="true">
    <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-fullscreen-sm-down">
      <form ref={formRef} onSubmit={submit} id="shareForm" className="modal-content">
        <div className="modal-header gap-2"><h2 className="modal-title fs-5" id="shareTitle">Partager un livre</h2><button type="button" className="btn-close" onClick={modal.hide} disabled={sending} aria-label="Fermer" /></div>
        <div className="modal-body">
          <fieldset disabled={sending}>
            <div className="row g-3">
              <div className="col-12 col-sm-6"><label htmlFor="bookTitle" className="form-label fw-semibold">Titre</label><input id="bookTitle" name="title" className="form-control" maxLength={150} required /></div>
              <div className="col-12 col-sm-6"><label htmlFor="bookAuthor" className="form-label fw-semibold">Auteur</label><input id="bookAuthor" name="author" className="form-control" maxLength={150} required /></div>
              <div className="col-12"><label htmlFor="bookDescription" className="form-label fw-semibold">Description</label><textarea id="bookDescription" name="description" className="form-control" rows={3} maxLength={1500} required /></div>
            </div>
            <CameraPanel camera={camera} label="Photo de couverture capturée" disabled={sending}>
              <h3 className="fs-6">Photo de couverture</h3>
              <div className="form-check mb-2"><input id="saveCover" className="form-check-input" type="checkbox" checked={saveCover} onChange={event => setSaveCover(event.target.checked)} /><label htmlFor="saveCover" className="form-check-label">Conserver aussi la photo localement</label></div>
            </CameraPanel>
            <div className="form-check mt-3"><input className="form-check-input" type="checkbox" id="simulateFailure" name="simulateFailure" value="yes" /><label className="form-check-label small" htmlFor="simulateFailure">Simuler une réponse Failure (test TP)</label></div>
          </fieldset>
          <p id="shareStatus" className="feedback text-primary fw-semibold small mt-2 mb-0" role="status">{status}</p>
        </div>
        <div className="modal-footer gap-2"><button type="button" className="btn btn-outline-primary flex-grow-1 flex-sm-grow-0" onClick={modal.hide} disabled={sending}>Annuler</button><button type="submit" className="btn btn-primary flex-grow-1 flex-sm-grow-0" id="submitBook" disabled={sending}>{sending ? 'Envoi...' : 'Partager'}</button></div>
      </form>
    </div>
  </div>;
});
export default ShareModal;

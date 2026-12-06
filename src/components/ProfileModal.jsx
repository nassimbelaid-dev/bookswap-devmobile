import { forwardRef, useImperativeHandle } from 'react';
import { useCamera } from '../hooks/useCamera.js';
import { useBootstrapModal } from '../hooks/useBootstrapModal.js';
import CameraPanel from './CameraPanel.jsx';
const ProfileModal = forwardRef(function ProfileModal(_, ref) {
  const camera = useCamera({storageKey: 'bookswap-profile', facingMode: 'user'});
  const modal = useBootstrapModal({onHide: camera.stop, onHidden: camera.reset, onShown: camera.restore});
  useImperativeHandle(ref, () => ({show: modal.show}), [modal.show]);
  return <div ref={modal.elementRef} className="modal fade" id="profileModal" tabIndex={-1} aria-labelledby="profileTitle" aria-hidden="true">
    <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable"><div className="modal-content">
      <div className="modal-header gap-2"><h2 className="modal-title fs-5" id="profileTitle">Photo de profil</h2><button type="button" className="btn-close" onClick={modal.hide} aria-label="Fermer" /></div>
      <div className="modal-body"><CameraPanel camera={camera} label="Photo de profil capturée" /></div>
      <div className="modal-footer gap-2"><button type="button" className="btn btn-primary flex-grow-1 flex-sm-grow-0" onClick={modal.hide}>Fermer</button></div>
    </div></div>
  </div>;
});
export default ProfileModal;

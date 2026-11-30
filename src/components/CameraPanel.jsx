export default function CameraPanel({camera, label, disabled = false, children}) {
  const {mode, status, hasPhoto, hasSaved, videoRef, canvasRef} = camera;
  return <section className="camera-panel mt-3">
    {children}
    <div className="d-flex flex-wrap gap-2">
      <button className="btn btn-outline-secondary open-camera" type="button" onClick={camera.open} disabled={disabled || mode !== 'idle'}>Prendre une photo</button>
      {mode === 'live' && <button className="btn btn-outline-secondary take-photo" type="button" onClick={camera.capture} disabled={disabled}>Capturer</button>}
      {hasSaved && <button className="btn btn-outline-secondary restore-photo" type="button" onClick={camera.restore} disabled={disabled}>Réutiliser la photo locale</button>}
    </div>
    <video ref={videoRef} className={`camera-preview${mode === 'idle' ? ' d-none' : ''}`} autoPlay muted playsInline />
    <canvas ref={canvasRef} className={`camera-preview${hasPhoto && mode === 'idle' ? '' : ' d-none'}`} aria-label={label} />
    <p className="camera-status small mt-2 mb-0" role="status">{status}</p>
  </section>;
}

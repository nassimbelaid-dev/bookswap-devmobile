export default function CameraPanel({camera, label, disabled = false, children}) {
  const {mode, status, hasPhoto, hasSaved, videoRef, canvasRef} = camera;
  return <section className="bg-secondary border rounded-fluid p-3 mt-3">
    {children}
    <div className="d-flex flex-wrap gap-2">
      <button className="btn btn-outline-primary mw-100" type="button" onClick={camera.open} disabled={disabled || mode !== 'idle'}>Prendre une photo</button>
      {mode === 'live' && <button className="btn btn-outline-primary mw-100" type="button" onClick={camera.capture} disabled={disabled}>Capturer</button>}
      {hasSaved && <button className="btn btn-outline-primary mw-100" type="button" onClick={camera.restore} disabled={disabled}>Réutiliser la photo locale</button>}
    </div>
    <video ref={videoRef} className={`camera-preview w-100 object-fit-contain bg-dark rounded-1${mode === 'idle' ? ' d-none' : ' d-block'}`} autoPlay muted playsInline />
    <canvas ref={canvasRef} className={`camera-preview w-100 object-fit-contain bg-dark rounded-1${hasPhoto && mode === 'idle' ? ' d-block' : ' d-none'}`} aria-label={label} />
    <p className="feedback text-primary fw-semibold small mt-2 mb-0" role="status">{status}</p>
  </section>;
}

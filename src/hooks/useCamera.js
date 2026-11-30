import { useCallback, useEffect, useRef, useState } from 'react';
import { readLocal, saveLocal } from '../services/storage.js';

export function useCamera({storageKey, facingMode, shouldSave = true}) {
  const videoRef = useRef(null), canvasRef = useRef(null);
  const streamRef = useRef(null), generation = useRef(0), photo = useRef(null);
  const [mode, setMode] = useState('idle');
  const [status, setStatus] = useState('');
  const [hasPhoto, setHasPhoto] = useState(false);
  const [hasSaved, setHasSaved] = useState(() => Boolean(readLocal(storageKey)));
  const release = useCallback(() => {
    generation.current++;
    streamRef.current?.getTracks().forEach(track => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);
  const stop = useCallback(() => { release(); setMode('idle'); }, [release]);
  const reset = useCallback(() => {
    stop(); photo.current = null; setHasPhoto(false); setStatus('');
    setHasSaved(Boolean(readLocal(storageKey)));
  }, [stop, storageKey]);
  useEffect(() => release, [release]);
  async function open() {
    release(); const requestId = generation.current;
    setMode('opening'); setStatus('Ouverture de la caméra...');
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('Caméra indisponible');
      const stream = await navigator.mediaDevices.getUserMedia({video: {facingMode: {ideal: facingMode}}, audio: false});
      if (requestId !== generation.current) { stream.getTracks().forEach(track => track.stop()); return; }
      streamRef.current = stream;
      const video = videoRef.current;
      if (!video) { release(); return; }
      video.srcObject = stream;
      await video.play();
      if (requestId !== generation.current) return;
      setMode('live'); setStatus('Cadrez la photo, puis cliquez sur Capturer.');
    } catch {
      if (requestId !== generation.current) return;
      stop(); setStatus('Caméra inaccessible : vérifiez les permissions et HTTPS/localhost.');
    }
  }
  function capture() {
    const video = videoRef.current, canvas = canvasRef.current;
    if (!video?.videoWidth || !video.videoHeight || !canvas) return;
    const scale = Math.min(1, 640 / Math.max(video.videoWidth, video.videoHeight));
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) { setStatus('Canvas indisponible.'); return; }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    photo.current = canvas.toDataURL('image/jpeg', 0.8);
    setHasPhoto(true); stop();
    const saved = shouldSave && saveLocal(storageKey, photo.current);
    setStatus(!shouldSave ? 'Photo capturée.' : saved ? 'Photo capturée et enregistrée localement.' : 'Photo capturée, stockage local indisponible.');
    setHasSaved(Boolean(readLocal(storageKey)));
  }
  const restore = useCallback(() => {
    const saved = readLocal(storageKey);
    if (!saved) return;
    stop(); const requestId = generation.current;
    const image = new Image();
    image.onload = () => {
      if (requestId !== generation.current || !canvasRef.current) return;
      const canvas = canvasRef.current;
      canvas.width = image.width; canvas.height = image.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(image, 0, 0); photo.current = saved; setHasPhoto(true); setStatus('Photo locale restaurée.');
    };
    image.onerror = () => { if (requestId === generation.current) setStatus('Photo locale illisible.'); };
    image.src = saved;
  }, [stop, storageKey]);
  function getBlob() {
    if (!photo.current || !canvasRef.current) return Promise.resolve(null);
    return new Promise(resolve => canvasRef.current.toBlob(resolve, 'image/jpeg', 0.8));
  }
  return {videoRef, canvasRef, mode, status, hasPhoto, hasSaved, open, capture, restore, stop, reset, getBlob};
}

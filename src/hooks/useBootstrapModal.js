import { useCallback, useEffect, useRef } from 'react';
import Modal from 'bootstrap/js/dist/modal';

// Bootstrap owns focus, backdrop and transitions; React owns form state.
export function useBootstrapModal({onHide, onHidden, onShown} = {}) {
  const elementRef = useRef(null), instanceRef = useRef(null), callbacks = useRef({}), triggerRef = useRef(null);
  callbacks.current = {onHide, onHidden, onShown};
  useEffect(() => {
    const element = elementRef.current;
    const instance = new Modal(element);
    instanceRef.current = instance;
    const hide = event => callbacks.current.onHide?.(event);
    const hidden = event => { callbacks.current.onHidden?.(event); triggerRef.current?.focus(); };
    const shown = event => callbacks.current.onShown?.(event);
    element.addEventListener('hide.bs.modal', hide);
    element.addEventListener('hidden.bs.modal', hidden);
    element.addEventListener('shown.bs.modal', shown);
    return () => {
      element.removeEventListener('hide.bs.modal', hide);
      element.removeEventListener('hidden.bs.modal', hidden);
      element.removeEventListener('shown.bs.modal', shown);
      // Modals remain mounted throughout the application lifetime.
      instance.dispose(); instanceRef.current = null;
    };
  }, []);
  const show = useCallback(() => { triggerRef.current = document.activeElement; instanceRef.current?.show(); }, []);
  const hide = useCallback(() => instanceRef.current?.hide(), []);
  return {elementRef, show, hide};
}

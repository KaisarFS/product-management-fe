import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import clsx from 'clsx';

function Dialog({ open, onClose, title, description, children }) {
  const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';
  const [render, setRender] = useState(() => open && isBrowser);
  const panelRef = useRef(null);

  useEffect(() => {
    if (!isBrowser) return undefined;
    if (open) {
      setRender(true);
    }
    return undefined;
  }, [open, isBrowser]);

  useEffect(() => {
    if (!render || !isBrowser) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [render, onClose, isBrowser]);

  const handleTransitionEnd = (event) => {
    if (event.target !== panelRef.current) return;
    if (!open) {
      setRender(false);
    }
  };

  if (!render || !isBrowser) {
    return null;
  }

  return createPortal(
    <div className="fixed inset-0 z-50">
      <div
        className={clsx(
          'fixed inset-0 bg-slate-950/40 backdrop-blur-sm transition-opacity duration-300 ease-out',
          open ? 'opacity-100' : 'opacity-0'
        )}
        onClick={() => onClose?.()}
      />
      <div className="pointer-events-none fixed inset-0 flex items-center justify-center px-4 py-8 sm:px-6">
        <div
          ref={panelRef}
          className={clsx(
            'pointer-events-auto w-full max-w-lg rounded-3xl bg-white/95 p-6 shadow-2xl ring-1 ring-slate-100 transition-all duration-300 ease-out',
            open ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
          )}
          onTransitionEnd={handleTransitionEnd}
        >
          {(title || description) && (
            <div className="mb-6 flex flex-col gap-2">
              {title && <h3 className="text-xl font-semibold text-slate-900">{title}</h3>}
              {description && <p className="text-sm text-slate-500">{description}</p>}
            </div>
          )}
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
}

export default Dialog;

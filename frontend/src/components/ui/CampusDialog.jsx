import { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { campusSpring } from './motion';

export default function CampusDialog({ title, id, drawer, onClose, children }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const dialog = ref.current;
    const trigger = document.activeElement;
    dialog.showModal();
    if (!drawer) dialog.querySelector('input')?.focus();
    return () => {
      dialog.close();
      if (trigger?.isConnected) trigger.focus();
    };
  }, [drawer]);

  return (
    <dialog ref={ref} className={`campus-dialog${drawer ? ' campus-slide-over' : ''}`} aria-labelledby={id}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onKeyDown={(event) => { if (event.key === 'Escape') { event.preventDefault(); onClose(); } }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <motion.div className="campus-dialog-surface" initial={reduced ? false : { opacity: 0, x: drawer ? 24 : 0, y: drawer ? 0 : 8 }}
        animate={{ opacity: 1, x: 0, y: 0 }} transition={reduced ? { duration: 0 } : campusSpring}>
        <header><h2 id={id}>{title}</h2><button type="button" onClick={onClose} aria-label={`Close ${title.toLowerCase()}`}><X size={19} /></button></header>
        {children}
      </motion.div>
    </dialog>
  );
}

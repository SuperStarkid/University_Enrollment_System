import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { campusSpring } from './ui/motion';

export default function ThemeToggle({ className = '' }) {
  const { theme, toggleTheme } = useTheme();
  const reduced = useReducedMotion();
  const dark = theme === 'dark';
  const Icon = dark ? Sun : Moon;

  return (
    <button type="button" aria-label="Dark mode" aria-pressed={dark}
      title={dark ? 'Switch to light mode' : 'Switch to dark mode'} className={`campus-theme-toggle ${className}`} onClick={toggleTheme}>
      <AnimatePresence initial={false}>
        <motion.span key={theme} initial={reduced ? false : { opacity: 0, rotate: -60, scale: .7 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }} exit={reduced ? { opacity: 0 } : { opacity: 0, rotate: 60, scale: .7 }}
          transition={reduced ? { duration: 0 } : campusSpring}>
          <Icon size={16} aria-hidden="true" />
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

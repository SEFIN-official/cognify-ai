import { type FC } from 'react';
import { motion } from 'framer-motion';
import { HiSun, HiMoon } from 'react-icons/hi';
import { useTheme } from '../../contexts/ThemeContext';

/**
 * Toggle between light and dark mode. Shows sun for light, moon for dark.
 */
const ThemeToggle: FC<{ className?: string }> = ({ className = '' }) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <motion.button
      type="button"
      onClick={toggleTheme}
      className={`flex items-center gap-2 rounded-xl p-2 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2
        bg-neutral-100 border border-neutral-200 text-neutral-600 hover:bg-neutral-200
        dark:bg-neutral-800 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-700
        focus:ring-neutral-400 dark:focus:ring-neutral-500 ${className}`}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      whileTap={{ scale: 0.95 }}
    >
      {isDark ? (
        <HiSun className="w-5 h-5" aria-hidden />
      ) : (
        <HiMoon className="w-5 h-5" aria-hidden />
      )}
      <span className="text-xs font-medium sr-only sm:not-sr-only">
        {isDark ? 'Light' : 'Dark'}
      </span>
    </motion.button>
  );
};

export default ThemeToggle;

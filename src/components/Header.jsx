import { motion } from 'framer-motion';
import { HiMoon, HiSun } from 'react-icons/hi2';
import { MdAccountBalance } from 'react-icons/md';
import { useTheme } from '../providers/ThemeProvider.jsx';
import styles from './Header.module.css';

export default function Header() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <>
      <motion.header
        className={styles.header}
        initial={{ y: -12, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
      >
        <div className={styles.brand}>
          <div className={styles.logo}>
            <MdAccountBalance aria-hidden="true" />
          </div>
          <div className={styles.titles}>
            <h1 className={styles.appName}>AI Loan Advisor</h1>
            <p className={styles.subtitle}>Smart lending</p>
          </div>
        </div>
      </motion.header>

      <motion.button
        type="button"
        className={styles.themeToggle}
        onClick={toggleTheme}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, delay: 0.1 }}
        whileTap={{ scale: 0.95 }}
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        title={isDark ? 'Light mode' : 'Dark mode'}
      >
        <span className={styles.themeIcon}>{isDark ? <HiSun /> : <HiMoon />}</span>
        <span className={styles.themeLabel}>{isDark ? 'Light' : 'Dark'}</span>
      </motion.button>
    </>
  );
}

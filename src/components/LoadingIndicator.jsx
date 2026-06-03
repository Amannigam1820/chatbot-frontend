import { motion } from 'framer-motion';
import styles from './LoadingIndicator.module.css';

export default function LoadingIndicator({ label = 'AI is analyzing your profile...' }) {
  return (
    <div className={styles.wrapper} role="status" aria-live="polite">
      <div className={styles.dots}>
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className={styles.dot}
            animate={{ y: [0, -8, 0], opacity: [0.4, 1, 0.4] }}
            transition={{
              duration: 0.8,
              repeat: Infinity,
              delay: i * 0.15,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>
      <span className={styles.label}>{label}</span>
    </div>
  );
}

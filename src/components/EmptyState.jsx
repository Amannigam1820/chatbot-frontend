import { motion } from 'framer-motion';
import { HiOutlineDocumentSearch } from 'react-icons/hi';
import styles from './EmptyState.module.css';

export default function EmptyState({ compact = false }) {
  return (
    <motion.div
      className={`${styles.empty} ${compact ? styles.compact : ''}`}
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
    >
      <div className={styles.illustration}>
        <div className={styles.ring} />
        <div className={styles.iconWrap}>
          <HiOutlineDocumentSearch />
        </div>
      </div>
      <h3>Ready when you are</h3>
      <p>
        Complete <strong>Your Loan Profile</strong> on the left and click{' '}
        <strong>Get Recommendations</strong> to see loan options here, then chat with
        the advisor.
      </p>
    </motion.div>
  );
}

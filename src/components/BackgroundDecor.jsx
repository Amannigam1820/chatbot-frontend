import { motion } from 'framer-motion';
import { FaChartLine, FaCoins, FaIndianRupeeSign, FaWallet } from 'react-icons/fa6';
import styles from './BackgroundDecor.module.css';

const FLOATING_ICONS = [
  { Icon: FaIndianRupeeSign, top: '12%', left: '8%', delay: 0 },
  { Icon: FaCoins, top: '22%', right: '12%', delay: 0.4 },
  { Icon: FaWallet, bottom: '28%', left: '6%', delay: 0.8 },
  { Icon: FaChartLine, bottom: '18%', right: '8%', delay: 1.2 },
];

export default function BackgroundDecor() {
  return (
    <div className={styles.wrapper} aria-hidden="true">
      <div className={styles.gradientOrb1} />
      <div className={styles.gradientOrb2} />
      <div className={styles.grid} />

      <svg className={styles.chartSvg} viewBox="0 0 400 120" preserveAspectRatio="none">
        <defs>
          <linearGradient id="chartGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.3" />
            <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0.05" />
          </linearGradient>
        </defs>
        <path
          className={styles.chartLine}
          d="M0,90 Q50,70 100,75 T200,50 T300,35 T400,20 L400,120 L0,120 Z"
          fill="url(#chartGrad)"
        />
        <path
          className={styles.chartStroke}
          d="M0,90 Q50,70 100,75 T200,50 T300,35 T400,20"
          fill="none"
        />
      </svg>

      <div className={styles.aiOrb}>
        <div className={styles.aiRing} />
        <div className={styles.aiCore}>
          <span className={styles.aiLabel}>AI</span>
        </div>
      </div>

      {FLOATING_ICONS.map(({ Icon, top, left, right, bottom, delay }, i) => (
        <motion.div
          key={i}
          className={styles.floatingIcon}
          style={{ top, left, right, bottom }}
          animate={{ y: [0, -12, 0], rotate: [0, 5, 0] }}
          transition={{ duration: 5 + i, repeat: Infinity, delay, ease: 'easeInOut' }}
        >
          <Icon />
        </motion.div>
      ))}
    </div>
  );
}

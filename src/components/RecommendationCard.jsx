import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { FiChevronDown, FiChevronUp } from 'react-icons/fi';
import { MdVerified } from 'react-icons/md';
import AnimatedCounter from './AnimatedCounter';
import { formatCurrency, formatPercent } from '../utils/formatters';
import styles from './RecommendationCard.module.css';

export default function RecommendationCard({ data, index, isRecommended, compact = false }) {
  const [expanded, setExpanded] = useState(index === 0);

  const emi = data.emi ?? data.calcEmi;
  const totalInterest = data.totalInterest;
  const totalRepayment = data.totalRepayment;

  return (
    <motion.article
      className={`${styles.card} ${compact ? styles.compact : ''}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.35 }}
      whileHover={compact ? { y: -2 } : { y: -4, boxShadow: 'var(--shadow-lg)' }}
    >
      <div className={styles.header}>
        <div>
          <h3 className={styles.productName}>{data.productName}</h3>
          {isRecommended && (
            <span className={styles.badge}>
              <MdVerified /> Recommended
            </span>
          )}
        </div>
        <div className={styles.rate}>
          <span className={styles.rateValue}>
            <AnimatedCounter value={data.interestRate} formatFn={formatPercent} />
          </span>
          <span className={styles.rateLabel}>p.a.</span>
        </div>
      </div>

      <div className={styles.metrics}>
        <div className={styles.metric}>
          <span className={styles.metricLabel}>Estimated EMI</span>
          <span className={styles.metricValue}>
            <AnimatedCounter value={emi} formatFn={(v) => formatCurrency(v)} />
          </span>
        </div>
        <div className={styles.metric}>
          <span className={styles.metricLabel}>Total Interest</span>
          <span className={styles.metricValue}>
            <AnimatedCounter
              value={totalInterest}
              formatFn={(v) => formatCurrency(v, true)}
            />
          </span>
        </div>
        <div className={styles.metric}>
          <span className={styles.metricLabel}>Total Repayment</span>
          <span className={styles.metricValue}>
            <AnimatedCounter
              value={totalRepayment}
              formatFn={(v) => formatCurrency(v, true)}
            />
          </span>
        </div>
        {data.suitabilityScore != null && (
          <div className={styles.metric}>
            <span className={styles.metricLabel}>Fit Score</span>
            <span className={styles.metricValue}>{data.suitabilityScore}/100</span>
          </div>
        )}
      </div>

      <button
        type="button"
        className={styles.expandBtn}
        onClick={() => setExpanded((e) => !e)}
        aria-expanded={expanded}
      >
        {expanded ? 'Hide details' : 'View details'}
        {expanded ? <FiChevronUp /> : <FiChevronDown />}
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            className={styles.details}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            {data.description && <p className={styles.description}>{data.description}</p>}
            {data.reasons?.length > 0 && (
              <ul className={styles.reasons}>
                {data.reasons.map((reason, i) => (
                  <li key={i}>{reason}</li>
                ))}
              </ul>
            )}
            {data.emiBurdenRatio != null && (
              <p className={styles.meta}>
                EMI burden ratio: {(data.emiBurdenRatio * 100).toFixed(1)}% of income
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}

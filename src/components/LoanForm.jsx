import { motion } from 'framer-motion';
import { HiArrowRight } from 'react-icons/hi2';
import {
  EMPLOYMENT_OPTIONS,
  PURPOSE_OPTIONS,
  RISK_OPTIONS,
} from '../utils/constants';
import styles from './LoanForm.module.css';

export default function LoanForm({
  form,
  errors,
  onChange,
  onSubmit,
  loading,
  apiError,
}) {
  const handleChange = (e) => {
    const { name, value } = e.target;
    onChange(name, value);
  };

  return (
    <motion.form
      className={styles.form}
      onSubmit={onSubmit}
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.45 }}
      noValidate
    >
      <div className={styles.formHeader}>
        <h2>Your Loan Profile</h2>
        <p>Tell us about your finances to get tailored recommendations</p>
      </div>

      {apiError && (
        <div className={styles.apiError} role="alert">
          {apiError}
        </div>
      )}

      <div className={styles.fields}>
        <div className={styles.field}>
          <label htmlFor="loanAmount">Loan Amount (₹)</label>
          <input
            id="loanAmount"
            name="loanAmount"
            type="number"
            min="1"
            placeholder="e.g. 500000"
            value={form.loanAmount}
            onChange={handleChange}
            className={errors.loanAmount ? styles.invalid : ''}
            disabled={loading}
          />
          {errors.loanAmount && (
            <span className={styles.error}>{errors.loanAmount}</span>
          )}
        </div>

        <div className={styles.field}>
          <label htmlFor="monthlyIncome">Monthly Income (₹)</label>
          <input
            id="monthlyIncome"
            name="monthlyIncome"
            type="number"
            min="1"
            placeholder="e.g. 75000"
            value={form.monthlyIncome}
            onChange={handleChange}
            className={errors.monthlyIncome ? styles.invalid : ''}
            disabled={loading}
          />
          {errors.monthlyIncome && (
            <span className={styles.error}>{errors.monthlyIncome}</span>
          )}
        </div>

        <div className={styles.row}>
          <div className={styles.field}>
            <label htmlFor="existingEMI">Existing EMI (₹)</label>
            <input
              id="existingEMI"
              name="existingEMI"
              type="number"
              min="0"
              placeholder="0"
              value={form.existingEMI}
              onChange={handleChange}
              className={errors.existingEMI ? styles.invalid : ''}
              disabled={loading}
            />
            {errors.existingEMI && (
              <span className={styles.error}>{errors.existingEMI}</span>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="tenure">Preferred Tenure (months)</label>
            <input
              id="tenure"
              name="tenure"
              type="number"
              min="1"
              max="360"
              placeholder="e.g. 36"
              value={form.tenure}
              onChange={handleChange}
              className={errors.tenure ? styles.invalid : ''}
              disabled={loading}
            />
            {errors.tenure && (
              <span className={styles.error}>{errors.tenure}</span>
            )}
          </div>
        </div>

        <div className={styles.field}>
          <label htmlFor="employmentType">Employment Type</label>
          <select
            id="employmentType"
            name="employmentType"
            value={form.employmentType}
            onChange={handleChange}
            disabled={loading}
          >
            {EMPLOYMENT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          {errors.employmentType && (
            <span className={styles.error}>{errors.employmentType}</span>
          )}
        </div>

        <div className={styles.row}>
          <div className={styles.field}>
            <label htmlFor="riskProfile">Risk Profile</label>
            <select
              id="riskProfile"
              name="riskProfile"
              value={form.riskProfile}
              onChange={handleChange}
              disabled={loading}
            >
              {RISK_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            {errors.riskProfile && (
              <span className={styles.error}>{errors.riskProfile}</span>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="purpose">Purpose</label>
            <select
              id="purpose"
              name="purpose"
              value={form.purpose}
              onChange={handleChange}
              disabled={loading}
            >
              {PURPOSE_OPTIONS.map((opt) => (
                <option key={`${opt.label}-${opt.value}`} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            {errors.purpose && (
              <span className={styles.error}>{errors.purpose}</span>
            )}
          </div>
        </div>
      </div>

      <motion.button
        type="submit"
        className={styles.submit}
        disabled={loading}
        whileHover={{ scale: loading ? 1 : 1.02 }}
        whileTap={{ scale: loading ? 1 : 0.98 }}
      >
        {loading ? 'Analyzing...' : 'Get Recommendations'}
        {!loading && <HiArrowRight />}
      </motion.button>
    </motion.form>
  );
}

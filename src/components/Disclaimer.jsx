import { IoInformationCircle } from 'react-icons/io5';
import styles from './Disclaimer.module.css';

const TEXT =
  'Final approval depends on underwriting, eligibility verification, and lender policies. Recommendations are estimates only.';

export default function Disclaimer() {
  return (
    <aside className={styles.disclaimer} role="note">
      <IoInformationCircle className={styles.icon} aria-hidden="true" />
      <p>{TEXT}</p>
    </aside>
  );
}

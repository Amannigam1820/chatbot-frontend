import { useCallback, useState } from 'react';
import BackgroundDecor from '../components/BackgroundDecor';
import ChatWindow from '../components/ChatWindow';
import Disclaimer from '../components/Disclaimer';
import Header from '../components/Header';
import LoanForm from '../components/LoanForm';
import { useChat } from '../hooks/useChat';
import { INITIAL_FORM } from '../utils/constants';
import { hasValidationErrors, validateLoanForm } from '../utils/validation';
import styles from './Dashboard.module.css';

export default function Dashboard() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const {
    messages,
    recommendations,
    loading,
    error,
    hasSubmitted,
    getRecommendations,
    sendFollowUp,
    clearError,
  } = useChat();

  const handleChange = useCallback(
    (name, value) => {
      setForm((prev) => ({ ...prev, [name]: value }));
      if (errors[name]) {
        setErrors((prev) => {
          const next = { ...prev };
          delete next[name];
          return next;
        });
      }
      clearError();
    },
    [errors, clearError]
  );

  const buildProfile = useCallback(
    () => ({
      ...form,
      existingEMI: form.existingEMI === '' ? 0 : form.existingEMI,
    }),
    [form]
  );

  const handleGetRecommendations = async (e) => {
    e.preventDefault();
    const validationErrors = validateLoanForm(form);
    setErrors(validationErrors);

    if (hasValidationErrors(validationErrors)) return;

    clearError();

    try {
      await getRecommendations(buildProfile());
    } catch {
      /* error surfaced in chat + apiError */
    }
  };

  const handleFollowUp = async (message) => {
    const validationErrors = validateLoanForm(form);
    if (hasValidationErrors(validationErrors)) {
      setErrors(validationErrors);
      return;
    }
    clearError();
    try {
      await sendFollowUp(buildProfile(), message);
    } catch {
      /* handled in hook */
    }
  };

  return (
    <div className={styles.dashboard}>
      <BackgroundDecor />
      <div className={styles.topBar}>
        <Header />
      </div>

      <main className={styles.main}>
        <div className={styles.layout}>
          <aside className={`${styles.leftPanel} scrollArea`}>
            <LoanForm
              form={form}
              errors={errors}
              onChange={handleChange}
              onSubmit={handleGetRecommendations}
              loading={loading}
              apiError={error}
            />
          </aside>

          <section className={styles.rightPanel}>
            <ChatWindow
              messages={messages}
              recommendations={recommendations}
              loading={loading}
              hasSubmitted={hasSubmitted}
              onSendMessage={handleFollowUp}
              formReady={
                hasSubmitted && !hasValidationErrors(validateLoanForm(form))
              }
            />
          </section>
        </div>

        <div className={styles.disclaimerWrap}>
          <Disclaimer />
        </div>
      </main>
    </div>
  );
}

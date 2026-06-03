import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { IoSend } from 'react-icons/io5';
import ChatMessage from './ChatMessage';
import LoadingIndicator from './LoadingIndicator';
import RecommendationCard from './RecommendationCard';
import SkeletonCard from './SkeletonCard';
import styles from './ChatWindow.module.css';

export default function ChatWindow({
  messages,
  recommendations,
  loading,
  hasSubmitted,
  onSendMessage,
  formReady,
}) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);
  const scrollRef = useRef(null);

  const showRecommendations =
    loading || hasSubmitted || recommendations.length > 0;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, loading, recommendations]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading || !formReady) return;
    onSendMessage(trimmed);
    setInput('');
  };

  return (
    <motion.section
      className={styles.chatPanel}
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.45, delay: 0.1 }}
    >
      <div className={styles.chatHeader}>
        <div>
          <h2>Chat with your advisor</h2>
          <p className={styles.chatSubtitle}>Ask about EMIs, tenure, rates & product fit</p>
        </div>
        <span className={styles.status}>
          <span className={styles.statusDot} />
          Online
        </span>
      </div>

      <div className={`${styles.conversationBody} scrollArea`} ref={scrollRef}>
        {showRecommendations && (
          <div className={styles.recommendationsBlock}>
            <p className={styles.blockLabel}>Loan Recommendations</p>

            {loading && !hasSubmitted && (
              <div className={styles.skeletonList}>
                <SkeletonCard />
                <SkeletonCard />
              </div>
            )}

            {!loading && recommendations.length === 0 && hasSubmitted && (
              <p className={styles.noResults}>
                No eligible products found. Try adjusting loan amount or tenure.
              </p>
            )}

            {recommendations.length > 0 && (
              <div className={styles.cards}>
                {recommendations.map((rec, index) => (
                  <RecommendationCard
                    key={rec.productId || index}
                    data={rec}
                    index={index}
                    isRecommended={index === 0}
                    compact
                  />
                ))}
              </div>
            )}
          </div>
        )}

        <div className={styles.chatBlock}>
          <div className={styles.messages}>
            {messages.map((msg) => (
              <ChatMessage key={msg.id} message={msg} />
            ))}
            {loading && <LoadingIndicator />}
            <div ref={messagesEndRef} />
          </div>
        </div>
      </div>

      <form className={styles.inputForm} onSubmit={handleSubmit}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            formReady
              ? 'Ask about EMIs, tenure, or loan products...'
              : 'Fill the form & click Get Recommendations to start'
          }
          disabled={loading || !formReady}
          aria-label="Chat message"
        />
        <button
          type="submit"
          disabled={loading || !formReady || !input.trim()}
          aria-label="Send message"
        >
          <IoSend />
        </button>
      </form>
    </motion.section>
  );
}

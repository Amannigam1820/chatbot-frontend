import { useCallback, useState } from 'react';
import { sendChatRequest } from '../services/api';
import { WELCOME_MESSAGE } from '../utils/constants';

let messageId = 0;

function createMessage(role, content, meta = {}) {
  messageId += 1;
  return {
    id: `msg-${messageId}`,
    role,
    content,
    timestamp: new Date(),
    ...meta,
  };
}

export function useChat() {
  const [messages, setMessages] = useState([
    createMessage('assistant', WELCOME_MESSAGE),
  ]);
  const [recommendations, setRecommendations] = useState([]);
  const [calculations, setCalculations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const mergeCalculations = useCallback((recs, calcs) => {
    return recs.map((rec, index) => {
      const calc =
        calcs.find((c) => c.productId === rec.productId) || calcs[index] || {};
      return { ...rec, ...calc };
    });
  }, []);

  const submitChat = useCallback(
    async (profile, userMessage) => {
      setLoading(true);
      setError(null);

      const payload = {
        loanAmount: Number(profile.loanAmount),
        monthlyIncome: Number(profile.monthlyIncome),
        existingEMI: profile.existingEMI === '' ? 0 : Number(profile.existingEMI),
        tenure: Number(profile.tenure),
        employmentType: profile.employmentType,
        riskProfile: profile.riskProfile,
        purpose: profile.purpose,
        message: userMessage,
      };

      if (userMessage.trim()) {
        setMessages((prev) => [
          ...prev,
          createMessage('user', userMessage.trim()),
        ]);
      }

      try {
        const data = await sendChatRequest(payload);

        const merged = mergeCalculations(
          data.recommendations || [],
          data.calculations || []
        );

        setRecommendations(merged);
        setCalculations(data.calculations || []);
        setHasSubmitted(true);

        if (data.aiResponse) {
          setMessages((prev) => [
            ...prev,
            createMessage('assistant', data.aiResponse, {
              recommendations: merged,
            }),
          ]);
        }

        return data;
      } catch (err) {
        const message = err.details?.length
          ? err.details.join('. ')
          : err.message;
        setError(message);
        setMessages((prev) => [
          ...prev,
          createMessage('assistant', `⚠️ ${message}`, { isError: true }),
        ]);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [mergeCalculations]
  );

  const getRecommendations = useCallback(
    (profile) => {
      const message =
        'Please analyze my profile and recommend the best loan options with EMI comparisons.';
      return submitChat(profile, message);
    },
    [submitChat]
  );

  const sendFollowUp = useCallback(
    (profile, message) => submitChat(profile, message),
    [submitChat]
  );

  const clearError = useCallback(() => setError(null), []);

  return {
    messages,
    recommendations,
    calculations,
    loading,
    error,
    hasSubmitted,
    getRecommendations,
    sendFollowUp,
    clearError,
  };
}

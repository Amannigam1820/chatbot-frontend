import { motion } from 'framer-motion';
import { HiSparkles } from 'react-icons/hi2';
import { formatTime } from '../utils/formatters';
import { parseChatContent } from '../utils/chatContent';
import styles from './ChatMessage.module.css';

function DetailLine({ line }) {
  const cleaned = line.replace(/^\s*-\s*/, '').replace(/^\s+/, '').trim();
  const colon = cleaned.indexOf(':');
  if (colon > 0) {
    return (
      <div className={styles.detailRow}>
        <span className={styles.detailLabel}>{cleaned.slice(0, colon + 1)}</span>
        <span>{cleaned.slice(colon + 1).trim()}</span>
      </div>
    );
  }
  return <div className={styles.detailRow}>{cleaned}</div>;
}

function MessageBody({ content, isUser }) {
  if (isUser) {
    return <p className={styles.paragraph}>{content}</p>;
  }

  const blocks = parseChatContent(content);

  return (
    <>
      {blocks.map((block) => {
        if (block.type === 'heading') {
          return (
            <h4 key={block.key} className={styles.sectionHeading}>
              {block.text}
            </h4>
          );
        }

        if (block.type === 'productCard') {
          return (
            <div key={block.key} className={styles.productCard}>
              <p className={styles.productTitle}>{block.title}</p>
              {block.details.map((line, i) => (
                <DetailLine key={i} line={line} />
              ))}
            </div>
          );
        }

        if (block.type === 'ol') {
          return (
            <ol key={block.key} className={styles.list}>
              {block.items.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ol>
          );
        }

        if (block.type === 'ul') {
          return (
            <ul key={block.key} className={styles.list}>
              {block.items.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          );
        }

        return (
          <p key={block.key} className={styles.paragraph}>
            {block.text.split('\n').map((line, i, arr) => (
              <span key={i}>
                {line}
                {i < arr.length - 1 && <br />}
              </span>
            ))}
          </p>
        );
      })}
    </>
  );
}

export default function ChatMessage({ message }) {
  const isUser = message.role === 'user';
  const isError = message.isError;

  return (
    <motion.div
      className={`${styles.message} ${isUser ? styles.user : styles.assistant} ${isError ? styles.error : ''}`}
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      {!isUser && (
        <div className={styles.avatar} aria-hidden="true">
          <HiSparkles />
        </div>
      )}
      <div className={styles.bubble}>
        <div className={styles.content}>
          <MessageBody content={message.content} isUser={isUser} />
        </div>
        <time className={styles.time} dateTime={message.timestamp.toISOString()}>
          {formatTime(message.timestamp)}
        </time>
      </div>
    </motion.div>
  );
}

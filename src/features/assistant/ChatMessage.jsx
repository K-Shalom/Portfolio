import { externalUrl } from '../../utils/urls.js';
import AutoAwesomeOutlinedIcon from './SparkIcon';
export default function ChatMessage({ message, language, onNavigate }) {
  const rw = language === 'rw';
  return <article className={'assistant-message assistant-message--' + message.role}>
    <p className="assistant-message-label">{message.role !== 'user' && <AutoAwesomeOutlinedIcon />}{message.role === 'user' ? (rw ? 'Wowe' : 'You') : message.source === 'ai' ? (message.partial ? 'AI response · In progress' : (rw ? 'Igisubizo cya AI' : 'AI response')) : message.source === 'faq' ? (rw ? 'Igisubizo cyemejwe' : 'Verified FAQ') : message.source === 'knowledge' ? (rw ? 'Amakuru ya portfolio' : 'Portfolio knowledge') : (rw ? 'Amakuru ya portfolio' : 'Local guide')}</p>
    <p className="assistant-message-content">{message.content}</p>
    {message.actions?.length > 0 && <nav className="assistant-actions" aria-label={rw ? 'Reba amakuru' : 'Explore the sources'}>
      {message.actions.map((item, index) => {
        const internal = /^#(?:projects|skills|journey|contact|certificates|events|articles)$/.test(item.href) || /^#project\/[^\s]+$/.test(item.href);
        const href = internal ? item.href : externalUrl(item.href);
        return href ? <a key={index} href={href} onClick={internal ? onNavigate : undefined} target={internal ? undefined : '_blank'} rel={internal ? undefined : 'noreferrer'}>{item.label}{internal ? ' →' : ' ↗'}</a> : null;
      })}
    </nav>}
  </article>;
}

import { useState, useRef, useEffect, useId } from 'react';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import CloseIcon from '@mui/icons-material/Close';
import SendIcon from '@mui/icons-material/Send';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { useAIChat } from '../../hooks/useAIChat';
import { buildAssistantKnowledge } from '../../../shared/assistantKnowledge.js';
import { reviewPreview } from '../../config/runtime';
import ChatMessage from './ChatMessage';
import { useDialog } from '../../hooks/useDialog';
import './assistant.css';

export default function AIAssistant({ knowledge = buildAssistantKnowledge() }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [language, setLanguage] = useState('en');
  const [useAI, setUseAI] = useState(true);
  const dialog = useDialog(open);
  const chat = useAIChat(knowledge, { language, useAI });
  const launcher = useRef(null), textarea = useRef(null), scroller = useRef(null);
  const id = useId(), rw = language === 'rw';
  const close = () => { setOpen(false); launcher.current?.focus({ preventScroll: true }); };
  useEffect(() => { if (open) textarea.current?.focus({ preventScroll: true }); }, [open]);
  useEffect(() => {
    if (open) scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }, [open, chat.messages, chat.loading]);
  const send = value => { if (!value.trim() || chat.loading) return; void chat.sendMessage(value); setInput(''); };
  if (knowledge.assistant?.enabled === false) return null;
  const configuredSuggestions = knowledge.assistant?.suggestedQuestions || [];
  const suggestions = configuredSuggestions.length
    ? configuredSuggestions.map(question => [question.length > 48 ? question.slice(0, 48) + '…' : question, question])
    : (rw ? [['Imishinga', 'Mbwira imishinga ya Shalom'], ['Ubumenyi', 'Afite ubuhe bumenyi?'], ['Amashuri', 'Shalom yize iki?'], ['Tuvugane', 'Twavugana dute?']] : [['What is he building?', 'What is Shalom currently building?'], ['Explore his skills', 'What skills does Shalom use?'], ['His journey so far', 'Tell me about his education and practical experience'], ['Let’s get in touch', 'How can I reach him?']]);
  return <>
    <button ref={launcher} type="button" className="assistant-launcher" aria-label={open ? 'Close AI Assistant' : 'Open AI Assistant'} aria-expanded={open} aria-controls={id} onClick={() => open ? close() : setOpen(true)}>{open ? <CloseIcon /> : <ChatBubbleOutlineIcon />}</button>
    <dialog ref={dialog} id={id} lang={language} aria-labelledby={id + '-title'} className="assistant-panel" onCancel={event => { event.preventDefault(); close(); }}>
      <header className="assistant-header">
        <div className="assistant-identity"><img src="/brand/ks-logo.png" alt="" width="40" height="40" /><div><p className="eyebrow">SHALOM / CONVERSATION</p><h2 id={id + '-title'}>{rw ? 'Tuganire kuri Shalom' : (knowledge.assistant?.name || 'Ask about Shalom')}</h2></div></div>
        <div className="assistant-header-actions"><button type="button" className="icon-button" aria-label={rw ? 'Siba ikiganiro' : 'Clear chat'} onClick={() => { chat.clearChat(); setInput(''); textarea.current?.focus(); }}><DeleteOutlineIcon fontSize="small" /></button><button type="button" className="icon-button" aria-label={rw ? 'Funga ikiganiro' : 'Close chat panel'} onClick={close}><CloseIcon fontSize="small" /></button></div>
      </header>
      <div className="assistant-settings"><div role="group" aria-label="Assistant language">{['en', 'rw'].map(lang => <button type="button" key={lang} aria-pressed={language === lang} onClick={() => setLanguage(lang)}>{lang.toUpperCase()}</button>)}</div><label><input type="checkbox" checked={useAI && !reviewPreview} disabled={reviewPreview} onChange={event => setUseAI(event.target.checked)} />{rw ? 'AI y’ubuntu' : 'Free AI'}</label></div>
      <div className="assistant-body" ref={scroller}>
        <div className={chat.messages.length ? "assistant-intro assistant-intro--compact" : "assistant-intro"}>{chat.messages.length === 0 && <><span className="eyebrow">{rw ? "MURAHO, IKAZE" : "THE PERSON BEHIND THE WORK"}</span><h3>{rw ? "Urashaka kumenya iki?" : "What would you like to know?"}</h3></>}<p>{rw ? 'Mbaza ku mishinga, ubumenyi n’urugendo rwa Shalom. Ibyo ntazi simbihimba.' : (knowledge.assistant?.welcome || 'Get to know his work, experience and ideas. Ask in your own words, then keep the conversation going.')}</p><p className="assistant-source-note">{knowledge.snapshot ? (rw ? 'Nkoresha public snapshot; amakuru ashya ashobora kubura.' : 'Using a public snapshot; recent updates may be missing.') : (rw ? 'Amakuru ava muri public portfolio.' : 'Answers use the public portfolio.')}</p></div>
        {chat.messages.length === 0 && <div className="assistant-suggestions">{suggestions.map(([label, question]) => <button type="button" key={label} onClick={() => send(question)}>{label} →</button>)}</div>}
        <div role="log" aria-label={rw ? 'Ikiganiro' : 'Conversation'} aria-live="polite" aria-relevant="additions">{chat.messages.map(message => <ChatMessage key={message.id} message={message} language={language} onNavigate={close} />)}</div>
        {chat.loading && <p role="status" className="assistant-notice">{rw ? 'Ndashaka igisubizo…' : 'Connecting your question with the portfolio…'}</p>}
        {chat.notice && <p role="status" className="assistant-notice">{chat.notice === 'preview' ? (rw ? 'Iyi preview ikoresha local guide gusa.' : 'This review preview uses the local guide.') : (rw ? 'AI ntibashije gusubiza; local guide yakoresheje amakuru ya portfolio.' : (knowledge.assistant?.fallbackResponse || 'AI could not connect. This answer uses local portfolio information; analysis is limited.'))}</p>}
      </div>
      <form className="assistant-composer" onSubmit={event => { event.preventDefault(); send(input); }}>
        <label htmlFor={id + '-input'}>{rw ? 'Ikibazo cyawe' : 'Your question'}</label>
        <div><textarea ref={textarea} id={id + '-input'} value={input} maxLength={1500} rows={2} placeholder={rw ? 'Andika ikibazo cyawe…' : 'Ask anything about Shalom…'} onChange={event => setInput(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); send(input); } }} /><button type="submit" className="assistant-send" aria-label={rw ? 'Ohereza ikibazo' : 'Send message'} disabled={chat.loading || !input.trim()}><SendIcon fontSize="small" /></button></div>
        <p>{input.length}/1500 · {rw ? 'Ntushyiremo amakuru y’ibanga. AI ikoresha serivisi yo hanze.' : 'Keep private information out. AI mode uses an external provider.'}</p>
      </form>
    </dialog>
  </>;
}

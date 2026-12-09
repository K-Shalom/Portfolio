import { useState, useRef, useEffect, useId } from 'react';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import CloseIcon from '@mui/icons-material/Close';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AddCommentOutlinedIcon from '@mui/icons-material/AddCommentOutlined';
import CodeOutlinedIcon from '@mui/icons-material/CodeOutlined';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
import StopIcon from '@mui/icons-material/Stop';
import { useAIChat } from '../../hooks/useAIChat';
import { buildAssistantKnowledge } from '../../../shared/assistantKnowledge.js';
import ChatMessage from './ChatMessage';
import './assistant.css';

export default function AIAssistant({ knowledge = buildAssistantKnowledge() }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [language, setLanguage] = useState('en');
  const chat = useAIChat(knowledge, { language });
  const launcher = useRef(null), textarea = useRef(null), scroller = useRef(null), panel = useRef(null);
  const id = useId();
  const close = () => { setOpen(false); launcher.current?.focus({ preventScroll: true }); };
  useEffect(() => { if (open) textarea.current?.focus({ preventScroll: true }); }, [open]);
  useEffect(() => {
    if (open && scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight;
  }, [open, chat.messages, chat.loading]);
  useEffect(() => {
    // Development-only numeric evidence; no prompts, responses or credentials in telemetry.
    if (!import.meta.env.DEV || !panel.current || chat.loading || chat.messages.at(-1)?.role !== 'assistant') return;
    const mark = name => performance.getEntriesByName('assistant:' + name).at(-1)?.startTime;
    const start = mark('start'), done = mark('done'), submitted = mark('submitted'), first = mark('first-text');
    if (start === undefined || done === undefined) return;
    panel.current.dataset.responseTiming = JSON.stringify({ handlingMs: submitted === undefined ? null : Math.round((start - submitted) * 10) / 10, requestMs: Math.round((done - start) * 10) / 10, firstTextMs: first === undefined ? null : Math.round(first - start), domCommitAfterResponseMs: Math.round((performance.now() - done) * 10) / 10 });
  }, [chat.messages, chat.loading]);
  const send = value => { if (!value.trim() || chat.loading) return; void chat.sendMessage(value); setInput(''); };
  if (knowledge.assistant?.enabled === false) return null;
  const suggestions = [
    ['Explore my projects.', 'Tell me about Shalom’s projects', <WorkOutlineIcon key="work" />],
    ['Discover my skills.', 'What programming languages does he know?', <CodeOutlinedIcon key="code" />],
    ['Work with me.', 'How can I contact him?', <AutoAwesomeOutlinedIcon key="contact" />],
  ];
  return <>
    <button ref={launcher} type="button" className="assistant-launcher" aria-label={open ? 'Close AI Assistant' : 'Open AI Assistant'} aria-expanded={open} aria-controls={id} onClick={() => open ? close() : setOpen(true)}>{open ? <CloseIcon /> : <AutoAwesomeOutlinedIcon />}</button>
    {open && <section ref={panel} id={id} role="dialog" aria-modal="false" aria-label="Shalom AI — Portfolio Assistant" className="assistant-panel" onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); } }}>
      <header className="assistant-header">
        <AutoAwesomeOutlinedIcon className="assistant-spark" />
        <div className="assistant-identity"><h2>Shalom AI</h2><p>Portfolio Assistant</p></div>
        <button type="button" className="assistant-icon" aria-label="New conversation" onClick={() => { chat.clearChat(); setInput(''); textarea.current?.focus(); }}><AddCommentOutlinedIcon /></button>
        <button type="button" className="assistant-icon" aria-label="Close chat panel" onClick={close}><CloseIcon /></button>
      </header>
      <div className="assistant-body" ref={scroller}>
        {!chat.messages.length && <div className="assistant-welcome">
          <AutoAwesomeOutlinedIcon className="assistant-spark" />
          <h3>Hello there!</h3>
          <p>I'm Shalom's AI assistant. What would you like to know about him?</p>
          <div className="assistant-suggestions">{suggestions.map(([label, question, icon]) => <button type="button" key={label} onClick={() => send(question)}>{icon}<span>{label}</span><ArrowForwardIcon /></button>)}</div>
        </div>}
        <div role="log" aria-label="Conversation" aria-live="polite" aria-busy={chat.loading}>{chat.messages.map(message => <ChatMessage key={message.id} message={message} language={language} onNavigate={close} />)}</div>
        {chat.loading && <div className="assistant-typing" role="status" aria-label="Preparing response"><span /><span /><span /></div>}
        {chat.notice && <p className="assistant-notice" role="status">{chat.notice === 'fallback' ? 'AI unavailable · Answered from portfolio knowledge.' : chat.notice === 'cancelled' ? 'Response stopped.' : 'Preview · Portfolio knowledge only.'} {chat.notice === 'fallback' && <button type="button" onClick={() => void chat.retry()}>Retry</button>}</p>}
        {knowledge.snapshot && <p className="assistant-notice">Public snapshot · Recent changes may be missing.</p>}
      </div>
      <form className="assistant-composer" onSubmit={event => { event.preventDefault(); send(input); }}>
        <div><textarea ref={textarea} aria-label="Your question" value={input} maxLength={1500} rows={1} placeholder="Ask me anything..." onChange={event => setInput(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); send(input); } }} />{chat.loading ? <button type="button" className="assistant-send" aria-label="Stop response" onClick={chat.cancel}><StopIcon /></button> : <button type="submit" className="assistant-send" aria-label="Send message" disabled={!input.trim()}><ArrowUpwardIcon /></button>}</div>
        <p><span>Powered by KS Intelligence</span><select aria-label="Reply language" value={language} onChange={event => setLanguage(event.target.value)}><option value="en">EN</option><option value="rw">RW</option></select></p>
      </form>
    </section>}
  </>;
}

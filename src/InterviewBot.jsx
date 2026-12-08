import { useState } from 'react';
import { ArrowRight, LoaderCircle, MessageCircle, Send, Sparkles } from 'lucide-react';
import { supabase, supabaseConfigured } from './supabaseClient.js';

const copy = {
  en: {
    title: 'Interview Practice',
    description: 'A text-first interview coach that starts when you are ready.',
    greeting: 'Hi, I’m your CareerReady interviewer. Would you like to start your interview? Do you have any questions? Let’s begin the chat.',
    category: 'INTERVIEW CATEGORY',
    ready: 'I’m ready to start',
    ask: 'I have a question',
    askPlaceholder: 'Ask about the interview before we begin…',
    sendQuestion: 'Ask the bot',
    beforeStart: 'Your interview questions will appear after you confirm you are ready.',
    question: 'QUESTION',
    answer: 'YOUR ANSWER',
    answerPlaceholder: 'Type your answer in English, Hindi, or Hinglish…',
    review: 'Review my answer',
    reviewing: 'Reviewing…',
    polished: 'IMPROVED ANSWER',
    feedback: 'AI FEEDBACK',
    strengths: 'What worked well',
    suggestions: 'How to improve',
    next: 'Next question',
    finish: 'Finish interview',
    finishedTitle: 'Interview practice complete',
    finishedText: 'You completed this practice set. You can start again whenever you are ready.',
    restart: 'Practice again',
    notConfigured: 'The AI coach is not connected yet. Please try again later or continue with the text practice when it is available.',
    chatUnavailable: 'I could not reach the interview coach. You can still start the interview.',
    answerUnavailable: 'I could not review that answer. Your text is still here; please try again.',
    answerRequired: 'Type an answer before asking for feedback.',
    answerTooLong: 'Please keep each answer under 4,000 characters.',
    questionRequired: 'Type a question first.',
    coachNote: 'Your answer is sent to the AI coach for feedback. Avoid including passwords or confidential personal information.',
    verifyNote: 'Review the suggested wording and keep only details that are accurate for you.',
  },
  hi: {
    title: 'इंटरव्यू अभ्यास',
    description: 'लिखकर इंटरव्यू का अभ्यास करें; शुरुआत आप तैयार होने पर करें।',
    greeting: 'नमस्ते, मैं CareerReady की इंटरव्यूअर हूँ। क्या आप इंटरव्यू शुरू करना चाहेंगे? क्या आपका कोई सवाल है? चलिए, बातचीत शुरू करते हैं।',
    category: 'इंटरव्यू श्रेणी',
    ready: 'हाँ, मैं तैयार हूँ',
    ask: 'मेरा एक सवाल है',
    askPlaceholder: 'शुरू करने से पहले इंटरव्यू के बारे में पूछें…',
    sendQuestion: 'बॉट से पूछें',
    beforeStart: 'आपके तैयार होने की पुष्टि के बाद ही इंटरव्यू का सवाल दिखेगा।',
    question: 'सवाल',
    answer: 'आपका जवाब',
    answerPlaceholder: 'अपना जवाब English, हिन्दी या Hinglish में लिखें…',
    review: 'मेरे जवाब की समीक्षा करें',
    reviewing: 'समीक्षा हो रही है…',
    polished: 'बेहतर लिखा हुआ जवाब',
    feedback: 'AI सुझाव',
    strengths: 'जवाब की अच्छी बातें',
    suggestions: 'सुधार के सुझाव',
    next: 'अगला सवाल',
    finish: 'इंटरव्यू समाप्त करें',
    finishedTitle: 'इंटरव्यू अभ्यास पूरा हुआ',
    finishedText: 'आपने इस अभ्यास के सवाल पूरे कर लिए। तैयार होने पर फिर से शुरू कर सकते हैं।',
    restart: 'फिर से अभ्यास करें',
    notConfigured: 'AI कोच अभी जुड़ा नहीं है। कृपया बाद में फिर कोशिश करें।',
    chatUnavailable: 'इंटरव्यू कोच से संपर्क नहीं हो पाया। आप फिर भी इंटरव्यू शुरू कर सकते हैं।',
    answerUnavailable: 'जवाब की समीक्षा नहीं हो पाई। आपका लिखा जवाब यहीं है; फिर कोशिश करें।',
    answerRequired: 'सुझाव लेने से पहले अपना जवाब लिखें।',
    answerTooLong: 'कृपया जवाब 4,000 अक्षरों से छोटा रखें।',
    questionRequired: 'पहले अपना सवाल लिखें।',
    coachNote: 'सुझाव के लिए आपका जवाब AI कोच को भेजा जाएगा। पासवर्ड या गोपनीय निजी जानकारी न लिखें।',
    verifyNote: 'सुझाए गए शब्दों को जाँचें और वही बातें रखें जो आपके लिए सही हों।',
  },
  hinglish: {
    title: 'Interview Practice',
    description: 'Text mein interview practice karein; ready hone par shuru karein.',
    greeting: 'Namaste, main CareerReady ki interviewer hoon. Kya aap interview shuru karna chahenge? Koi sawaal hai? Chaliye, chat shuru karte hain.',
    category: 'INTERVIEW CATEGORY',
    ready: 'Haan, main ready hoon',
    ask: 'Mera ek sawaal hai',
    askPlaceholder: 'Shuru karne se pehle interview ke baare mein poochhein…',
    sendQuestion: 'Bot se poochhein',
    beforeStart: 'Aap ready confirm karenge tabhi interview question dikhega.',
    question: 'QUESTION',
    answer: 'YOUR ANSWER',
    answerPlaceholder: 'Apna answer English, Hindi ya Hinglish mein type karein…',
    review: 'Mere answer ka review karein',
    reviewing: 'Review ho raha hai…',
    polished: 'BETTER ANSWER',
    feedback: 'AI FEEDBACK',
    strengths: 'Achchhi baatein',
    suggestions: 'Sudhaar ke suggestions',
    next: 'Agla question',
    finish: 'Interview finish karein',
    finishedTitle: 'Interview practice poori hui',
    finishedText: 'Aapne is practice set ke questions complete kar liye. Ready hone par phir shuru karein.',
    restart: 'Phir practice karein',
    notConfigured: 'AI coach abhi connect nahi hai. Kripya baad mein try karein.',
    chatUnavailable: 'Interview coach se connect nahi ho paya. Aap phir bhi interview shuru kar sakte hain.',
    answerUnavailable: 'Answer review nahi ho paya. Aapka text yahin hai; phir try karein.',
    answerRequired: 'Feedback lene se pehle answer type karein.',
    answerTooLong: 'Har answer 4,000 characters se chhota rakhein.',
    questionRequired: 'Pehle apna sawaal type karein.',
    coachNote: 'Feedback ke liye aapka answer AI coach ko bheja jayega. Password ya confidential personal information na likhein.',
    verifyNote: 'Suggested wording check karein aur sirf wahi details rakhein jo aapke liye sahi hain.',
  },
};

export default function InterviewBot({ language, questions, localize, onScore }) {
  const text = copy[language] || copy.en;
  const t = key => text[key] || copy.en[key] || key;
  const categories = Object.keys(questions);
  const [category, setCategory] = useState('HR Interview');
  const [phase, setPhase] = useState('welcome');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [warmupOpen, setWarmupOpen] = useState(false);
  const [warmupInput, setWarmupInput] = useState('');
  const [warmupMessages, setWarmupMessages] = useState([]);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');

  const questionList = questions[category] || questions['HR Interview'] || [];
  const currentQuestion = localize(language, questionList[questionIndex] || '');

  const startInterview = () => {
    setPhase('interview');
    setQuestionIndex(0);
    setAnswer('');
    setResult(null);
    setStatus('');
  };

  const askBeforeStarting = async event => {
    event.preventDefault();
    const message = warmupInput.trim();
    if (!message) {
      setStatus(t('questionRequired'));
      return;
    }
    if (!supabaseConfigured || !supabase) {
      setStatus(t('notConfigured'));
      return;
    }
    setBusy(true);
    setStatus('');
    setWarmupInput('');
    setWarmupMessages(current => [...current, { role: 'user', text: message }]);
    try {
      const { data, error } = await supabase.functions.invoke('interview-coach', {
        body: { action: 'chat', language, category, message },
      });
      if (error || !data?.reply) throw error || new Error('Empty response');
      setWarmupMessages(current => [...current, { role: 'assistant', text: data.reply }]);
    } catch {
      setStatus(t('chatUnavailable'));
    } finally {
      setBusy(false);
    }
  };

  const reviewAnswer = async event => {
    event.preventDefault();
    const candidateAnswer = answer.trim();
    if (!candidateAnswer) {
      setStatus(t('answerRequired'));
      return;
    }
    if (candidateAnswer.length > 4000) {
      setStatus(t('answerTooLong'));
      return;
    }
    if (!supabaseConfigured || !supabase) {
      setStatus(t('notConfigured'));
      return;
    }
    setBusy(true);
    setStatus('');
    setResult(null);
    try {
      const { data, error } = await supabase.functions.invoke('interview-coach', {
        body: {
          action: 'review',
          language,
          category,
          question: currentQuestion,
          answer: candidateAnswer,
        },
      });
      if (error || !data?.polishedAnswer) throw error || new Error('Empty response');
      const score = Math.max(1, Math.min(10, Math.round(Number(data.score) || 1)));
      setResult({
        score,
        polishedAnswer: data.polishedAnswer,
        feedback: typeof data.feedback === 'string' ? data.feedback : '',
        isRelevant: Boolean(data.isRelevant),
        strengths: Array.isArray(data.strengths) ? data.strengths.filter(item => typeof item === 'string').slice(0, 3) : [],
        suggestions: Array.isArray(data.suggestions) ? data.suggestions.filter(item => typeof item === 'string').slice(0, 3) : [],
      });
      onScore?.(score);
    } catch {
      setStatus(t('answerUnavailable'));
    } finally {
      setBusy(false);
    }
  };

  const nextQuestion = () => {
    setQuestionIndex(index => index + 1);
    setAnswer('');
    setResult(null);
    setStatus('');
  };

  const resetInterview = () => {
    setPhase('welcome');
    setQuestionIndex(0);
    setAnswer('');
    setResult(null);
    setWarmupMessages([]);
    setWarmupInput('');
    setWarmupOpen(false);
    setStatus('');
  };

  return <article className="voice-test-panel interview-bot-panel">
    <div className="voice-test-heading">
      <span><MessageCircle size={21}/></span>
      <div>
        <small>{t('DASHBOARD · PRACTICE TEST')}</small>
        <h3>{t('title')}</h3>
        <p>{t('description')}</p>
      </div>
    </div>

    {phase === 'welcome' && <>
      <div className="interview-bot-chat" aria-live="polite">
        <div className="interview-bot-message interview-bot-message--assistant"><span><Sparkles size={14}/></span><p>{t('greeting')}</p></div>
        {warmupMessages.map((message, index) => <div key={`${message.role}-${index}`} className={`interview-bot-message interview-bot-message--${message.role}`}><p>{message.text}</p></div>)}
      </div>
      <div className="voice-test-settings"><label>{t('category')}<select value={category} onChange={event => {setCategory(event.target.value);setQuestionIndex(0);setWarmupMessages([]);setStatus('');}}>{categories.map(item => <option key={item} value={item}>{localize(language, item)}</option>)}</select></label></div>
      <p className="interview-bot-before-start">{t('beforeStart')}</p>
      {warmupOpen && <form className="interview-bot-warmup" onSubmit={askBeforeStarting}><label htmlFor="interview-warmup-question">{t('ask')}</label><textarea id="interview-warmup-question" rows={2} maxLength={1000} value={warmupInput} onChange={event => setWarmupInput(event.target.value)} placeholder={t('askPlaceholder')}/><button type="submit" className="button button-light" disabled={busy}>{busy ? <LoaderCircle className="interview-bot-spinner" size={15}/> : <Send size={15}/>} {t('sendQuestion')}</button></form>}
      <div className="interview-bot-actions"><button type="button" className="button button-light" onClick={() => {setWarmupOpen(true);setStatus('');}}>{t('ask')}</button><button type="button" className="button button-dark" onClick={startInterview}>{t('ready')} <ArrowRight size={15}/></button></div>
    </>}

    {phase === 'interview' && questionIndex < questionList.length && <>
      <section className="voice-test-question"><div><small>{t('question')} {String(questionIndex + 1).padStart(2, '0')} / {String(questionList.length).padStart(2, '0')}</small><p>{currentQuestion}</p></div></section>
      <form onSubmit={reviewAnswer}><label className="voice-test-answer-label" htmlFor="interview-bot-answer">{t('answer')}</label><textarea id="interview-bot-answer" rows={5} maxLength={4000} value={answer} onChange={event => {setAnswer(event.target.value);setResult(null);setStatus('');}} placeholder={t('answerPlaceholder')}/><div className="voice-test-actions"><button type="submit" className="button button-dark" disabled={busy}>{busy ? <LoaderCircle className="interview-bot-spinner" size={15}/> : null}{busy ? t('reviewing') : t('review')} <ArrowRight size={14}/></button><button type="button" className="button button-light" onClick={() => setPhase('complete')}>{t('finish')}</button></div></form>
      {result && <section className="voice-test-result interview-bot-review" aria-live="polite"><div className="voice-test-score">{result.score}<small>/10</small></div><div><small>{t('polished')}</small><p className="interview-bot-polished-answer">{result.polishedAnswer}</p><p className="interview-bot-verify-note">{t('verifyNote')}</p><small>{t('feedback')}</small><h4>{result.feedback}</h4>{result.strengths.length > 0 && <div className="interview-bot-list"><b>{t('strengths')}</b><ul>{result.strengths.map((item, index) => <li key={`strength-${index}`}>{item}</li>)}</ul></div>}{result.suggestions.length > 0 && <div className="interview-bot-list"><b>{t('suggestions')}</b><ul>{result.suggestions.map((item, index) => <li key={`suggestion-${index}`}>{item}</li>)}</ul></div>}{questionIndex + 1 < questionList.length ? <button type="button" className="next-question" onClick={nextQuestion}>{t('next')} <ArrowRight size={14}/></button> : <button type="button" className="next-question" onClick={() => setPhase('complete')}>{t('finish')} <ArrowRight size={14}/></button>}</div></section>}
    </>}

    {phase === 'complete' && <section className="interview-bot-complete"><h4>{t('finishedTitle')}</h4><p>{t('finishedText')}</p><button type="button" className="button button-dark" onClick={resetInterview}>{t('restart')} <ArrowRight size={14}/></button></section>}
    {status && <p className="voice-test-status" role="status">{status}</p>}
    <p className="voice-test-note">{t('coachNote')}</p>
  </article>;
}

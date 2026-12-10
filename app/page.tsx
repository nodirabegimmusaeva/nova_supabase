'use client';

import { useRef, useState } from 'react';
import { CHARACTERS } from '@/lib/characters';
import { QUESTIONS } from '@/lib/questions';
import { findMatch, scoreAnswers } from '@/lib/matching';
import { errorMessage, getSupabase } from '@/lib/supabase';

type Stage = 'intro' | 'quiz' | 'result';
type Submission = 'idle' | 'saving' | 'success' | 'error';

export default function QuizPage() {
  const [stage, setStage] = useState<Stage>('intro');
  const [nickname, setNickname] = useState('');
  const [answers, setAnswers] = useState<number[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [submission, setSubmission] = useState<Submission>('idle');
  const [error, setError] = useState('');
  const submissionLock = useRef(false);
  const answerLock = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const result = stage === 'result' ? findMatch(scoreAnswers(answers)) : null;
  const question = QUESTIONS[questionIndex];

  function focusHeading() {
    requestAnimationFrame(() => {
      heading.current?.focus();
      answerLock.current = false;
    });
  }

  function chooseAnswer(index: number) {
    if (answerLock.current) return;
    answerLock.current = true;
    const next = [...answers.slice(0, questionIndex), index];
    setAnswers(next);
    if (questionIndex === QUESTIONS.length - 1) setStage('result');
    else setQuestionIndex(questionIndex + 1);
    focusHeading();
  }

  async function showOnScreen() {
    if (!result || submissionLock.current) return;
    submissionLock.current = true;
    setSubmission('saving');
    setError('');
    try {
      const { character } = result;
      const { error: insertError } = await getSupabase().from('matches').insert({
        nickname: nickname.trim().slice(0, 24), character: character.name,
        drama: character.drama, emoji: character.emoji, tagline: character.tagline,
      });
      if (insertError) throw insertError;
      setSubmission('success');
    } catch (cause) {
      setError(errorMessage(cause, 'Your match could not reach the wall. Check your connection and try again.'));
      setSubmission('error');
      submissionLock.current = false;
    }
  }

  function retake() {
    setStage('intro'); setQuestionIndex(0); setAnswers([]);
    setSubmission('idle'); setError(''); submissionLock.current = false;
    focusHeading();
  }

  return (
    <main className="relative isolate flex min-h-dvh flex-col overflow-hidden px-6 py-8 sm:py-12">
      <div aria-hidden="true" className="pointer-events-none absolute -top-56 left-1/2 -z-10 size-[550px] -translate-x-1/2 rounded-full bg-violet-600/15 blur-[110px]" />
      <div className="mx-auto flex w-full max-w-[480px] flex-1 flex-col">
        <header className="mb-10 flex items-center justify-between text-sm">
          <span className="font-bold tracking-wide"><span className="mr-2 text-violet-300">✦</span> THE MAIN CHARACTER</span>
          <span className="rounded-full border border-white/15 px-3 py-1 text-xs tracking-widest text-white/60">SEOUL EDITION</span>
        </header>

        {stage === 'intro' && (
          <section className="my-auto pb-8">
            <div aria-hidden="true" className="mb-9 grid grid-cols-6 gap-2">
              {CHARACTERS.map((character, index) => (
                <div key={character.name} className={`flex aspect-square items-center justify-center rounded-2xl border border-white/10 text-3xl ${index % 2 ? 'translate-y-3' : '-rotate-6'}`} style={{ background: `${character.color}55` }}>{character.emoji}</div>
              ))}
            </div>
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.22em] text-violet-300">Your main character moment</p>
            <h1 ref={heading} tabIndex={-1} className="text-[clamp(2.6rem,11vw,3.7rem)] leading-[1.04] font-black tracking-[-0.055em] outline-none">K-Drama<br />Character<br /><span className="text-violet-300">Matcher.</span></h1>
            <p className="mt-5 max-w-80 text-lg leading-relaxed text-white/60">7 questions. One character. Live on the big screen.</p>
            <form className="mt-9" onSubmit={(event) => {
              event.preventDefault();
              if (!nickname.trim()) return;
              setNickname(nickname.trim()); setStage('quiz'); focusHeading();
            }}>
              <label htmlFor="nickname" className="mb-3 block text-sm font-semibold">What should we call you?</label>
              <input id="nickname" autoComplete="nickname" required maxLength={24} value={nickname} onChange={(event) => setNickname(event.target.value)} placeholder="Your nickname" className="min-h-14 w-full rounded-2xl border border-white/15 bg-white/5 px-5 text-lg outline-none placeholder:text-white/30 focus:border-violet-300 focus:ring-2 focus:ring-violet-400/20" />
              <button disabled={!nickname.trim()} className="mt-4 min-h-14 w-full rounded-2xl bg-violet-300 px-6 font-bold text-violet-950 transition hover:bg-violet-200 disabled:opacity-35">Start</button>
            </form>
            <p className="mt-5 text-center text-sm text-white/40">No sign-up. Just a little plot development.</p>
          </section>
        )}

        {stage === 'quiz' && (
          <section className="my-auto pb-10">
            <div className="mb-3 flex justify-between text-sm text-white/55"><span>Question {questionIndex + 1} of {QUESTIONS.length}</span><span className="text-violet-300">The plot thickens</span></div>
            <div role="progressbar" aria-label="Quiz progress" aria-valuemin={0} aria-valuemax={7} aria-valuenow={questionIndex + 1} className="mb-9 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-violet-300 transition-all" style={{ width: `${(questionIndex + 1) / QUESTIONS.length * 100}%` }} /></div>
            <h1 ref={heading} tabIndex={-1} className="mb-8 text-3xl leading-tight font-bold tracking-tight outline-none sm:text-4xl">{question.prompt}</h1>
            <div className="space-y-3">
              {question.options.map((option, index) => (
                <button key={`${question.id}-${index}`} onClick={() => chooseAnswer(index)} className="group flex min-h-16 w-full items-center gap-4 rounded-2xl border border-white/12 bg-white/[0.035] p-4 text-left transition hover:border-violet-300/70 hover:bg-violet-400/10 active:scale-[0.99]">
                  <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-xl border border-white/15 text-sm text-white/50 group-hover:text-violet-200">{String.fromCharCode(65 + index)}</span>
                  <span className="text-base leading-relaxed">{option.label}</span>
                </button>
              ))}
            </div>
            {questionIndex > 0 && <button onClick={() => { setQuestionIndex(questionIndex - 1); focusHeading(); }} className="mt-5 min-h-11 px-1 text-sm text-white/55 underline decoration-white/25 underline-offset-4 hover:text-white">Back</button>}
          </section>
        )}

        {stage === 'result' && result && (
          <section className="my-auto pb-8 text-center">
            <p className="mb-5 text-sm font-bold uppercase tracking-[0.2em] text-violet-300">{nickname}, your character is…</p>
            <div className="rounded-2xl border-2 px-6 py-8 shadow-xl" style={{ borderColor: result.character.color, background: `linear-gradient(155deg, ${result.character.color}55, #131219)`, boxShadow: `0 12px 70px ${result.character.color}40` }}>
              <div className="mb-5 text-[80px] leading-none" aria-hidden="true">{result.character.emoji}</div>
              <span className="inline-block rounded-full border border-white/20 bg-black/20 px-3 py-1 text-sm font-bold text-violet-200">{result.score}% match</span>
              <h1 ref={heading} tabIndex={-1} className="mt-5 text-4xl leading-tight font-black tracking-tight outline-none">{result.character.name}</h1>
              <p className="mt-3 text-sm text-white/60">{result.character.drama}</p>
              <p className="mt-6 text-xl leading-relaxed text-white/90">“{result.character.tagline}”</p>
            </div>
            <button onClick={showOnScreen} disabled={submission === 'saving' || submission === 'success'} className="mt-7 min-h-14 w-full rounded-2xl bg-violet-300 px-5 font-bold text-violet-950 transition hover:bg-violet-200 disabled:opacity-60">{submission === 'saving' ? 'Sending your debut…' : submission === 'success' ? 'On the wall ✓' : 'Show on screen'}</button>
            <div aria-live="polite" className="mt-3 text-sm leading-relaxed">
              {submission === 'success' && <p className="text-emerald-300">You&apos;re on the wall! Look at the screen.</p>}
              {error && <p role="alert" className="text-rose-300">{error}</p>}
            </div>
            <button onClick={retake} disabled={submission === 'saving'} className="mt-2 min-h-12 px-5 text-sm text-white/60 underline underline-offset-4 hover:text-white disabled:opacity-40">Retake</button>
          </section>
        )}
        <footer className="mt-auto pt-6 text-center text-xs tracking-wider text-white/30">K-DRAMA CHARACTER MATCHER · BUILT IN SEOUL</footer>
      </div>
    </main>
  );
}

'use client';

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { CHARACTERS } from '@/lib/characters';
import { errorMessage, getSupabase, isMatchRow, type MatchRow } from '@/lib/supabase';

// The origin is stable for this page session; the server snapshot avoids a hydration mismatch.
const subscribeToOrigin = () => () => {};
const getPlayUrl = () => `${window.location.origin}/`;
const getServerPlayUrl = () => '';

export default function ScreenPage() {
  const [rows, setRows] = useState<MatchRow[]>([]);
  const playUrl = useSyncExternalStore(subscribeToOrigin, getPlayUrl, getServerPlayUrl);
  const [fresh, setFresh] = useState<Set<number>>(new Set());
  const [status, setStatus] = useState('Connecting to the wall…');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    let connected = false;
    let loaded = false;
    let fetching = false;
    const known = new Set<number>();
    const highlightTimers = new Set<ReturnType<typeof setTimeout>>();
    let poll: ReturnType<typeof setInterval> | undefined;
    let connectionTimeout: ReturnType<typeof setTimeout> | undefined;
    let client: ReturnType<typeof getSupabase> | undefined;
    let channel: ReturnType<ReturnType<typeof getSupabase>['channel']> | undefined;

    function merge(incoming: MatchRow[], highlight: boolean) {
      if (!active) return;
      const newIds = incoming.filter((row) => !known.has(row.id)).map((row) => row.id);
      incoming.forEach((row) => known.add(row.id));
      setRows((previous) => [...new Map([...previous, ...incoming].map((row) => [row.id, row])).values()]
        .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at) || b.id - a.id).slice(0, 20));
      if (highlight && newIds.length) {
        setFresh((previous) => new Set([...previous, ...newIds]));
        const timer = setTimeout(() => {
          highlightTimers.delete(timer);
          if (active) setFresh((previous) => new Set([...previous].filter((id) => !newIds.includes(id))));
        }, 2000);
        highlightTimers.add(timer);
      }
    }

    async function fetchLatest() {
      if (fetching || !active || !client) return;
      fetching = true;
      try {
        const { data, error: fetchError } = await client.from('matches').select('*')
          .order('created_at', { ascending: false }).order('id', { ascending: false }).limit(20);
        if (fetchError) throw fetchError;
        if (!active) return;
        merge(((data ?? []) as unknown[]).filter(isMatchRow), loaded);
        loaded = true;
        setError('');
      } catch (cause) {
        if (active) setError(errorMessage(cause, 'The wall could not load matches. Check the connection and database setup; we’ll keep retrying.'));
      } finally { fetching = false; }
    }

    try {
      client = getSupabase();
      void fetchLatest();
      // Subscribe immediately so inserts during the initial fetch are not lost.
      channel = client.channel('live-matches').on('postgres_changes', {
        event: 'INSERT', schema: 'public', table: 'matches',
      }, (payload) => { if (isMatchRow(payload.new)) merge([payload.new], true); })
        .subscribe((state) => {
          if (!active) return;
          connected = state === 'SUBSCRIBED';
          setStatus(connected ? 'Live · latest 20 matches' : 'Auto-refreshing every 3 seconds');
          if (connected) void fetchLatest();
        });
      connectionTimeout = setTimeout(() => {
        if (active && !connected) setStatus('Auto-refreshing every 3 seconds');
      }, 5000);
      poll = setInterval(() => { if (!connected || !loaded) void fetchLatest(); }, 3000);
    } catch (cause) {
      // Report initialization failures after the subscription setup has settled.
      queueMicrotask(() => {
        if (!active) return;
        setError(errorMessage(cause, 'The live wall could not connect. Check the Supabase configuration.'));
        setStatus('Waiting for setup');
      });
    }

    return () => {
      active = false;
      if (poll) clearInterval(poll);
      if (connectionTimeout) clearTimeout(connectionTimeout);
      highlightTimers.forEach(clearTimeout);
      if (client && channel) {
        try { void client.removeChannel(channel).catch(() => undefined); } catch { /* Already disconnected. */ }
      }
    };
  }, []);

  const ranking = useMemo(() => CHARACTERS.map((character) => ({
    ...character, count: rows.filter((row) => row.character === character.name).length,
  })).sort((a, b) => b.count - a.count), [rows]);
  const maxCount = Math.max(1, ...ranking.map((character) => character.count));

  return (
    <main className="min-h-dvh px-6 py-8 lg:px-12 lg:py-10 2xl:px-16">
      <header className="mb-9 flex flex-wrap items-start justify-between gap-8 border-b border-white/10 pb-8">
        <div className="max-w-5xl">
          <p className="mb-5 text-sm font-bold uppercase tracking-[0.25em] text-violet-300">✦ Your main character moment · Seoul</p>
          <h1 className="text-4xl font-black tracking-[-0.045em] lg:text-5xl 2xl:text-6xl">K-Drama Character Matcher</h1>
          <p className="mt-4 text-2xl text-white/60">Take the quiz on your phone</p>
          <p role="status" className="mt-5 text-sm text-violet-200">{status}</p>
        </div>
        <div className="flex shrink-0 items-center gap-5 rounded-2xl border border-white/10 bg-white/[0.035] p-4">
          <div className="rounded-xl bg-white p-3">{playUrl ? <QRCodeSVG value={playUrl} size={180} fgColor="#0b0b0f" bgColor="#ffffff" title="Scan to play K-Drama Character Matcher" /> : <div className="size-[180px]" />}</div>
          <div className="max-w-36"><p className="text-2xl font-bold">Scan to play</p><p className="mt-2 text-base leading-relaxed text-white/50">7 questions.<br />Your big-screen debut.</p></div>
        </div>
      </header>

      {error && <p role="alert" className="mb-6 rounded-2xl border border-amber-400/25 bg-amber-400/10 p-4 text-base text-amber-200">{error}</p>}

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_320px] 2xl:grid-cols-[minmax(0,1fr)_360px]">
        <section aria-labelledby="wall-title">
          <div className="mb-5 flex items-center justify-between"><h2 id="wall-title" className="text-2xl font-bold tracking-tight">The cast so far</h2><span className="text-sm text-white/45">{rows.length} recent matches</span></div>
          {!rows.length && <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-8 text-center"><span className="mb-4 text-5xl" aria-hidden="true">🎬</span><h3 className="text-2xl font-bold">Every story needs a cast.</h3><p className="mt-3 text-lg text-white/55">Scan the code. Find your character. Make your debut.</p></div>}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
            {rows.map((row) => {
              const character = CHARACTERS.find((candidate) => candidate.name === row.character);
              const color = character?.color ?? '#8b5cf6';
              return <article key={row.id} className={`min-w-0 rounded-2xl border border-white/10 border-l-4 bg-white/[0.035] p-4 shadow-lg transition-shadow ${fresh.has(row.id) ? 'motion-safe:animate-pulse ring-2 ring-violet-300/80' : ''}`} style={{ borderLeftColor: color, boxShadow: `0 6px 22px ${color}25` }}>
                <div className="mb-3 flex items-center gap-3">
                  <div aria-hidden="true" className="shrink-0 text-5xl leading-none">{row.emoji}</div>
                  <h3 className="min-w-0 truncate text-xl font-bold" title={row.nickname}>{row.nickname}</h3>
                </div>
                <p className="text-base font-semibold text-violet-200">{row.character}</p>
                <p className="mt-1 text-sm leading-relaxed text-white/50">{row.drama}</p>
              </article>;
            })}
          </div>
        </section>

        <aside aria-labelledby="ranking-title" className="self-start rounded-2xl border border-white/10 bg-white/[0.025] p-6">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-violet-300">The room has a type</p>
          <h2 id="ranking-title" className="text-2xl font-bold">Most matched</h2>
          <p className="mt-2 text-sm text-white/45">Among the latest 20 matches</p>
          <div className="mt-7 space-y-6">
            {ranking.map((character) => <div key={character.name}>
              <div className="mb-2 flex items-center justify-between gap-2 text-base"><span className="font-semibold"><span aria-hidden="true" className="mr-2">{character.emoji}</span>{character.name}</span><span className="font-bold text-white/60">{character.count}</span></div>
              <div className="h-2.5 overflow-hidden rounded-full bg-white/10" role="meter" aria-label={`${character.name} matches`} aria-valuenow={character.count} aria-valuemin={0} aria-valuemax={Math.max(20, character.count)}><div className="h-full rounded-full transition-all duration-700" style={{ width: `${character.count / maxCount * 100}%`, backgroundColor: character.color }} /></div>
            </div>)}
          </div>
        </aside>
      </div>
    </main>
  );
}

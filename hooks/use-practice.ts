import { useEffect, useState, useRef } from 'react';
import { loadProgressBlob, saveProgressBlob } from '@/lib/progress/local-progress';
import { record } from '@/lib/practice/progress';
import type { Report } from '@/lib/practice/runner';
import type { Exercise } from '@/lib/practice/exercises';

export function usePractice(slug: string, spec: Exercise) {
  const [language, setLanguage] = useState<'typescript' | 'javascript'>('typescript');
  const signature =
    language === 'typescript' ? spec.signature : spec.signature.replace(/: *[a-z]+(\[\])*/g, '');
  const starter = 'function ' + signature + ' {\n  // Escreva sua solução aqui\n  \n}';
  const [code, setCode] = useState(starter);
  const [mode, setMode] = useState('Prática');
  const [hint, setHint] = useState(false);
  const [usedHelp, setUsedHelp] = useState(false);
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState<Report>();
  const [practice, setPractice] = useState<ReturnType<typeof record>>();
  const [seconds, setSeconds] = useState(1200);
  const cancel = useRef<() => void>(() => {});
  const storage = 'acite:practice:' + slug + (language === 'typescript' ? '' : ':js');
  const review = !!practice && Date.parse(practice.next) <= Date.now();
  useEffect(() => {
    function restore() {
      const prev = loadProgressBlob().problems[slug]?.practice;
      setPractice(prev);
      try {
        const draft = sessionStorage.getItem(storage);
        setCode(draft && !(prev && Date.parse(prev.next) <= Date.now()) ? draft : starter);
        const day = new Date().toISOString().slice(0, 10);
        setUsedHelp(sessionStorage.getItem('acite:practice:' + slug + ':help') === day);
      } catch {}
    }
    restore();
    return () => cancel.current();
  }, [slug, storage, starter]);
  useEffect(() => {
    if (mode !== 'Entrevista') return;
    const end = Date.now() + 1200000;
    const id = setInterval(() => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setSeconds(left);
      if (!left) clearInterval(id);
    }, 1000);
    return () => clearInterval(id);
  }, [mode]);
  function changeMode(value: string) {
    setMode(value);
    setSeconds(1200);
    setHint(false);
    setReport(undefined);
    if (value === 'Guiado') help();
  }
  function help() {
    setHint(true);
    setUsedHelp(true);
    try {
      sessionStorage.setItem(
        'acite:practice:' + slug + ':help',
        new Date().toISOString().slice(0, 10),
      );
    } catch {}
  }
  function update(text: string) {
    setCode(text);
    setReport(undefined);
    try {
      sessionStorage.setItem(storage, text);
    } catch {}
  }
  function run() {
    if (busy) return;
    setReport(undefined);
    setBusy(true);
    const fail = () => {
      cancel.current();
      setBusy(false);
      setReport({
        passed: 0,
        total: 0,
        error: 'Execução interrompida. Confira a conexão, o tempo e a memória.',
      });
    };
    try {
      const worker = new Worker(new URL('../lib/practice/practice.worker.ts', import.meta.url), {
        type: 'module',
      });
      const timer = setTimeout(fail, 15000);
      cancel.current = () => {
        clearTimeout(timer);
        worker.terminate();
      };
      worker.onerror = fail;
      worker.onmessage = ({ data }: { data: Report }) => {
        cancel.current();
        setBusy(false);
        setReport(data);
        const blob = loadProgressBlob();
        const state = blob.problems[slug] ?? { openedSolutions: [] };
        const next = record(
          state.practice,
          !data.error && data.passed === data.total,
          usedHelp,
          review,
        );
        blob.problems[slug] = { ...state, practice: next };
        setPractice(next);
        saveProgressBlob(blob);
      };
      worker.postMessage({ spec, code, review, language });
    } catch {
      fail();
    }
  }
  return {
    language,
    changeLanguage: (value: typeof language) => {
      setReport(undefined);
      setLanguage(value);
    },
    code,
    update,
    starter,
    practice,
    hint,
    help,
    run,
    busy,
    report,
    mode,
    changeMode,
    review,
    seconds,
    usedHelp,
  };
}

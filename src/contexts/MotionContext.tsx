import { createContext } from 'preact';
import { useContext, useEffect, useState } from 'preact/hooks';

type MotionContextValue = { reduceMotion: boolean };

const MotionContext = createContext<MotionContextValue>({ reduceMotion: false });

const query = () =>
  typeof window !== 'undefined' && window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

/** Follows the OS "reduce motion" setting live. */
export function MotionProvider({ children }: { children: preact.ComponentChildren }) {
  const [reduceMotion, setReduceMotion] = useState<boolean>(() => query()?.matches ?? false);

  useEffect(() => {
    const mq = query();
    if (!mq) return;
    const onChange = () => setReduceMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return <MotionContext.Provider value={{ reduceMotion }}>{children}</MotionContext.Provider>;
}

export const useMotion = () => useContext(MotionContext);

export default MotionContext;

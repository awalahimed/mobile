import { useState, useCallback } from 'react';

const MAX = 3;

export function useCompare() {
  const [compareList, setCompareList] = useState<string[]>([]);

  const toggle = useCallback((id: string) => {
    setCompareList(prev => {
      if (prev.includes(id)) return prev.filter(x => x !== id);
      if (prev.length >= MAX) return prev; // max reached
      return [...prev, id];
    });
  }, []);

  const isInCompare = useCallback((id: string) => compareList.includes(id), [compareList]);
  const clear = useCallback(() => setCompareList([]), []);

  return { compareList, toggle, isInCompare, clear, isFull: compareList.length >= MAX };
}

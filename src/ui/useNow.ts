import { useEffect, useState } from 'react';

export function useNow(active = true): number {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), active ? 1000 : 30_000);
    return () => clearInterval(id);
  }, [active]);
  return now;
}

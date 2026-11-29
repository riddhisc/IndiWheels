import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const KEY = "shortlist-cars";
const noop = () => {};
const Ctx = createContext({ ids: [], has: () => false, toggle: noop, remove: noop, addMany: noop, clear: noop });

const read = () => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
};

export function ShortlistProvider({ children }) {
  const [ids, setIds] = useState(read);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(ids));
    } catch {
      /* storage blocked: the shortlist still works until the tab closes */
    }
  }, [ids]);

  // Keep several open tabs in step.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === KEY) setIds(read());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const toggle = useCallback((id) => setIds((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id])), []);
  const remove = useCallback((id) => setIds((p) => p.filter((x) => x !== id)), []);
  const addMany = useCallback((list) => setIds((p) => [...p, ...list.filter((id) => !p.includes(id))]), []);
  const clear = useCallback(() => setIds([]), []);

  const value = useMemo(
    () => ({ ids, has: (id) => ids.includes(id), toggle, remove, addMany, clear }),
    [ids, toggle, remove, addMany, clear]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useShortlist = () => useContext(Ctx);

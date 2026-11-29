import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export const MAX_COMPARE = 3;
const KEY = "compare-cars";

const noop = () => {};
const Ctx = createContext({ items: [], full: false, has: () => false, toggle: noop, remove: noop, clear: noop, setAll: noop });

const load = () => {
  try {
    const v = JSON.parse(sessionStorage.getItem(KEY));
    return Array.isArray(v) ? v.slice(0, MAX_COMPARE) : [];
  } catch {
    return [];
  }
};

export const carLabel = (car) => `${String(car.brand || "").replace(/ India$/, "")} ${car.model || ""}`.trim();
const toItem = (car) => ({ id: car.id, name: carLabel(car) });

export function CompareProvider({ children }) {
  const [items, setItems] = useState(load);

  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      /* storage unavailable: selection just lives in memory */
    }
  }, [items]);

  const toggle = useCallback((car) => {
    setItems((prev) => {
      if (prev.some((i) => i.id === car.id)) return prev.filter((i) => i.id !== car.id);
      return prev.length >= MAX_COMPARE ? prev : [...prev, toItem(car)];
    });
  }, []);
  const remove = useCallback((id) => setItems((prev) => prev.filter((i) => i.id !== id)), []);
  const clear = useCallback(() => setItems([]), []);
  const setAll = useCallback((cars) => setItems(cars.slice(0, MAX_COMPARE).map(toItem)), []);

  const value = useMemo(
    () => ({
      items,
      full: items.length >= MAX_COMPARE,
      has: (id) => items.some((i) => i.id === id),
      toggle,
      remove,
      clear,
      setAll,
    }),
    [items, toggle, remove, clear, setAll]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useCompare = () => useContext(Ctx);

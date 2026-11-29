import { useCallback, useEffect, useState } from "react";
import { carsService } from "./carsService";

const messageOf = (err) => (err && err.message) || "Something went wrong while loading cars.";

// All cars. `reload` clears the cache and tries again (used by the Retry buttons).
export function useCars() {
  const [state, setState] = useState({ cars: [], loading: true, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null }));
    carsService
      .getCars()
      .then((cars) => !cancelled && setState({ cars, loading: false, error: null }))
      .catch((err) => !cancelled && setState({ cars: [], loading: false, error: messageOf(err) }));
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const reload = useCallback(() => {
    carsService.clearCache();
    setAttempt((a) => a + 1);
  }, []);

  return { ...state, reload };
}

// One car by id. `notFound` is true when the load worked but the car does not exist.
export function useCar(id) {
  const [state, setState] = useState({ car: null, loading: true, error: null, notFound: false });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState({ car: null, loading: true, error: null, notFound: false });
    carsService
      .getCarById(id)
      .then((car) => {
        if (cancelled) return;
        setState(car ? { car, loading: false, error: null, notFound: false } : { car: null, loading: false, error: "Car not found", notFound: true });
      })
      .catch((err) => !cancelled && setState({ car: null, loading: false, error: messageOf(err), notFound: false }));
    return () => {
      cancelled = true;
    };
  }, [id, attempt]);

  const reload = useCallback(() => {
    carsService.clearCache();
    setAttempt((a) => a + 1);
  }, []);

  return { ...state, reload };
}

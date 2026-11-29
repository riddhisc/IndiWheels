// The only place the app loads car data from.
// Default: the static file public/data/cars.json.
// Set VITE_API_URL (see .env.example) to read from a real API instead:
//   GET {VITE_API_URL}/cars        -> [ car, ... ]  (or { "cars": [ ... ] })
//   GET {VITE_API_URL}/cars/:id    -> car           (404 when it does not exist)

export class CarsServiceError extends Error {
  constructor(message, { status } = {}) {
    super(message);
    this.name = "CarsServiceError";
    this.status = status;
  }
}

export function createCarsService({ apiUrl = "", baseUrl = "/", fetchImpl } = {}) {
  const api = String(apiUrl || "").replace(/\/+$/, "");
  let cache = null; // one shared request, so pages do not refetch the same data

  const get = async (url) => {
    try {
      return await (fetchImpl || globalThis.fetch)(url);
    } catch {
      throw new CarsServiceError("Could not reach the server. Check your connection and try again.");
    }
  };

  const readJson = async (res) => {
    try {
      return await res.json();
    } catch {
      throw new CarsServiceError("The car data could not be read.");
    }
  };

  const toList = (data) => {
    const list = Array.isArray(data) ? data : Array.isArray(data?.cars) ? data.cars : null;
    if (!list) throw new CarsServiceError("The car data was not in the expected format.");
    return list.filter((c) => c && typeof c === "object" && c.id != null);
  };

  async function load() {
    const res = await get(api ? `${api}/cars` : `${baseUrl}data/cars.json`);
    if (!res.ok) throw new CarsServiceError(`Failed to fetch car data (${res.status}).`, { status: res.status });
    return toList(await readJson(res));
  }

  function getCars() {
    if (!cache) {
      cache = load().catch((err) => {
        cache = null; // a failed load must not be remembered, or Retry could never work
        throw err;
      });
    }
    return cache;
  }

  async function getCarById(id) {
    if (api && !cache) {
      const res = await get(`${api}/cars/${encodeURIComponent(id)}`);
      if (res.status === 404) return null;
      if (!res.ok) throw new CarsServiceError(`Failed to fetch car (${res.status}).`, { status: res.status });
      const car = await readJson(res);
      return car && typeof car === "object" ? car : null;
    }
    const cars = await getCars();
    return cars.find((c) => String(c.id) === String(id)) || null;
  }

  return { getCars, getCarById, clearCache: () => { cache = null; } };
}

export const carsService = createCarsService({
  apiUrl: import.meta.env?.VITE_API_URL,
  baseUrl: import.meta.env?.BASE_URL ?? "/",
});

import { describe, it, expect, vi } from "vitest";
import { createCarsService, CarsServiceError } from "./carsService";

const CARS = [
  { id: "A", brand: "X", model: "One" },
  { id: "B", brand: "Y", model: "Two" },
];
const ok = (data, status = 200) => ({ ok: status < 400, status, json: async () => data });

describe("static file mode (no API URL)", () => {
  it("reads data/cars.json under the site base path", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(ok(CARS));
    const svc = createCarsService({ baseUrl: "/IndiWheels/", fetchImpl });
    expect(await svc.getCars()).toEqual(CARS);
    expect(fetchImpl).toHaveBeenCalledWith("/IndiWheels/data/cars.json");
  });

  it("shares one request between callers", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(ok(CARS));
    const svc = createCarsService({ fetchImpl });
    await Promise.all([svc.getCars(), svc.getCars(), svc.getCarById("A")]);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it("finds a car by id (as text or number) and returns null when missing", async () => {
    const svc = createCarsService({ fetchImpl: vi.fn().mockResolvedValue(ok(CARS)) });
    expect((await svc.getCarById("B")).model).toBe("Two");
    expect(await svc.getCarById("nope")).toBeNull();
  });

  it("drops entries without an id and accepts { cars: [...] }", async () => {
    const svc = createCarsService({ fetchImpl: vi.fn().mockResolvedValue(ok({ cars: [...CARS, { model: "no id" }, null] })) });
    expect(await svc.getCars()).toEqual(CARS);
  });
});

describe("errors and retry", () => {
  it("throws a clear error for a failed response, and a retry can succeed", async () => {
    const fetchImpl = vi.fn().mockResolvedValueOnce(ok({}, 500)).mockResolvedValueOnce(ok(CARS));
    const svc = createCarsService({ fetchImpl });
    await expect(svc.getCars()).rejects.toBeInstanceOf(CarsServiceError);
    expect(await svc.getCars()).toEqual(CARS); // the failure was not cached
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });

  it("explains a network failure", async () => {
    const svc = createCarsService({ fetchImpl: vi.fn().mockRejectedValue(new TypeError("fetch failed")) });
    await expect(svc.getCars()).rejects.toThrow(/reach the server/i);
  });

  it("rejects data that is not a list", async () => {
    const svc = createCarsService({ fetchImpl: vi.fn().mockResolvedValue(ok({ hello: "world" })) });
    await expect(svc.getCars()).rejects.toThrow(/expected format/i);
  });

  it("clearCache forces a fresh request", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(ok(CARS));
    const svc = createCarsService({ fetchImpl });
    await svc.getCars();
    svc.clearCache();
    await svc.getCars();
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });
});

describe("API mode (VITE_API_URL set)", () => {
  it("lists cars from {api}/cars and ignores a trailing slash", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(ok(CARS));
    const svc = createCarsService({ apiUrl: "https://api.example.com/v1/", fetchImpl });
    await svc.getCars();
    expect(fetchImpl).toHaveBeenCalledWith("https://api.example.com/v1/cars");
  });

  it("fetches a single car from {api}/cars/:id, and returns null on 404", async () => {
    const fetchImpl = vi.fn().mockResolvedValueOnce(ok(CARS[0])).mockResolvedValueOnce(ok({}, 404));
    const svc = createCarsService({ apiUrl: "https://api.example.com", fetchImpl });
    expect(await svc.getCarById("A")).toEqual(CARS[0]);
    expect(fetchImpl).toHaveBeenCalledWith("https://api.example.com/cars/A");
    expect(await svc.getCarById("missing")).toBeNull();
  });
});

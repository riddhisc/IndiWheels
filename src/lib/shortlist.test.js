import { describe, it, expect } from "vitest";
import { parseIds, buildShareUrl } from "./shortlist";
import { buildGarageQuery, sortCars, validSort } from "./garageQuery";

describe("parseIds", () => {
  it("trims, drops empties and removes duplicates", () => {
    expect(parseIds(" a, b ,,a,c ")).toEqual(["a", "b", "c"]);
  });
  it("handles empty input and caps the length", () => {
    expect(parseIds("")).toEqual([]);
    expect(parseIds(null)).toEqual([]);
    expect(parseIds("a,b,c,d", 2)).toEqual(["a", "b"]);
  });
});

describe("buildShareUrl", () => {
  it("builds a link under the site base path", () => {
    expect(buildShareUrl("https://x.github.io", "/IndiWheels/", ["HY-CRETA", "TA-NEXON"])).toBe(
      "https://x.github.io/IndiWheels/shortlist?cars=HY-CRETA,TA-NEXON"
    );
  });
});

describe("buildGarageQuery", () => {
  const base = { q: "", brand: "All", fuel: "All", body: "All", maxPrice: 100, defaultMaxPrice: 100, sort: "default" };
  it("is empty when everything is default", () => {
    expect(buildGarageQuery(base).toString()).toBe("");
  });
  it("includes only the non-default filters", () => {
    const qs = buildGarageQuery({ ...base, q: "creta", brand: "Hyundai India", maxPrice: 50, sort: "price-asc" });
    expect(qs.get("q")).toBe("creta");
    expect(qs.get("brand")).toBe("Hyundai India");
    expect(qs.get("max")).toBe("50");
    expect(qs.get("sort")).toBe("price-asc");
    expect(qs.has("fuel")).toBe(false);
  });
});

describe("sortCars", () => {
  const cars = [
    { brand: "B", model: "x", price: 30 },
    { brand: "A", model: "y", price: 10 },
    { brand: "C", model: "z", price: 20 },
  ];
  it("sorts by price and name without changing the original array", () => {
    expect(sortCars(cars, "price-asc").map((c) => c.price)).toEqual([10, 20, 30]);
    expect(sortCars(cars, "price-desc").map((c) => c.price)).toEqual([30, 20, 10]);
    expect(sortCars(cars, "name").map((c) => c.brand)).toEqual(["A", "B", "C"]);
    expect(cars[0].price).toBe(30);
  });
  it("keeps the original order by default and rejects unknown sort values", () => {
    expect(sortCars(cars, "default").map((c) => c.price)).toEqual([30, 10, 20]);
    expect(validSort("nonsense")).toBe("default");
    expect(validSort("name")).toBe("name");
  });
});

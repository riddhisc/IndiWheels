import { describe, it, expect } from "vitest";
import { filterCars } from "./garageQuery";

const cars = [
  { id: "1", brand: "Hyundai India", model: "Creta", fuelType: "Petrol", bodyType: "SUV", price: 1000000 },
  { id: "2", brand: "Tata Motors", model: "Nexon", fuelType: "Diesel", bodyType: "SUV", price: 800000 },
  { id: "3", brand: "Maruti Suzuki", model: "Swift", fuelType: "Petrol", bodyType: "Hatchback", price: 600000 },
  { id: "4", brand: "Maruti Suzuki", model: "Mystery", fuelType: "Petrol", bodyType: "Sedan", price: null },
];
const ids = (list) => list.map((c) => c.id);

describe("filterCars", () => {
  it("returns everything with no filters", () => {
    expect(filterCars(cars)).toHaveLength(4);
  });
  it("matches text against model or brand, ignoring case and spaces around it", () => {
    expect(ids(filterCars(cars, { q: "  CRE " }))).toEqual(["1"]);
    expect(ids(filterCars(cars, { q: "maruti" }))).toEqual(["3", "4"]);
  });
  it("filters by brand, fuel and body type together", () => {
    expect(ids(filterCars(cars, { fuel: "Petrol", body: "SUV" }))).toEqual(["1"]);
    expect(ids(filterCars(cars, { brand: "Tata Motors" }))).toEqual(["2"]);
  });
  it("treats price as a ceiling and never hides cars without a price", () => {
    expect(ids(filterCars(cars, { maxPrice: 700000 }))).toEqual(["3", "4"]);
  });
  it("returns an empty list when nothing matches", () => {
    expect(filterCars(cars, { q: "zzz" })).toEqual([]);
  });
});

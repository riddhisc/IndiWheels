// Garage filters <-> URL query string, plus sorting. Pure functions.

export const SORTS = {
  default: "Featured",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  name: "Name: A to Z",
};

export const validSort = (value) => (Object.prototype.hasOwnProperty.call(SORTS, value) ? value : "default");

// Only non-default values go in the URL, so a clean Garage keeps a clean address.
export function buildGarageQuery({ q, brand, fuel, body, maxPrice, defaultMaxPrice, sort }) {
  const p = new URLSearchParams();
  if (q) p.set("q", q);
  if (brand && brand !== "All") p.set("brand", brand);
  if (fuel && fuel !== "All") p.set("fuel", fuel);
  if (body && body !== "All") p.set("body", body);
  if (maxPrice < defaultMaxPrice) p.set("max", String(maxPrice));
  if (sort && sort !== "default") p.set("sort", sort);
  return p;
}

export function sortCars(cars, sort) {
  const list = [...cars];
  const name = (c) => `${c.brand} ${c.model}`;
  if (sort === "price-asc") return list.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") return list.sort((a, b) => b.price - a.price);
  if (sort === "name") return list.sort((a, b) => name(a).localeCompare(name(b)));
  return list;
}

// Same rules the Garage used inline: text matches model or brand, price is a ceiling.
// A car with no price is never hidden by the price slider.
export function filterCars(cars, { q = "", brand = "All", fuel = "All", body = "All", maxPrice = Infinity } = {}) {
  const needle = q.trim().toLowerCase();
  return cars.filter((car) => {
    const textMatch =
      needle === "" ||
      String(car.model || "").toLowerCase().includes(needle) ||
      String(car.brand || "").toLowerCase().includes(needle);
    const brandMatch = brand === "All" || car.brand === brand;
    const fuelMatch = fuel === "All" || car.fuelType === fuel;
    const bodyMatch = body === "All" || car.bodyType === body;
    const priceMatch = Number.isFinite(car.price) ? car.price <= maxPrice : true;
    return textMatch && brandMatch && fuelMatch && bodyMatch && priceMatch;
  });
}

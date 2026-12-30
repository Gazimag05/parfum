import assert from "node:assert/strict";
import { test } from "node:test";
import {
  displayName,
  readTitle,
  sizeOf,
  toNumber,
  volumesIn,
  withEveryUnit,
  withoutPrice,
} from "./dist/index.js";

test("reads volume, concentration and tester", () => {
  assert.deepEqual(
    readTitle("Tom Ford Lost Cherry Eau de Parfum 50 ml tester"),
    {
      name: "tom ford lost cherry",
      conc: "EDP",
      tester: true,
      kind: "perfume",
      volumes: [50],
    },
  );
});

test("converts US fluid ounces to millilitres", () => {
  assert.deepEqual(volumesIn("Dior Sauvage EDT 3.4 fl oz"), [100.55]);
});

test("reads Cyrillic titles", () => {
  const facts = readTitle("Tom Ford Lost Cherry EDP 5 мл отливант");
  assert.equal(facts.name, "tom ford lost cherry");
  assert.deepEqual(facts.volumes, [5]);
});

test("tells sets and other goods from perfume", () => {
  assert.equal(readTitle("Montale gift set 3x20 ml").kind, "set");
  assert.equal(readTitle("Dior Sauvage deodorant 150 ml").kind, "other");
});

test("makes a clean display name without the price", () => {
  assert.equal(
    displayName("Creed Aventus EDP 100ml - €249,00"),
    "Creed Aventus",
  );
  assert.equal(
    withoutPrice("Creed Aventus EDP 100ml - €249,00"),
    "Creed Aventus EDP 100ml",
  );
});

test("reads grouped and decimal prices, and refuses malformed ones", () => {
  assert.equal(toNumber("1.299,00"), 1299);
  assert.equal(toNumber("1,299.00"), 1299);
  assert.ok(Number.isNaN(toNumber("1,2,3")));
});

test("reads grams only when asked", () => {
  assert.deepEqual(volumesIn("cream 50 g"), []);
  const [code] = withEveryUnit(() => volumesIn("cream 50 g"));
  assert.deepEqual(sizeOf(code), { n: 50, unit: "g" });
});

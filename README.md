# perfume-title-parser

Turns a perfume shop's product title into structured data: volume,
concentration, tester flag, product kind and a clean display name.

Shops write the same perfume in many ways. This library makes those titles
easier to compare. It is written in TypeScript, has no runtime dependencies,
and reads titles in Latin and Cyrillic script. It was extracted from a
perfume price comparison app.

## Install

Requires Node.js 20 or later. The package is not on npm. Download this
repository, then run in its folder:

```sh
npm install
npm test
```

## Example

```js
import { displayName, readTitle } from "./dist/index.js";

readTitle("Tom Ford Lost Cherry Eau de Parfum 50 ml tester");
// {
//   name: "tom ford lost cherry",
//   conc: "EDP",
//   tester: true,
//   kind: "perfume",
//   volumes: [50]
// }

displayName("Creed Aventus EDP 100ml - €249,00");
// "Creed Aventus"
```

## Functions

| Function | What it does |
|---|---|
| `readTitle(title, hint?)` | Reads all facts from a title |
| `displayName(title)` | Returns a short name for display |
| `volumesIn(text)` | Lists volumes in millilitres; converts US fluid ounces |
| `withoutPrice(title)` | Removes a trailing price |
| `toNumber(text)` | Reads `1,299.00` and `1.299,00`; returns `NaN` for malformed input |
| `withEveryUnit(fn)` | Also reads grams and pieces while the synchronous `fn` runs |
| `sizeOf(code)` | Splits a size code into a number and a unit |

## Limits

- Rules are based on patterns, so unusual titles can be misread.
- `readTitle` does not remove a trailing price. Call `withoutPrice` first.
- For a pack such as `3x20 ml`, `volumes` holds the size of one bottle.
- Product words are recognised mainly in English and Russian.

If a title is read incorrectly, please open an issue with its full text.

## License

MIT

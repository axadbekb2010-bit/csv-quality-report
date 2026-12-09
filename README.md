# csv-quality-report

Profile CSV data and report malformed rows, missing cells, and duplicate headers.

Check an exported spreadsheet before importing it into a database.

## Run

Requires Node.js 22 or newer. No dependencies, installation, account, or network access required.

```sh
node cli.mjs example.json
# Or pipe a JSON request to stdin:
node cli.mjs < example.json
node --test
```

## Input

Object with text (CSV string) and optional delimiter (one character, default comma).

```json
{
  "text": "name,age\nAli,12\nVali,\nX"
}
```

## Output

```json
{
  "headers": [
    "name",
    "age"
  ],
  "rows": 3,
  "duplicateHeaders": [],
  "emptyCells": [
    0,
    2
  ],
  "issues": [
    {
      "row": 4,
      "expected": 2,
      "actual": 1
    }
  ]
}
```

Headers, row count, empty-cell counts, and row-width issues. Row numbers include the header.

## Library

```js
import { run } from './index.mjs';
const result = await run({"text":"name,age\nAli,12\nVali,\nX"});
```

The CLI accepts a UTF-8 JSON file path as its only argument, or reads JSON from standard input. It writes JSON to stdout. Invalid input produces an error on stderr and exit code 1. It does not modify input files.

## Scope and limits

RFC-style quoted fields and embedded newlines are supported. Whitespace is preserved. The entire file is processed in memory.

Version 0.1.0 is an initial implementation. Review results before using them in a production workflow.

## Development

Run `node --test` after changes. Tests cover examples, edge cases, invalid input, and the CLI protocol. Contributions should include a reproducible example and a regression test.

## License

MIT. See [LICENSE](LICENSE).

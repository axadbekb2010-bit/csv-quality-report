/** Profile CSV data and report malformed rows, missing cells, and duplicate headers. */
export const run = ({ text, delimiter = "," }) => {
  if (
    typeof text !== "string" ||
    typeof delimiter !== "string" ||
    delimiter.length !== 1 ||
    /["\r\n]/.test(delimiter)
  )
    throw Error("Invalid CSV input");
  const rows = [];
  let row = [],
    cell = "",
    quoted = false,
    closed = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          quoted = false;
          closed = true;
        }
      } else cell += c;
    } else if (c === delimiter) {
      row.push(cell);
      cell = "";
      closed = false;
    } else if (c === "\r" || c === "\n") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
      closed = false;
    } else if (c === '"' && cell === "" && !closed) quoted = true;
    else {
      if (closed || c === '"') throw Error("Unexpected character near quote");
      cell += c;
    }
  }
  if (quoted) throw Error("Unclosed quote");
  if (cell !== "" || row.length || closed) {
    row.push(cell);
    rows.push(row);
  }
  const headers = rows.shift() || [];
  return {
    headers,
    rows: rows.length,
    duplicateHeaders: headers.filter((h, i) => headers.indexOf(h) !== i),
    emptyCells: headers.map(
      (_, i) => rows.filter((r) => r[i] === "" || r[i] === undefined).length,
    ),
    issues: rows.flatMap((r, i) =>
      r.length === headers.length
        ? []
        : [{ row: i + 2, expected: headers.length, actual: r.length }],
    ),
  };
};

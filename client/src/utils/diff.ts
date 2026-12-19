export function normalizeOutput(text: string): string {
  return text
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .trimEnd();
}

export function compareOutputs(
  expected: string,
  actual: string,
  numericTolerance?: number
): boolean {
  const normExp = normalizeOutput(expected);
  const normAct = normalizeOutput(actual);
  if (normExp === normAct) return true;

  if (numericTolerance && numericTolerance > 0) {
    const expTokens = normExp.split(/\s+/);
    const actTokens = normAct.split(/\s+/);
    if (expTokens.length !== actTokens.length) return false;
    return expTokens.every((eTok, idx) => {
      const aTok = actTokens[idx];
      if (eTok === aTok) return true;
      const eNum = Number(eTok);
      const aNum = Number(aTok);
      if (!Number.isNaN(eNum) && !Number.isNaN(aNum)) {
        return Math.abs(eNum - aNum) <= numericTolerance;
      }
      return false;
    });
  }

  return false;
}

export interface DiffLine {
  lineNumber: number;
  expected: string;
  actual: string;
  match: boolean;
}

export function buildLineDiff(expected: string, actual: string): DiffLine[] {
  const expLines = normalizeOutput(expected).split('\n');
  const actLines = normalizeOutput(actual).split('\n');
  const maxLen = Math.max(expLines.length, actLines.length);
  const rows: DiffLine[] = [];

  for (let i = 0; i < maxLen; i++) {
    const e = expLines[i] ?? '';
    const a = actLines[i] ?? '';
    rows.push({
      lineNumber: i + 1,
      expected: e,
      actual: a,
      match: e === a,
    });
  }
  return rows;
}

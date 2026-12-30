export type Sample = {
  signs: Readonly<Record<string, number>>;
  right: boolean;
};
export type Weights = { base: number } & Record<string, number>;

export const ridge = 1;
export const fewest = 20;
const steps = 50;
const close = 1e-10;

const solved = (matrix: number[][], target: number[]): number[] => {
  const size = target.length;
  const rows = matrix.map((row, index) => [...row, target[index] ?? 0]);
  const at = (row: number, column: number): number => rows[row]?.[column] ?? 0;
  for (let pivot = 0; pivot < size; pivot += 1) {
    for (let row = 0; row < size; row += 1) {
      if (row === pivot) {
        continue;
      }
      const factor = at(row, pivot) / at(pivot, pivot);
      rows[row] = (rows[row] ?? []).map(
        (value, column) => value - factor * at(pivot, column),
      );
    }
  }
  return rows.map((_, row) => at(row, size) / at(row, row));
};

export const earned = (
  samples: readonly Sample[],
  signs: readonly string[],
): string[] =>
  signs.filter((sign) => {
    const behind = samples.filter((sample) => (sample.signs[sign] ?? 0) !== 0);
    const right = behind.filter((sample) => sample.right).length;
    return right >= fewest && behind.length - right >= fewest;
  });

export const fitted = (
  samples: readonly Sample[],
  signs: readonly string[],
): Weights => {
  const kept = earned(samples, signs);
  const rows = samples.map((sample) => [
    1,
    ...kept.map((sign) => sample.signs[sign] ?? 0),
  ]);
  const size = kept.length + 1;
  let weights = new Array<number>(size).fill(0);
  for (let step = 0; step < steps; step += 1) {
    const gradient = new Array<number>(size).fill(0);
    const curve = Array.from({ length: size }, () =>
      new Array<number>(size).fill(0),
    );
    rows.forEach((row, index) => {
      const sum = row.reduce(
        (total, value, column) => total + value * (weights[column] ?? 0),
        0,
      );
      const likely = 1 / (1 + Math.exp(-sum));
      const missed = (samples[index]?.right === true ? 1 : 0) - likely;
      const spread = likely * (1 - likely);
      for (let one = 0; one < size; one += 1) {
        const value = row[one] ?? 0;
        if (value === 0) {
          continue;
        }
        gradient[one] = (gradient[one] ?? 0) + value * missed;
        const line = curve[one] ?? [];
        for (let other = 0; other < size; other += 1) {
          line[other] = (line[other] ?? 0) + value * (row[other] ?? 0) * spread;
        }
      }
    });
    const alone = 1 / (1 + Math.exp(-(weights[0] ?? 0)));
    gradient[0] = (gradient[0] ?? 0) + 1 - 2 * alone;
    const first = curve[0] ?? [];
    first[0] = (first[0] ?? 0) + 2 * alone * (1 - alone);
    for (let one = 1; one < size; one += 1) {
      gradient[one] = (gradient[one] ?? 0) - ridge * (weights[one] ?? 0);
      const line = curve[one] ?? [];
      line[one] = (line[one] ?? 0) + ridge;
    }
    const move = solved(curve, gradient);
    weights = weights.map((weight, index) => weight + (move[index] ?? 0));
    if (Math.max(...move.map(Math.abs)) < close) {
      break;
    }
  }
  return {
    base: weights[0] ?? 0,
    ...Object.fromEntries(
      kept.map((sign, index) => [sign, weights[index + 1] ?? 0]),
    ),
  };
};

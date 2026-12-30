const at = (values: number[], index: number): number => values[index] ?? 0;

export const assignment = (cost: number[][]): number[] => {
  const size = cost.length;
  const u = new Array<number>(size + 1).fill(0);
  const v = new Array<number>(size + 1).fill(0);
  const owner = new Array<number>(size + 1).fill(0);
  const way = new Array<number>(size + 1).fill(0);
  for (let row = 1; row <= size; row += 1) {
    owner[0] = row;
    let column = 0;
    const least = new Array<number>(size + 1).fill(Number.POSITIVE_INFINITY);
    const used = new Array<boolean>(size + 1).fill(false);
    do {
      used[column] = true;
      const current = at(owner, column);
      let delta = Number.POSITIVE_INFINITY;
      let next = 0;
      for (let other = 1; other <= size; other += 1) {
        if (used[other]) {
          continue;
        }
        const reduced =
          (cost[current - 1]?.[other - 1] ?? 0) - at(u, current) - at(v, other);
        if (reduced < at(least, other)) {
          least[other] = reduced;
          way[other] = column;
        }
        if (at(least, other) < delta) {
          delta = at(least, other);
          next = other;
        }
      }
      for (let other = 0; other <= size; other += 1) {
        if (used[other]) {
          const holder = at(owner, other);
          u[holder] = at(u, holder) + delta;
          v[other] = at(v, other) - delta;
        } else {
          least[other] = at(least, other) - delta;
        }
      }
      column = next;
    } while (at(owner, column) !== 0);
    do {
      const previous = at(way, column);
      owner[column] = at(owner, previous);
      column = previous;
    } while (column !== 0);
  }
  const match = new Array<number>(size).fill(-1);
  for (let column = 1; column <= size; column += 1) {
    const holder = at(owner, column);
    if (holder !== 0) {
      match[holder - 1] = column - 1;
    }
  }
  return match;
};

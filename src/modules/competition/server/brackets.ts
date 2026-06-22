export type BracketRound =
  | "R32"
  | "R16"
  | "QUARTERFINAL"
  | "SEMIFINAL"
  | "FINAL";

export type BracketMatchSlot = {
  round: BracketRound;
  bracketPos: number;
  teamAId?: string;
  teamBId?: string;
};

function nextPow2(n: number) {
  let p = 1;
  while (p < n) p *= 2;
  return p;
}

export function generateSingleEliminationBracket(teamIds: string[]) {
  const n = teamIds.length;
  const size = Math.max(4, nextPow2(n));
  const byes = size - n;

  // En un producto real: seeding, evitar cruces, etc.
  const padded = [...teamIds, ...Array(byes).fill(undefined)];

  const rounds: BracketMatchSlot[] = [];

  const roundOrder: BracketRound[] = (() => {
    if (size === 4) return ["SEMIFINAL", "FINAL"];
    if (size === 8) return ["QUARTERFINAL", "SEMIFINAL", "FINAL"];
    if (size === 16) return ["R16", "QUARTERFINAL", "SEMIFINAL", "FINAL"];
    return ["R32", "R16", "QUARTERFINAL", "SEMIFINAL", "FINAL"];
  })();

  // Primera ronda: emparejar secuencialmente (placeholder)
  const firstRound = roundOrder[0];
  for (let i = 0; i < size / 2; i++) {
    rounds.push({
      round: firstRound,
      bracketPos: i + 1,
      teamAId: padded[i * 2],
      teamBId: padded[i * 2 + 1],
    });
  }

  // Rondas siguientes como “slots” sin equipos aún (ganadores previos)
  for (let ri = 1; ri < roundOrder.length; ri++) {
    const r = roundOrder[ri];
    const matches = size / Math.pow(2, ri + 1);
    for (let i = 0; i < matches; i++) {
      rounds.push({ round: r, bracketPos: i + 1 });
    }
  }

  return { size, rounds, firstRound, roundOrder };
}


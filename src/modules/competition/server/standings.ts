export type StandingRow = {
  teamId: string;
  played: number;
  wins: number;
  losses: number;
  setsWon: number;
  setsLost: number;
  gamesWon: number;
  gamesLost: number;
};

export function compareStandings(a: StandingRow, b: StandingRow) {
  // 1) Partidos ganados
  if (a.wins !== b.wins) return b.wins - a.wins;
  // 2) Diferencia de sets
  const sdA = a.setsWon - a.setsLost;
  const sdB = b.setsWon - b.setsLost;
  if (sdA !== sdB) return sdB - sdA;
  // 3) Diferencia de juegos
  const gdA = a.gamesWon - a.gamesLost;
  const gdB = b.gamesWon - b.gamesLost;
  if (gdA !== gdB) return gdB - gdA;

  // 4) Enfrentamiento directo se resuelve fuera (requiere acceso al set de partidos)
  return 0;
}


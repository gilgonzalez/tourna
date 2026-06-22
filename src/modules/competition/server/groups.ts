export type RoundRobinMatch = {
  teamAId: string;
  teamBId: string;
};

export function generateRoundRobinMatches(teamIds: string[]) {
  const matches: RoundRobinMatch[] = [];
  for (let i = 0; i < teamIds.length; i++) {
    for (let j = i + 1; j < teamIds.length; j++) {
      matches.push({ teamAId: teamIds[i], teamBId: teamIds[j] });
    }
  }
  return matches;
}


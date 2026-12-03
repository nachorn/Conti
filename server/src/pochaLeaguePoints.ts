export interface PochaLeaguePoints { numerator: bigint; denominator: bigint }

export const ZERO_POCHA_LEAGUE_POINTS: PochaLeaguePoints = Object.freeze({ numerator: 0n, denominator: 1n })

function gcd(a: bigint, b: bigint): bigint {
  while (b !== 0n) [a, b] = [b, a % b]
  return a
}

/** Tie groups receive the average of their occupied positions and share the same margin. */
export function pochaMatchPoints(scores: readonly number[]): Map<number, PochaLeaguePoints> {
  const ordered = [...scores].sort((a, b) => b - a)
  const range = BigInt(ordered[0]) - BigInt(ordered[ordered.length - 1])
  const scale = range || 1n
  const denominator = 4n * scale
  const awards = new Map<number, PochaLeaguePoints>()

  for (let start = 0; start < ordered.length;) {
    const score = ordered[start]
    let end = start + 1
    while (ordered[end] === score) end++

    const firstPlacePoints = ordered.length - start
    const lastPlacePoints = ordered.length - end + 1
    const twiceBaseWithWin = firstPlacePoints + lastPlacePoints + (start === 0 ? 2 : 0)
    const above = start === 0 ? 0n : BigInt(ordered[start - 1]) - BigInt(score)
    const below = end === ordered.length ? 0n : BigInt(score) - BigInt(ordered[end])
    const numerator = 2n * scale * BigInt(twiceBaseWithWin) + below - above
    const divisor = gcd(numerator, denominator)
    awards.set(score, { numerator: numerator / divisor, denominator: denominator / divisor })
    start = end
  }
  return awards
}

/** Keep exact sums for tied totals. Cancel common factors before multiplying. */
export function addPochaLeaguePoints(total: PochaLeaguePoints, award: PochaLeaguePoints): PochaLeaguePoints {
  const shared = gcd(total.denominator, award.denominator)
  const factor = award.denominator / shared
  const numerator = total.numerator * factor + award.numerator * (total.denominator / shared)
  const divisor = gcd(numerator, shared)
  return { numerator: numerator / divisor, denominator: total.denominator * factor / divisor }
}

export function comparePochaLeaguePoints(a: PochaLeaguePoints, b: PochaLeaguePoints): number {
  const difference = a.numerator * b.denominator - b.numerator * a.denominator
  return difference < 0n ? -1 : difference > 0n ? 1 : 0
}

export function displayPochaLeaguePoints({ numerator, denominator }: PochaLeaguePoints): number {
  return Number((numerator * 1000n + denominator / 2n) / denominator) / 1000
}

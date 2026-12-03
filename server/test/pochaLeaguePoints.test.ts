import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildLeagueTable, type StoredLeague } from '../src/leagues.js'
import type { DurableGameResult } from '../src/personalStats.js'
import { displayPochaLeaguePoints, pochaMatchPoints } from '../src/pochaLeaguePoints.js'

function league(memberCount: number): StoredLeague {
  return { id: 'pocha', name: 'Liga de prueba', gameType: 'pocha', ownerAccountId: 'account-0', inviteCode: '012345ABCD',
    createdAt: 0, closedAt: null, minGames: 5, ratingVersion: 1,
    members: Array.from({ length: memberCount }, (_, i) => ({ id: `member-${i}`, accountId: `account-${i}`, name: `Jugador ${i}`, joinedAt: 0 })) }
}

function game(index: number, scores: Record<number, number>): DurableGameResult {
  const players = Object.entries(scores).map(([i, score]) => ({ accountId: `account-${i}`, name: `Jugador ${i}`, score,
    position: 1 + Object.values(scores).filter(other => other > score).length }))
  return { id: `game-${index}`, leagueId: 'pocha', gameType: 'pocha', startedAt: index, finishedAt: index + 1, players }
}

test('Pocha awards the average occupied places, the distinct-neighbor margin and every top-score bonus', () => {
  const display = (scores: number[]) => [...pochaMatchPoints(scores)].map(([score, points]) => [score, displayPochaLeaguePoints(points)])
  assert.deepEqual(display([0, 100, 80]), [[100, 4.05], [80, 2.15], [0, 0.8]])
  assert.deepEqual(display([-5, 15, -5, 15, 10]), [[15, 5.563], [10, 3.125], [-5, 1.313]])
  assert.deepEqual(display([0, 0, 0, 0]), [[0, 3.5]])
  assert.deepEqual(display([Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER]), [[Number.MAX_SAFE_INTEGER, 3.25], [Number.MIN_SAFE_INTEGER, 0.75]])
})

test('replaying the eight reference scorecards reproduces the agreed standings', () => {
  // Each scorecard has been translated and scaled without changing the normalized margins.
  const results = [
    game(1, { 5: 6, 4: -10, 0: -28, 3: -54, 2: -68 }),
    game(2, { 3: 546, 4: 521, 1: 511, 0: 441, 2: 236 }),
    game(3, { 2: 131, 1: 89, 5: -94, 3: -106, 0: -163 }),
    game(4, { 1: 52, 4: 42, 2: 40, 3: -6, 6: -6 }),
    game(5, { 0: 276, 4: 270, 1: 231, 3: 204, 2: 111 }),
    game(6, { 0: 256, 5: 166, 1: 31 }),
    game(7, { 0: 26, 2: -142, 3: -166, 1: -182 }),
    game(8, { 0: 230, 2: 188, 5: -8, 1: -50, 3: -64, 4: -71 }),
  ]
  const stored = JSON.stringify(results)
  const table = buildLeagueTable(league(8), results.toReversed())
  assert.equal(table.gameCount, 8)
  assert.deepEqual(table.standings.map(row => [row.rank, row.rating, row.played, row.wins]), [
    [1, 28.433, 7, 4], [2, 21.001, 7, 1], [3, 19.827, 7, 1], [4, 17.404, 7, 1],
    [5, 17.004, 5, 0], [6, 14.831, 4, 1], [7, 1.302, 1, 0], [null, 0, 0, 0],
  ])
  assert.equal(table.receipts.get('game-4')!.get('account-6')!.change, 1.302)
  assert.equal(table.recentGames.find(result => result.id === 'game-4')!.players.find(player => player.memberId === 'member-6')!.leaguePoints, 1.302)
  assert.equal(table.receipts.get('game-8')!.get('account-0')!.after, 28.433)
  assert.equal(JSON.stringify(results), stored)
})

test('overall rank uses exact totals even when the displayed numbers are identical', () => {
  const first = game(1, { 0: 10000, 1: 5000, 2: 0 })
  const narrow = game(2, { 0: 4999, 1: 10000, 2: 0 })
  const equal = game(2, { 0: 5000, 1: 10000, 2: 0 })
  const leaders = (second: DurableGameResult) => buildLeagueTable(league(3), [first, second]).standings.slice(0, 2).map(row => [row.memberId, row.rank, row.rating])
  assert.deepEqual(leaders(narrow), [['member-1', 1, 6.125], ['member-0', 2, 6.125]])
  assert.deepEqual(leaders(equal), [['member-0', 1, 6.125], ['member-1', 1, 6.125]])
})

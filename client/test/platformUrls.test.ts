import assert from 'node:assert/strict'
import test from 'node:test'
import { cardGameForPage, previousGamesHref, publicPageCanonical, publicPageDescription } from '../src/lib/platform.ts'

test('explicit card-game routes keep their game and canonical on every public host', () => {
  for (const hostname of ['nrnplay.com', 'www.nrnplay.com', 'conti.nrnplay.com', 'pocha.nrnplay.com', 'conti-six.vercel.app']) {
    for (const [path, game, canonical] of [
      ['/conti', 'continental', 'https://conti.nrnplay.com/'],
      ['/pocha', 'pocha', 'https://pocha.nrnplay.com/'],
    ] as const) {
      for (const pathname of [path, `${path}/`]) {
        assert.equal(cardGameForPage(hostname, pathname), game, `${hostname}${pathname}`)
        assert.equal(publicPageCanonical(hostname, pathname, true), canonical, `${hostname}${pathname}`)
        assert.equal(publicPageCanonical(hostname, pathname, false), `https://nrnplay.com${path}`, `${hostname}${pathname} before subdomain activation`)
      }
    }
  }
})

test('catalog and game roots use the same canonical destinations as their explicit routes', () => {
  for (const hostname of ['nrnplay.com', 'www.nrnplay.com', 'conti-six.vercel.app']) {
    assert.equal(cardGameForPage(hostname, '/'), null)
    assert.equal(publicPageCanonical(hostname, '/', true), 'https://nrnplay.com/')
  }
  for (const [hostname, game, path] of [
    ['conti.nrnplay.com', 'continental', '/conti'],
    ['pocha.nrnplay.com', 'pocha', '/pocha'],
  ] as const) {
    assert.equal(cardGameForPage(hostname, '/'), game)
    assert.equal(publicPageCanonical(hostname, '/', true), `https://${hostname}/`)
    assert.equal(publicPageCanonical(hostname, '/', false), `https://nrnplay.com${path}`)
  }
  assert.equal(cardGameForPage('CONTI.NRNPLAY.COM', '/pocha'), 'pocha')
})

test('previous-game recovery follows the displayed game while preserving older storage origins', () => {
  for (const hostname of ['conti.nrnplay.com', 'pocha.nrnplay.com']) {
    assert.equal(previousGamesHref(hostname, 'pocha'), 'https://nrnplay.com/pocha')
    assert.equal(previousGamesHref(hostname, 'continental'), 'https://nrnplay.com/conti')
  }
  for (const hostname of ['nrnplay.com', 'www.nrnplay.com']) {
    for (const game of ['pocha', 'continental', null] as const) {
      assert.equal(previousGamesHref(hostname, game), 'https://conti-six.vercel.app/')
    }
  }
  assert.equal(previousGamesHref('conti-six.vercel.app', 'pocha'), null, 'the legacy origin keeps its own saves instead of forwarding recovery')
  assert.equal(previousGamesHref('localhost', 'continental'), null)
})

test('metadata does not treat private room or game URLs as another public lobby', () => {
  for (const pathname of ['/game', '/room/1234', '/account', '/connect']) {
    assert.equal(cardGameForPage('conti.nrnplay.com', pathname), null)
    assert.equal(publicPageCanonical('conti.nrnplay.com', pathname, true), 'https://conti.nrnplay.com/')
    assert.equal(publicPageCanonical('nrnplay.com', pathname, true), 'https://nrnplay.com/')
  }
})

test('descriptions follow the displayed game and restore the catalog text when returning home', () => {
  assert.match(publicPageDescription('conti.nrnplay.com', '/pocha'), /^Play La Pocha online with friends\./)
  assert.match(publicPageDescription('pocha.nrnplay.com', '/conti'), /^Play Continental Rummy online with friends\./)
  assert.equal(publicPageDescription('nrnplay.com', '/'), 'Play Continental Rummy and La Pocha with friends, or build a FootballChampion career. Learn the rules and explore worked card-game decisions on NRN Play.')
})

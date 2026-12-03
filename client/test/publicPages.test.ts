import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile, readdir, stat } from 'node:fs/promises'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const publicRoot = fileURLToPath(new URL('../public/', import.meta.url))
const origin = 'https://nrnplay.com'
const appPages = new Set(['/', '/account', '/conti', '/pocha'])
const gameOrigins = new Set(['https://conti.nrnplay.com', 'https://pocha.nrnplay.com', 'https://football.nrnplay.com', 'https://footballchampion.net'])
const strategyTopics = ['continental-strategy', 'pocha-strategy']

async function htmlFiles(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true })
  return (await Promise.all(entries.map(entry => entry.isDirectory()
    ? htmlFiles(join(directory, entry.name))
    : Promise.resolve(entry.name.endsWith('.html') ? [join(directory, entry.name)] : [])))).flat()
}

async function assertPublicTarget(url: URL, source: string) {
  if (url.protocol !== 'https:') return
  if (gameOrigins.has(url.origin)) return
  if (url.origin !== origin) return
  if (appPages.has(url.pathname)) return
  const file = join(publicRoot, decodeURIComponent(url.pathname), url.pathname.endsWith('/') ? 'index.html' : '')
  assert((await stat(file)).isFile(), `${source}: ${url.href} must exist`)
  if (url.hash && file.endsWith('.html')) {
    const target = await readFile(file, 'utf8')
    assert(target.includes(`id="${decodeURIComponent(url.hash.slice(1))}"`), `${source}: ${url.href} must identify a real section`)
  }
}

test('public guides keep canonical navigation and valid links when entered from either game host', async () => {
  for (const file of await htmlFiles(join(publicRoot, 'learn'))) {
    const pathname = '/' + relative(publicRoot, file).replaceAll('\\', '/').replace(/index\.html$/, '')
    const html = await readFile(file, 'utf8')
    assert(html.includes(`<link rel="canonical" href="${origin}${pathname}">`), `${pathname}: canonical must identify the central guide`)
    assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1, `${pathname}: one page heading`)
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1])
    assert.equal(new Set(ids).size, ids.length, `${pathname}: duplicate section IDs`)
    for (const match of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
      for (const host of [origin, 'https://conti.nrnplay.com', 'https://pocha.nrnplay.com']) {
        const url = new URL(match[1], host + pathname)
        if (url.pathname.startsWith('/learn/') && !match[1].startsWith('#')) {
          assert.equal(url.origin, origin, `${pathname}: guide navigation must leave alias hosts`)
        }
        await assertPublicTarget(url, pathname)
      }
    }
  }
})

test('strategy pages are public, bilingual, discoverable and launch the intended game', async () => {
  const sitemap = await readFile(join(publicRoot, 'sitemap.xml'), 'utf8')
  const home = await readFile(new URL('../src/components/Home.tsx', import.meta.url), 'utf8')
  for (const topic of strategyTopics) {
    assert(home.includes(`/${topic}/`), `${topic}: discoverable from the catalog`)
    for (const lang of ['en', 'es']) {
      const pathname = `/learn/${lang}/${topic}/`
      const html = await readFile(join(publicRoot, pathname, 'index.html'), 'utf8')
      assert(html.includes(`<html lang="${lang}">`))
      assert(sitemap.includes(`<loc>${origin}${pathname}</loc>`))
      for (const alternate of ['en', 'es']) assert(html.includes(`https://nrnplay.com/learn/${alternate}/${topic}/`), `${pathname}: language counterpart`)
      const game = topic.startsWith('continental') ? 'conti' : 'pocha'
      assert(html.includes(`href="https://${game}.nrnplay.com/"`), `${pathname}: launch the correct canonical game`)
      assert.doesNotMatch(html, /<script\b|<iframe\b|googlesyndication|nrn-guide-ad-enabled/i, 'Reading strategy starts no game, account or ad flow')
    }
  }
})

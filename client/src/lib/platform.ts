export type CardGame = 'continental' | 'pocha'
export type PlatformGame = 'football' | 'conti' | 'pocha'

export const PLATFORM_ORIGIN = 'https://nrnplay.com'

export function platformAccountHref(hostname = typeof window === 'undefined' ? '' : window.location.hostname): string {
  return hostname === 'www.nrnplay.com' || hostname.endsWith('.nrnplay.com') ? `${PLATFORM_ORIGIN}/account` : '/account'
}
export const GAME_ORIGINS: Record<PlatformGame, string> = {
  football: 'https://football.nrnplay.com',
  conti: 'https://conti.nrnplay.com',
  pocha: 'https://pocha.nrnplay.com',
}

/** Enable the new links only once all three DNS entries and HTTPS are ready. */
export const gameSubdomainsEnabled = import.meta.env?.VITE_GAME_SUBDOMAINS_ENABLED === 'true'

export function hostedCardGame(hostname: string): CardGame | null {
  if (hostname.toLowerCase() === 'conti.nrnplay.com') return 'continental'
  if (hostname.toLowerCase() === 'pocha.nrnplay.com') return 'pocha'
  return null
}

/** Explicit game routes also work on the other game's host and older origins. */
export function cardGameForPage(hostname: string, pathname: string): CardGame | null {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (path === '/conti') return 'continental'
  if (path === '/pocha') return 'pocha'
  return path === '/' ? hostedCardGame(hostname) : null
}

export function publicPageDescription(hostname: string, pathname: string): string {
  const game = cardGameForPage(hostname, pathname)
  if (game === 'continental') return 'Play Continental Rummy online with friends. Create a private room, make sets and runs, and keep track of your results on NRN Play.'
  if (game === 'pocha') return 'Play La Pocha online with friends. Create a private room, predict your tricks, and keep track of your results on NRN Play.'
  return 'Play Continental Rummy and La Pocha with friends, or build a FootballChampion career. Learn the rules and explore worked card-game decisions on NRN Play.'
}

export function platformHomeHref(hostname = typeof window === 'undefined' ? '' : window.location.hostname): string {
  return hostedCardGame(hostname) ? `${PLATFORM_ORIGIN}/` : '/'
}

export function gameHref(game: PlatformGame, enabled = gameSubdomainsEnabled): string {
  if (enabled) return `${GAME_ORIGINS[game]}/`
  return game === 'football' ? 'https://footballchampion.net/' : `/${game}`
}

/** Metadata only: never navigate or move origin-bound saved games. */
export function publicPageCanonical(hostname: string, pathname: string, enabled = gameSubdomainsEnabled): string {
  const game = cardGameForPage(hostname, pathname)
  if (game) return new URL(gameHref(game === 'pocha' ? 'pocha' : 'conti', enabled), PLATFORM_ORIGIN).href
  const hostedGame = hostedCardGame(hostname)
  return hostedGame ? `${GAME_ORIGINS[hostedGame === 'pocha' ? 'pocha' : 'conti']}/` : `${PLATFORM_ORIGIN}/`
}

/** Recovery must visit the origin that still holds the browser's saved seats. */
export function previousGamesHref(hostname: string, game: CardGame | null): string | null {
  if (hostedCardGame(hostname) && game) return `${PLATFORM_ORIGIN}/${game === 'pocha' ? 'pocha' : 'conti'}`
  if (['nrnplay.com', 'www.nrnplay.com'].includes(hostname.toLowerCase())) return 'https://conti-six.vercel.app/'
  return null
}

/** The game creates its own PKCE proof before requesting the central sign-in. */
export function gameLaunchHref(href: string, signedIn: boolean): string {
  if (!signedIn || !href.startsWith('https://')) return href
  const url = new URL(href)
  if (![...Object.values(GAME_ORIGINS), 'https://footballchampion.net'].includes(url.origin)) return href
  url.searchParams.set('nrn-signin', '1')
  return url.href
}

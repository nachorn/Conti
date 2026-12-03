import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { Lang } from '../i18n'
import { gameCatalog } from '../lib/gameCatalog'
import { GameArtwork } from './GameArtwork'
import { ProfileIcon } from './SiteHeader'
import './NRNPlay.css'
import { gameLaunchHref } from '../lib/platform'
import { AdPrivacyPreferences } from './AdPrivacyPreferences'
import { PlusOffer } from './PlusOffer'
import { InstallApp } from './InstallApp'

export function Home({ lang, accountName, signedIn = !!accountName, onOpenAccount, onOpenPlus = onOpenAccount, plusActive = false, savedGames, error, profileHref = '/account' }: {
  lang: Lang; accountName?: string | null; signedIn?: boolean; onOpenAccount: () => void; onOpenPlus?: () => void; plusActive?: boolean; savedGames?: ReactNode; error?: string | null; profileHref?: string
}) {
  const es = lang === 'es'
  const guideRoot = `https://nrnplay.com/learn/${lang}`
  return <main className="nrn-home" id="main-content">
    <header className="nrn-hero">
      <h1 id="nrn-home-title">{es ? 'Juegos' : 'Games'}</h1>
      <p className="nrn-hero-intro">{es
        ? 'Una carrera de fútbol para jugar a tu ritmo y dos juegos de cartas para compartir mesa con amigos. Elige un juego, consulta sus reglas y empieza desde el navegador.'
        : 'A football career to play at your own pace and two card games to share with friends. Choose a game, learn its rules and play in your browser.'}</p>
      <nav className="nrn-public-nav" aria-label={es ? 'Aprender y conocer NRN Play' : 'Learn about NRN Play'}>
        <a href="#nrn-play-guide-title">{es ? 'Reglas y estrategia' : 'Rules and strategy'}</a>
        <a href={`${guideRoot}/help/`}>{es ? 'Invitar y guardar partidas' : 'Inviting and saving games'}</a>
        <a href={`${guideRoot}/about/`}>{es ? 'Acerca de NRN Play' : 'About NRN Play'}</a>
      </nav>
    </header>

    <section className="nrn-games" aria-labelledby="nrn-home-title">
      <div className="nrn-game-grid">
        {gameCatalog.map(game => {
          const content = <>
            <div className={`nrn-game-cover nrn-game-cover-${game.id}`}><GameArtwork game={game.id} /><span className="nrn-game-cover-label">{game.id === 'football' ? 'FC' : game.id === 'conti' ? 'CONTINENTAL' : game.id === 'pocha' ? (es ? 'BARAJA ESPAÑOLA' : 'SPANISH DECK') : 'NRN PLAY'}</span></div>
            <div className="nrn-game-copy">
              <span className="nrn-game-category">{game.category[lang]}</span>
              <h2>{game.name}</h2>
              <p>{game.description[lang]}</p>
              <div className="nrn-game-bottom"><span><ProfileIcon />{game.detail[lang]}</span><span className="nrn-game-play">{es ? 'Jugar' : 'Play'} <span aria-hidden="true">↗</span></span></div>
            </div>
          </>
          return game.external
            ? <a className={`nrn-game-card nrn-game-${game.id}`} key={game.id} href={gameLaunchHref(game.href, signedIn)} aria-label={`${es ? 'Jugar a' : 'Play'} ${game.name}`}>{content}</a>
            : <Link className={`nrn-game-card nrn-game-${game.id}`} key={game.id} to={game.href} aria-label={`${es ? 'Jugar a' : 'Play'} ${game.name}`}>{content}</Link>
        })}
      </div>
    </section>

    <section className="nrn-play-guide" aria-labelledby="nrn-play-guide-title">
      <h2 id="nrn-play-guide-title">{es ? 'Reglas y decisiones en la mesa' : 'Rules and decisions at the table'}</h2>
      <p>{es
        ? 'En Continental formas tríos y escalas para cumplir siete contratos y sumar la menor puntuación. En La Pocha predices las bazas que ganarás: acertar importa más que ganar todas. Las guías explican las reglas de estas versiones y muestran jugadas con cartas y puntuaciones.'
        : 'In Continental, build sets and runs across seven contracts and aim for the lowest score. In La Pocha, predict how many tricks you will win: an accurate bid matters more than winning every trick. The guides explain these versions of the rules with worked hands and scores.'}</p>
      <nav aria-label={es ? 'Guías de los juegos' : 'Game guides'}>
        <a href={`${guideRoot}/continental/`}>{es ? 'Reglas de Continental' : 'Continental rules'}</a>
        <a href={`${guideRoot}/pocha/`}>{es ? 'Reglas de La Pocha' : 'La Pocha rules'}</a>
        <a href={`${guideRoot}/standings/`}>{es ? 'Resultados y clasificación' : 'Results and standings'}</a>
      </nav>
      <div className="nrn-strategy-grid">
        <article className="nrn-strategy-card">
          <span className="nrn-game-category">CONTINENTAL</span>
          <h3><a href={`${guideRoot}/continental-strategy/`}>{es ? '¿Cuándo merece la pena comprar un descarte?' : 'When is a discard worth buying?'}</a></h3>
          <p>{es
            ? 'Conseguir la carta que falta también añade una carta de penalización. Compara manos, contratos y puntos antes de decidir qué guardar.'
            : 'Taking the card you need also adds a penalty card. Compare hands, contracts and points before deciding what to keep.'}</p>
        </article>
        <article className="nrn-strategy-card">
          <span className="nrn-game-category">LA POCHA</span>
          <h3><a href={`${guideRoot}/pocha-strategy/`}>{es ? 'Predecir bazas y jugar para acertar' : 'Bid your tricks and play to make the bid'}</a></h3>
          <p>{es
            ? 'Una carta alta no garantiza una baza. Aprende a valorar el triunfo, la última predicción y las decisiones que cambian cuando ya has cumplido.'
            : 'A high card does not guarantee a trick. Work through trump, the final bid and how your decisions change once you have reached your target.'}</p>
        </article>
      </div>
    </section>

    <section className="nrn-first-game" aria-labelledby="nrn-first-game-title">
      <h2 id="nrn-first-game-title">{es ? 'Prepara tu primera partida' : 'Set up your first game'}</h2>
      <p>{es
        ? 'Conti y La Pocha necesitan al menos dos jugadores. Puedes jugar sin cuenta: crea una sala y comparte su enlace o código. Las partidas guardadas pertenecen al navegador y a la dirección donde jugaste; vuelve a esa misma dirección para recuperarlas.'
        : 'Conti and La Pocha need at least two players. You can play without an account: create a room and share its link or code. Saved games belong to the browser and website address where you played; return to that same address to recover them.'}</p>
      <p>{es
        ? 'FootballChampion es para un jugador. Dirige la preparación y la carrera de tu futbolista, y exporta una copia desde el juego cuando quieras mover tu partida a otro navegador.'
        : 'FootballChampion is a single-player game. Manage your footballer’s preparation and career, and export a backup from the game when you want to move your save to another browser.'} <a href={`${guideRoot}/help/`}>{es ? 'Consulta la ayuda para empezar y volver.' : 'Read the getting-started and recovery help.'}</a></p>
    </section>

    <section className="nrn-profile-panel" aria-labelledby="nrn-profile-title">
      <span className="nrn-profile-symbol" aria-hidden="true">{accountName ? accountName.charAt(0).toUpperCase() : <ProfileIcon />}</span>
      <div><h2 id="nrn-profile-title">{accountName || (es ? 'Mi perfil' : 'My profile')}</h2><p>{es ? 'Usa la misma cuenta en Conti, Pocha y FootballChampion.' : 'Use the same account in Conti, Pocha and FootballChampion.'}</p></div>
      <Link to={profileHref}>{signedIn ? (es ? 'Abrir mi panel' : 'Open my dashboard') : (es ? 'Entrar o crear cuenta' : 'Sign in or join')}<span aria-hidden="true">→</span></Link>
    </section>

    <PlusOffer lang={lang} onOpen={onOpenPlus} active={plusActive} />
    {error && <p className="nrn-home-error" role="alert">{error}</p>}
    {savedGames && <div className="nrn-home-saved">{savedGames}</div>}
    <InstallApp lang={lang} />
    <footer className="nrn-footer">
      <span>NRN Play</span>
      <nav aria-label={es ? 'Información y ayuda' : 'Information and help'}>
        <a href={`${guideRoot}/help/`}>{es ? 'Ayuda' : 'Help'}</a>
        <a href={`${guideRoot}/about/`}>{es ? 'Acerca de' : 'About'}</a>
        <a href={`https://nrnplay.com/privacy.html#${lang}`}>{es ? 'Privacidad' : 'Privacy'}</a>
        <a href={`https://nrnplay.com/terms.html#${lang}`}>{es ? 'Términos' : 'Terms'}</a>
        <a href="mailto:nacho@nrnplay.com">{es ? 'Contacto' : 'Contact'}</a>
        <AdPrivacyPreferences lang={lang} />
      </nav>
    </footer>
  </main>
}

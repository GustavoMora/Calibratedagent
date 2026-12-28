import { useLang, useT } from '../../app/i18n';
import { withLang } from '../../store/navigation';
import { PILOT_EVALUABLE, PILOT_TOTAL, PREPRINT_DOI, PREPRINT_DOI_URL, PREPRINT_PDF, SHOW_PREPRINT_PDF } from '../../app/site';
import { useReveal } from '../../app/useReveal';

const TAG: Record<string, string> = { derived: 'tag-int', simulated: 'tag-sim', protocol: 'tag-int', pending: 'tag-pending' };
const ICON: Record<string, string> = { derived: '∑', simulated: '≈', protocol: '§', pending: '…' };

export function Evidence() {
  const t = useT();
  const lang = useLang();
  const [gridRef, seen] = useReveal<HTMLOListElement>();
  const [pilotRef, pilotSeen] = useReveal<HTMLDivElement>();
  return (
    <section id="evidencia" className="chapter">
      <div className="wrap">
        <header className="chapter-head">
          <span className="kicker">{t.evKicker}</span>
          <h2>{t.evTitle}</h2>
          <p className="lead">{t.evLead}</p>
        </header>
        <ol className={`ev-grid reveal ${seen ? 'is-in' : ''}`} ref={gridRef}>
          {t.ev.map(([key, state, what, desc], i) => (
            <li key={key} className={`ev card ev-${key}`} style={{ ['--i' as string]: i }}>
              <span className="ev-icon" aria-hidden="true">
                {ICON[key!]}
              </span>
              <span className={`tag ${TAG[key!]}`}>{state}</span>
              <h3>{what}</h3>
              <p>{desc}</p>
            </li>
          ))}
        </ol>
        <div className={`pilot card ${pilotSeen ? 'is-in' : ''}`} ref={pilotRef}>
          <div className="pilot-grid" role="img" aria-label={t.pilotGridAlt}>
            {Array.from({ length: PILOT_TOTAL }, (_, i) => (
              <span key={i} className={i < PILOT_EVALUABLE ? 'is-on' : ''} style={{ ['--i' as string]: i }} />
            ))}
          </div>
          <div className="pilot-text">
            <p className="pilot-num mono">
              {PILOT_EVALUABLE}
              <span className="note"> / {PILOT_TOTAL}</span>
            </p>
            <p className="note">{t.pilotLabel}</p>
            <p className="pilot-legend note" aria-hidden="true">
              <span className="pilot-key is-on" /> {t.pilotLegend[0]}
              <span className="pilot-key" /> {t.pilotLegend[1]}
            </p>
            <p>
              <span className="tag tag-pilot">{t.pilotTag}</span> {t.pilot}
            </p>
          </div>
        </div>
        <p>
          <a className="btn" href={withLang('./laboratorio/', lang)}>
            {lang === 'es' ? 'Probar con situaciones nuevas' : 'Try new situations'} →
          </a>
        </p>
        <a className="btn" href={withLang('./investigacion/#limites', lang)}>
          {t.evCta} →
        </a>
      </div>
    </section>
  );
}

export function Author({ page = 'explorar' }: { page?: 'explorar' | 'investigacion' }) {
  const t = useT();
  const lang = useLang();
  const base = page === 'explorar' ? './' : '../';
  return (
    <footer className="author" id="autor">
      <div className="wrap author-grid">
        <div>
          <img className="portrait" src={base+'gustavo-mora.webp'} alt="Gustavo Mora" width="1254" height="1254" loading="lazy" />
          <h2 className="author-name">
            <a href={base + (lang === 'en' ? 'iir/en.html' : 'iir/')} title="Information, Intelligence and Reality">Gustavo Mora →</a>
          </h2>
          <p className="note">Information, Intelligence and Reality</p>
          <details><summary>{lang === 'es' ? 'Trayectoria profesional' : 'Professional background'}</summary>
          <p className="note">{t.authorBioTitle}</p>
          {t.authorBio.map((paragraph) => (
            <p className="note" key={paragraph}>
              {paragraph}
            </p>
          ))}
          </details>
          <p className="note">{t.authorRole}</p>
          <p>
            <a href="https://orcid.org/0009-0004-5276-3066" target="_blank" rel="noopener noreferrer">
              ORCID 0009-0004-5276-3066 ↗︎
            </a>
          </p>
          <p>
            <a href="https://www.linkedin.com/in/gustavomora23/" target="_blank" rel="noopener noreferrer">
              {t.authorLinkedIn}
            </a>
          </p>
          <p className="note">{t.authorTeam}</p>
        </div>
        <div>
          <span className="kicker">{lang === 'es' ? 'Sobre el proyecto' : 'About the project'}</span>
          <h2 className="story-title">{lang === 'es' ? 'Cómo empezó todo' : 'How it started'}</h2>
          {lang === 'es' ? <>
            <p>Durante años trabajé en calidad de datos en banca. Antes de tomar una decisión, había que preguntarse si podíamos confiar en los datos. Cuando empecé a trabajar con agentes de IA, la pregunta cambió. ¿Cuándo podemos confiarles la decisión?</p>
            <p>En mi tiempo libre volví a las matemáticas para intentar responderla. Lo más difícil fue poner por escrito mis supuestos y aceptar que, si cambiaba uno de ellos, también podía cambiar mi respuesta.</p>
            <p>Así nació el manuscrito que dio origen a Calibrated Agent. Construí el laboratorio para que cualquiera pudiera cambiar esos supuestos y poner a prueba la idea conmigo.</p>
          </> : <>
            <p>For years I worked in banking data quality. Before making a decision, we had to ask whether we could trust the data. When I started working with AI agents, the question changed. When can we trust them with the decision itself?</p>
            <p>In my spare time, I went back to mathematics to look for an answer. The hard part was writing down my assumptions and accepting that changing just one could change my answer.</p>
            <p>That question became the paper behind Calibrated Agent. I built the lab so anyone could change those assumptions and challenge the idea with me.</p>
          </>}
          <div className="tour">
            <a href="https://doi.org/10.5281/zenodo.24096176">{lang === 'es' ? 'Preprint en español e inglés' : 'Spanish and English preprint'} · v4.2.1 ↗︎</a>
            <a href="https://github.com/GustavoMora/Calibratedagent/tree/main">GitHub ↗︎</a>
          </div>
          <details><summary>{t.cite}</summary>
          <p className="cite mono">{t.citeText}</p></details>
          <p className="paper-pending">
            <span className="tag tag-pending">PREPRINT</span> {t.paper}
          </p>
          <div className="author-ctas">
            {SHOW_PREPRINT_PDF && (
              <>
                <a className="btn btn-primary" href={`${base}${PREPRINT_PDF}`}>
                  {t.paperPdf} <span aria-hidden="true">↓</span>
                </a>
                <span className="note">
                  {t.paperStatus}{' '}
                  <a href={PREPRINT_DOI_URL}>DOI: {PREPRINT_DOI}</a>
                </span>
              </>
            )}
            {page === 'explorar' && (
              <a className="btn" href={withLang('./investigacion/', lang)}>
                {t.nav.research} →
              </a>
            )}
          </div>
        </div>
      </div>
      <p className="wrap note foot">{t.footer}</p>
    </footer>
  );
}

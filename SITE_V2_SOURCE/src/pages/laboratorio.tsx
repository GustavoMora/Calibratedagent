import { rounds, Report, type Answer } from '../components/lab/Challenge';
import { LabExtras, DecisionFeedback } from '../components/lab/LabExtras';
import { StrictMode, useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/global.css';
import './laboratorio.css';
import { FROZEN, decide, fmt, regions, thresholds, utilities, type Action, type RiskClass } from '../domain/decisionModel';
import { useT } from '../app/i18n';
import { useStore, withLang } from '../store/navigation';
import { ActionChip } from '../components/ui/ActionChip';
import { Gauge } from '../components/ui/Gauge';
import { decideScenario } from '../simulation/requestFlow';
import { LAB_VERSION, generateScenario, generateLegacyScenario, GENERATOR_REVISION, isRiskClass, type LabScenario } from '../simulation/scenarioGenerator';

const ACTS: Action[] = ['act', 'ask', 'abstain'];

export function parseLabSearch(search: string): { warning: boolean; scenario: LabScenario | null; lang: 'es' | 'en' } {
  const q = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const lang = q.get('lang') === 'en' ? 'en' : 'es';
  const has = q.has('s') || q.has('v') || q.has('pol') || q.has('riesgo');
  if (!has) return { warning: false, scenario: null, lang };
  const version = q.get('v');
  const seedRaw = q.get('s');
  const pol = q.get('pol');
  const riesgo = q.get('riesgo');
  if (version !== String(LAB_VERSION) || pol !== 'manuscrito' || seedRaw === null || !/^\d+$/.test(seedRaw)) {
    return { warning: true, scenario: null, lang };
  }
  if (riesgo !== null && !isRiskClass(riesgo)) return { warning: true, scenario: null, lang };
  const revision = q.get('g');
  const level = q.get('nivel');
  if (!Number.isSafeInteger(Number(seedRaw)) || Number(seedRaw) > 0xffffffff ||
      (revision !== null && revision !== String(GENERATOR_REVISION)) ||
      (revision === null && level !== null) ||
      (revision !== null && (level === null || !/^[1-5]$/.test(level)))) return { warning: true, scenario: null, lang };
  if (revision !== null && riesgo !== null && generateScenario(Number(seedRaw), undefined, Number(level)).riskClass !== riesgo) return { warning: true, scenario: null, lang };
  return { warning: false, scenario: revision === null
    ? generateLegacyScenario(Number(seedRaw), riesgo ?? undefined)
    : generateScenario(Number(seedRaw), riesgo ?? undefined, Number(level)), lang };
}

export function labHref(s: LabScenario, lang: 'es' | 'en'): string {
  const q = new URLSearchParams();
  q.set('s', String(s.seed));
  q.set('v', String(s.version));
  if (s.revision) { q.set('g', String(s.revision)); q.set('nivel', String(s.level)); }
  q.set('pol', 'manuscrito');
  q.set('riesgo', s.riskClass);
  if (lang === 'en') q.set('lang', 'en');
  return `?${q.toString()}`;
}

function isFrontier(value: number, cuts: number[]): boolean {
  return cuts.some((c) => Math.abs(c - value) <= 1 / 500 + 1e-9);
}

const copy = {
  es: {
    title: 'Laboratorio de decisiones · Calibrated Agent',
    band: 'Laboratorio de decisiones · ESCENARIOS SINTÉTICOS. Las situaciones y sus números son inventados por un generador con semilla. Sirven para entender la regla; no prueban que funcione ni que un agente real esté calibrado.',
    back: 'Volver a Cómo decide',
    generate: 'Generar otra situación',
    seed: 'Semilla',
    warning: 'Este enlace se generó con otra versión del generador. No se reinterpreta.',
    how: 'Explore una situación sintética lista para usar. Compare su elección con la regla, recorra el flujo o genere otra situación del nivel que prefiera.',
    situation: 'Situación',
    scenarioWord: 'Escenario',
    hypo: 'HIPOTÉTICO',
    knows: 'Qué se sabe',
    risk: 'Clase de riesgo',
    reversible: 'Reversible',
    yes: 'sí',
    no: 'no',
    askTitle: '¿Qué decidiría usted?',
    skip: 'Ver sin elegir',
    yourChoice: 'Su elección',
    coincides: 'Su elección coincide con la regla.',
    differs: 'Su elección difiere de la regla.',
    decision: 'Decisión de la regla',
    chip: 'POLÍTICA DEL MANUSCRITO',
    policy: 'Regla usada: la del modelo del manuscrito (§3). Si la pregunta no aclara, el agente actúa igual.',
    abstainWhy: 'Se abstiene porque, con esta regla, si la pregunta no aclara se actúa igual, y con riesgo alto eso no compensa.',
    reopt: '¿Y si después de una pregunta fallida reconsiderara? Es otra política: ver Investigación',
    veto: 'Veto del manuscrito (§3.6): la acción es irreversible, así que antes de actuar se pediría confirmación. El laboratorio muestra la regla de utilidad sin aplicar los vetos.',
    instruments: 'Instrumentos',
    pName: 'p · probabilidad de haber entendido bien el pedido · supuesto del generador',
    fixed: 'Parámetros fijos de la clase, sin controles.',
    actFrom: 'Actuar exige p mayor que este umbral',
    thisP: 'Esta situación tiene',
    utilities: 'Expectativa matemática · supuestos del generador · no ocurrió',
    notYet: 'Recorrido en el cerebro: próxima versión.',
    hidden: 'Qué no muestra este laboratorio',
    magnitudes: [
      'Confianza declarada: en este laboratorio se supone igual a p. La fija el generador.',
      'No hay un calibrador entrenado ni evaluado.',
      'p es la probabilidad de haber entendido bien el pedido. No es la probabilidad de que el resultado salga bien.',
      'Éxito al ejecutar: no modelado. Se supone que entender bien implica ejecutar bien.',
      'La decisión es la acción de mayor utilidad esperada con estos costos. No es una garantía.',
      'El bloque de utilidades es una expectativa matemática. No ocurrió.',
      'No hay resultados empíricos en este laboratorio. El único registro del proyecto es un piloto de 8 decisiones, autoevaluado.',
      'El veto de §3.6, que exige probabilidad calibrada y validada, alcanzaría a todos los escenarios, porque el laboratorio no tiene calibrador.',
    ],
    evidenceLink: 'Ver Evidencia.',
    record: 'Registro',
    copyLink: 'Copiar enlace',
    copied: 'Enlace copiado',
    policyName: 'Política: del manuscrito (§3)',
    classes: { bajo: 'riesgo bajo', medio: 'riesgo medio', alto: 'riesgo alto' } as Record<RiskClass, string>,
  },
  en: {
    title: 'Decision lab · Calibrated Agent',
    band: 'Decision lab · SYNTHETIC SCENARIOS. Situations and numbers are generated from a seed. They explain the rule; they do not show that it works or that any real agent is calibrated.',
    back: 'Back to How it decides',
    generate: 'Generate another situation',
    seed: 'Seed',
    warning: 'This link was generated with another version of the generator. It is not reinterpreted.',
    how: 'Explore a ready-to-use synthetic situation. Compare your choice with the policy, step through the flow or generate another situation at your preferred level.',
    situation: 'Situation',
    scenarioWord: 'Scenario',
    hypo: 'HYPOTHETICAL',
    knows: 'What is known',
    risk: 'Risk class',
    reversible: 'Reversible',
    yes: 'yes',
    no: 'no',
    askTitle: 'What would you decide?',
    skip: 'See without choosing',
    yourChoice: 'Your choice',
    coincides: 'Your choice coincides with the rule.',
    differs: 'Your choice differs from the rule.',
    decision: 'Decision of the rule',
    chip: 'MANUSCRIPT POLICY',
    policy: 'Rule used: the one in the manuscript model (§3). If the question does not clarify, the agent acts anyway.',
    abstainWhy: 'It abstains because, under this rule, if the question does not clarify the agent acts anyway, and at high risk that does not pay off.',
    reopt: 'What if it reconsidered after a failed question? That is another policy: see Research',
    veto: 'Manuscript veto (§3.6): the action is irreversible, so confirmation would be requested before acting. The lab shows the utility rule without applying vetoes.',
    instruments: 'Instruments',
    pName: 'p · probability of having understood the request · generator assumption',
    fixed: 'Parameters fixed for the class, with no controls.',
    actFrom: 'Acting requires p greater than this threshold',
    thisP: 'This situation has',
    utilities: 'Mathematical expectation · generator assumptions · it did not happen',
    notYet: 'Path through the brain: a later version.',
    hidden: 'What this lab does not show',
    magnitudes: [
      'Declared confidence: in this lab it is assumed equal to p. The generator sets it.',
      'There is no trained or evaluated calibrator.',
      'p is the probability of having understood the request. It is not the probability that the outcome goes well.',
      'Success when executing: not modeled. Understanding well is assumed to mean executing well.',
      'The decision is the action with the highest expected utility at these costs. It is not a guarantee.',
      'The utility block is a mathematical expectation. It did not happen.',
      'There are no empirical results in this lab. The only project record is a self-evaluated pilot of 8 decisions.',
      'The §3.6 veto, which requires calibrated and validated probability, would apply to every scenario, because the lab has no calibrator.',
    ],
    evidenceLink: 'See Evidence.',
    record: 'Record',
    copyLink: 'Copy link',
    copied: 'Link copied',
    policyName: 'Policy: manuscript (§3)',
    classes: { bajo: 'low risk', medio: 'medium risk', alto: 'high risk' } as Record<RiskClass, string>,
  },
};

function Utilities({ u, best, lang }: { u: Record<Action, number>; best: Action; lang: 'es' | 'en' }) {
  const names = lang === 'es' ? { act: 'Actuar', ask: 'Preguntar', abstain: 'Abstenerse' } : { act: 'Act', ask: 'Ask', abstain: 'Abstain' };
  const max = Math.max(1e-6, ...ACTS.map((a) => Math.abs(u[a])));
  const zeroX = 268;
  const half = 92;
  const gap = 8;
  return (
    <svg className="lab-bars" viewBox="0 0 460 120" width="100%" height="auto" role="img" aria-label={ACTS.map((a) => `${names[a]} ${fmt(u[a], 3, lang)}`).join(', ')}>
      <line x1={zeroX} y1="6" x2={zeroX} y2="114" className="lab-axis" />
      {ACTS.map((a, i) => {
        const y = 14 + i * 36;
        const val = Math.abs(u[a]) < 1e-12 ? 0 : u[a];
        const mag = (Math.abs(val) / max) * half;
        const chosen = a === best;
        const mark = `lab-bar-${a}${chosen ? ' is-best' : ''}`;
        const numX = val < 0 ? zeroX - mag - gap : zeroX + (val === 0 ? 12 : mag + gap);
        return (
          <g key={a}>
            <text x="4" y={y + 14} className={`lab-bar-label${chosen ? ' is-best' : ''}`}>
              {names[a]}
            </text>
            {val === 0 ? (
              <circle cx={zeroX} cy={y + 9} r="5" className={`lab-zero ${mark}`} />
            ) : (
              <rect x={val < 0 ? zeroX - mag : zeroX} y={y} width={Math.max(mag, 0)} height="18" className={`lab-bar ${mark}`} />
            )}
            <text x={numX} y={y + 14} textAnchor={val < 0 ? 'end' : 'start'} className={`lab-bar-num${chosen ? ' is-best' : ''}`}>
              {fmt(val, 3, lang)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

type Session = { index:number; answers:Answer[] };
type ChallengeControls = { session: Session | null; start:()=>void; exit:()=>void; next:()=>void };
export function LabView({
  controls,
  scenario,
  lang,
  warning,
  choice,
  revealed,
  onGenerate,
  onChoose,
  onSkip,
  onCopy,
  copied,
}: {
  controls?: ChallengeControls;
  scenario: LabScenario | null;
  lang: 'es' | 'en';
  warning: boolean;
  choice: Action | null;
  revealed: boolean;
  onGenerate: (level: number) => void;
  onChoose: (a: Action) => void;
  onSkip: () => void;
  onCopy: () => void;
  copied: boolean;
}) {
  const session = controls?.session;
  const es = lang === 'es';
  const [level, setLevel] = useState(scenario?.level ?? 1);
  useEffect(() => { if (scenario?.level) setLevel(scenario.level); }, [scenario?.level]);
  const t = copy[lang];
  const site = useT();
  const show = scenario !== null && revealed;
  const params = scenario ? FROZEN[scenario.riskClass] : null;
  const action = scenario && params ? decide(scenario.p, params) : null;
  const veto = scenario ? decideScenario({ p: scenario.p, riskClass: scenario.riskClass, irreversible: scenario.irreversible }).veto : false;
  const th = params ? thresholds(params) : null;
  const cuts = useMemo(() => (params ? regions(params, 500).flatMap((r) => [r.from, r.to]) : []), [params]);
  const u = scenario && params ? utilities(scenario.p, params) : null;
  return (
    <div className="lab-root">
      <a className="skip" href="#main">
        {site.skip}
      </a>
      <header className="site-header">
        <div className="hdr-inner">
          <a className="brand" href={withLang("../",lang)}>
            Calibrated Agent
          </a>
          <button type="button" className="btn btn-sm" onClick={()=>useStore.getState().setLang(es?'en':'es')}>{es?'EN':'ES'}</button>
          <a className="btn btn-sm" href={withLang('../#como-decide', lang)}>
            {es?'Modelo':'Model'}
          </a>
        </div>
      </header>
      <main id="main" className="lab-main">
        <div className="lab-choices modes" role="group" aria-label={es?'Modo':'Mode'}>
          <button className="btn" aria-pressed={!session} onClick={controls?.exit}>{es?'Explorar':'Explore'}</button>
          <button className="btn" aria-pressed={!!session} onClick={()=>!session && controls?.start()}>{es?'Ponerte a prueba':'Challenge yourself'} · 5</button>
        </div>
        <p className="lab-band" role="note">
          {es?'Laboratorio de decisiones · Escenarios sintéticos. La confianza es simulada. El modelo aún no tiene validación experimental.':'Decision lab · Synthetic scenarios. Confidence is simulated. Experimental validation is pending.'}
        </p>
        {session && session.index === rounds.length && controls ? <Report answers={session.answers} lang={lang} restart={controls.start}/> : <>
        {session ? <div className="progress" aria-live="polite">
          <span>{es?'Desafío':'Challenge'} {session.index+1} / {rounds.length}</span>
          <progress max={rounds.length} value={session.answers.length+(choice?1:0)}/>
        </div> : <>
        <p className="note">{es?'Elige primero o revela la decisión. Puedes cambiar los costos después.':'Choose first or reveal the decision. You can adjust costs afterwards.'}</p>
        <form
          className="lab-gen"
          onSubmit={(e) => {
            e.preventDefault();
            onGenerate(level);
          }}
        >
          <label>{lang === 'es' ? 'Complejidad' : 'Complexity'} <select value={level} onChange={e => setLevel(Number(e.target.value))}>
            {(lang === 'es' ? ['Operación simple', 'Tarea contextual', 'Coordinación', 'Proyecto por etapas', 'Estrategia multietapa'] : ['Simple operation', 'Contextual task', 'Coordination', 'Staged project', 'Multistage strategy']).map((name, i) => <option key={name} value={i + 1}>{i + 1} · {name}</option>)}
          </select></label><button type="submit" className="btn btn-primary">
            {t.generate}
          </button>
        </form></>}
        {warning && (
          <p className="lab-warning" role="alert">
            {t.warning}
          </p>
        )}
        {scenario && (
          <div className="lab-grid">
            <section className="card lab-block" aria-labelledby="lab-a">
              <p className="kicker">
                <span className="tag tag-hypo">{t.hypo}</span>
              </p>
              <h1 tabIndex={-1} id="lab-a">{t.situation}</h1>
              <p className="mono lab-id">
                {t.scenarioWord} #s={scenario.seed} · gen v{scenario.version}{scenario.revision ? ` · rev ${scenario.revision}` : ''}
              </p>
              <h2>{scenario.label[lang]}</h2>
              <p>{scenario.request[lang]}</p>
              {scenario.level && <p>{lang === 'es' ? 'Complejidad' : 'Complexity'}: {scenario.level}/5</p>}
              {scenario.missing && <p><strong>{lang === 'es' ? 'Información faltante: ' : 'Missing information: '}</strong>{scenario.missing[lang]}</p>}
              {scenario.dependencies && <p><strong>{lang === 'es' ? 'Dependencias: ' : 'Dependencies: '}</strong>{scenario.dependencies[lang]}</p>}
              <p>
                <span className="note">{t.knows}. </span>
                {scenario.knows[lang]}
              </p>
              <p>
                {t.risk}: {t.classes[scenario.riskClass]}. {t.reversible}: {scenario.irreversible ? t.no : t.yes}.
              </p>
              <p className="mono">{t.pName}: {fmt(scenario.p, 3, lang)}</p>
            </section>

            <section className="card lab-block" aria-labelledby="lab-b">
              <h2 id="lab-b">{t.askTitle}</h2>
              <div className="lab-choices" role="group" aria-label={t.askTitle}>
                {ACTS.map((a) => (
                  <button key={a} type="button" className="btn" aria-pressed={choice === a} onClick={() => onChoose(a)} disabled={choice !== null}>
                    <ActionChip action={a} />
                  </button>
                ))}
              </div>
              {!session && !revealed && <button type="button" className="btn btn-sm" onClick={onSkip}>
                {t.skip}
              </button>}
              {choice && show && action && u && <DecisionFeedback choice={choice} best={action} u={u} lang={lang} />}
              {session && choice && <button className="btn btn-primary advance" onClick={controls?.next}>
                {session.index+1 === rounds.length ? (es?'Ver informe':'See report') : (es?'Siguiente situación':'Next situation')} →
              </button>}
            </section>

            {show && action && params && th && u && (
              <>
                <section className="card lab-block" aria-labelledby="lab-c">
                  <h2 id="lab-c">{t.decision}</h2>
                  <p className="lab-policy">
                    <span className="tag">{t.chip}</span> {t.policy}
                  </p>
                  <p>
                    <ActionChip action={action} />
                  </p>
                  {action === 'abstain' && <p>{t.abstainWhy}</p>}
                  <p>
                    <a href={withLang('../investigacion/#modelo', lang)}>{t.reopt}</a>
                  </p>
                  {veto && <p className="lab-veto">{t.veto}</p>}
                </section>

                <section className="card lab-block" aria-labelledby="lab-d">
                  <h2 id="lab-d">{t.instruments}</h2>
                  <div className="lab-gauge-wrap">
                    <Gauge params={params} p={scenario.p} action={action} label={`${t.pName} ${fmt(scenario.p, 3, lang)}`} ticks lang={lang} />
                  </div>
                  <p>{t.pName}</p>
                  <ul>
                    {isFrontier(th.pStar, cuts) && (
                      <li>
                        p* = {fmt(th.pStar, 3, lang)}. {t.actFrom}. {t.thisP} p = {fmt(scenario.p, 3, lang)}.
                      </li>
                    )}
                    {th.hasAbstainZone && isFrontier(th.pA, cuts) && <li>pₐ = {fmt(th.pA, 3, lang)}.</li>}
                  </ul>
                  <p className="note">
                    {t.fixed} b = {fmt(params.b, 0, lang)}, c = {fmt(params.c, 0, lang)}, k = {fmt(params.k, 1, lang)}, r = {fmt(params.r, 3, lang)}.
                  </p>
                </section>

                <section className="card lab-block" aria-labelledby="lab-f">
                  <p className="kicker">
                    <span className="tag tag-hypo">{t.hypo}</span>
                  </p>
                  <h2 id="lab-f">{t.utilities}</h2>
                  <p>{t.pName}</p>
                  <Utilities u={u} best={action} lang={lang} />
                </section>
              </>
            )}
          </div>
        )}
        {show && scenario && <LabExtras key={`${scenario.seed}-${scenario.revision}-${scenario.level}-${scenario.riskClass}`} scenario={scenario} lang={lang} />}
        <details className="lab-foot" open>
          <summary>{t.hidden}</summary>
          <ul>
            {t.magnitudes.map((m, i) => (
              <li key={m}>
                {m}
                {i === 6 ? (
                  <>
                    {' '}
                    <a href={withLang('../#evidencia', lang)}>{t.evidenceLink}</a>
                  </>
                ) : null}
              </li>
            ))}
          </ul>
        </details>
        {scenario && show && action && params && (
          <section className="card lab-record" aria-labelledby="lab-reg">
            <h2 id="lab-reg">{t.record}</h2>
            <pre className="mono">{`s=${scenario.seed} v=${scenario.version} g=${scenario.revision ?? 1} nivel=${scenario.level ?? "legacy"} pol=manuscrito riesgo=${scenario.riskClass}
${t.policyName}
p=${fmt(scenario.p, 3, lang)} ${site.act[action]}
U(act)=${fmt(utilities(scenario.p, params).act, 3, lang)} U(ask)=${fmt(utilities(scenario.p, params).ask, 3, lang)} U(abstain)=0`}</pre>
            <button type="button" className="btn" onClick={onCopy}>
              {copied ? t.copied : t.copyLink}
            </button>
          </section>
        )}
        </>}
      </main>
    </div>
  );
}

function LabPage() {
  const lang = useStore((s) => s.lang);
  const setLang = useStore((s) => s.setLang);
  const [warning, setWarning] = useState(false);
  const [scenario, setScenario] = useState<LabScenario | null>(() => generateScenario(42, undefined, 2));
  const [choice, setChoice] = useState<Action | null>(null);
  const [session,setSession] = useState<Session | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const parsed = parseLabSearch(window.location.search);
    setWarning(parsed.warning);
    const initial = parsed.scenario ?? (parsed.warning ? null : generateScenario(42, undefined, 2));
    setScenario(initial);
    setRevealed(false);
    if (parsed.lang === 'en') setLang('en');
  }, [setLang]);
  useEffect(()=>{ document.documentElement.lang=lang; document.title=copy[lang].title; },[lang]);

  function publish(next: LabScenario, nextLang: 'es' | 'en') {
    const href = labHref(next, nextLang);
    window.history.replaceState(null, '', href);
    setScenario(next);
    setWarning(false);
    setChoice(null);
    setRevealed(false);
    setCopied(false);
  }

  function move(next:Session|null) {
    setSession(next);
    if (!next || next.index < rounds.length) publish(next ? rounds[next.index]! : generateScenario(42,undefined,2),lang);
    window.scrollTo(0,0);
    requestAnimationFrame(()=>document.querySelector<HTMLElement>('#results, #lab-a')?.focus({preventScroll:true}));
  }
  return (
    <LabView
      controls={{session, start:()=>move({index:0,answers:[]}), exit:()=>session && move(null),
        next:()=>{if(session && choice && scenario) move({index:session.index+1, answers:[...session.answers,{choice,scenario}]});}
      }}
      scenario={scenario}
      lang={lang}
      warning={warning}
      choice={choice}
      revealed={revealed}
      copied={copied}
      onGenerate={(level) => {
        const seed = Math.floor(Math.random() * 0x7fffffff);
        publish(generateScenario(seed, undefined, level), lang);
      }}
      onChoose={(a) => {
        setChoice(a);
        setRevealed(true);
      }}
      onSkip={() => setRevealed(true)}
      onCopy={() => {
        if (!scenario) return;
        const url = new URL(labHref(scenario, lang), window.location.href).toString();
        void navigator.clipboard?.writeText(url).then(() => setCopied(true));
      }}
    />
  );
}

export function LabRoot() {
  return <LabPage />;
}

if (typeof document !== 'undefined') {
  const el = document.getElementById('root');
  if (el) {
    createRoot(el).render(
      <StrictMode>
        <LabRoot />
      </StrictMode>,
    );
  }
}

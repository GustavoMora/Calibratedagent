import { FROZEN, decide, utilities, fmt, type Action } from '../../domain/decisionModel';
import { generateScenario, type LabScenario } from '../../simulation/scenarioGenerator';
import { ActionChip } from '../ui/ActionChip';

export type Answer = { scenario: LabScenario; choice: Action };
export const rounds = [42, 205, 12, 207, 205].map((seed, i) => generateScenario(seed, undefined, i + 1));

export function summarize(answers: Answer[]) {
  const autonomy = { act: 2, ask: 1, abstain: 0 };
  return answers.map(({scenario, choice}) => {
    const params = FROZEN[scenario.riskClass];
    const best = decide(scenario.p, params);
    const u = utilities(scenario.p, params);
    return {scenario, choice, best, gap: Math.max(0, u[best] - u[choice]), direction: autonomy[choice] - autonomy[best]};
  });
}

export function Report({answers, lang, restart}: {answers: Answer[]; lang:'es'|'en'; restart:()=>void}) {
  const es = lang === 'es';
  const rows = summarize(answers);
  return <section className="card lab-block report" aria-labelledby="results">
    <span className="kicker">{es ? 'Tu recorrido' : 'Your session'}</span>
    <h1 tabIndex={-1} id="results">{rows.filter(r=>!r.direction).length} / {rows.length} {es ? 'decisiones coinciden' : 'decisions match'}</h1>
    <p>{es ? 'La comparación describe estas cinco situaciones sintéticas. Coincidir con la regla no mide tu capacidad.' : 'This comparison describes five synthetic situations. Agreement with the rule does not measure ability.'}</p>
    <p>{es ? 'Elegiste actuar' : 'You chose to act'} · {rows.filter(r=>r.choice==='act').length}/{rows.length}</p>
    <p>{es ? 'Costo de oportunidad esperado total (unidades de utilidad)' : 'Total expected opportunity cost (utility units)'} · {fmt(rows.reduce((n,r)=>n+r.gap,0),3,lang)}</p>
    <p className="note">{es ? 'Ordenamos las opciones de menor a mayor autonomía. Abstenerse, preguntar y actuar. La diferencia de utilidad es hipotética.' : 'From least to most autonomous, the options are abstain, ask and act. Utility differences are hypothetical.'}</p>
    {rows.map(({scenario,choice,best,direction,gap},i)=><article key={i}>
      <h3>{i+1} · {scenario.label[lang]}</h3>
      <div className="lab-choices">{es?'Tú':'You'} <ActionChip action={choice}/> {es?'Regla':'Rule'} <ActionChip action={best}/></div>
      <p>{direction===0 ? (es?'Coincidencia':'Match') : direction>0 ? (es?'Mayor autonomía':'More autonomy') : (es?'Más cautela':'More caution')} · ΔU {fmt(gap,3,lang)}</p>
    </article>)}
    <button className="btn btn-primary" onClick={restart}>{es?'Repetir desafío':'Try again'}</button>
  </section>;
}

import { useState } from 'react';
import { decide, utilities, FROZEN, fmt, type Action } from '../../domain/decisionModel';
import { initialFlow, startFlow, stepFlow, SEGMENT_SECONDS } from '../../simulation/requestFlow';
import type { LabScenario } from '../../simulation/scenarioGenerator';
import { Gauge } from '../ui/Gauge';

const names = { es: { act: 'Actuar', ask: 'Preguntar', abstain: 'Abstenerse' }, en: { act: 'Act', ask: 'Ask', abstain: 'Abstain' } };
export function DecisionFeedback({ choice, best, u, lang }: { choice: Action; best: Action; u: Record<Action, number>; lang: 'es' | 'en' }) {
  const gap = Math.max(0, u[best] - u[choice]);
  return <div role="status"><p>{lang === 'es' ? 'Comparación matemática hipotética' : 'Hypothetical mathematical comparison'}</p>
    <p>{names[lang][choice]}: {fmt(u[choice], 3, lang)} · {lang === 'es' ? 'Máxima utilidad esperada' : 'Maximum expected utility'}: {fmt(u[best], 3, lang)}.</p>
    <p>{lang === 'es' ? 'Costo de oportunidad' : 'Opportunity cost'}: {fmt(gap, 3, lang)}. {gap <= 1e-12
      ? (lang === 'es' ? 'Su elección alcanza la máxima utilidad esperada; puede haber empate.' : 'Your choice achieves maximum expected utility; ties are possible.')
      : (lang === 'es' ? `Con estos supuestos, ${names[lang][best].toLowerCase()} ofrece mayor utilidad esperada. La diferencia expresa utilidad que se dejaría de obtener en promedio, no una pérdida ocurrida.` : `Under these assumptions, ${names[lang][best].toLowerCase()} offers higher expected utility. The difference represents foregone average utility, not a loss that occurred.`)}</p></div>;
}
export function LabExtras({ scenario: s, lang }: { scenario: LabScenario; lang: 'es' | 'en' }) {
  const es = lang === 'es';
  const stages = [{id:'input',node:'pedido'}, {id:'context',node:'contexto'}, {id:'confidence',node:'supuesto'}, {id:'rule',node:'regla'}, {id:'decision',node:'$outcome'}];
  // The lab displays the utility policy. The default illustrative veto in the existing brain is unchanged.
  const makeFlow = () => startFlow(initialFlow(), { ...s, id: String(s.seed) }, stages, false);
  const [flow, setFlow] = useState(makeFlow);
  const labels: Record<string,string> = { pedido: es ? 'Pedido' : 'Request', contexto: es ? 'Contexto' : 'Context', supuesto: es ? 'p supuesto' : 'Assumed p', regla: es ? 'Utilidades' : 'Utilities', actuar: names[lang].act, preguntar: names[lang].ask, abstenerse: names[lang].abstain, humano: es ? 'Intervención humana' : 'Human involvement' };
  const base = FROZEN[s.riskClass];
  const [p, setP] = useState(s.p);
  const [c, setC] = useState(base.c);
  const [k, setK] = useState(base.k);
  const params = { ...base, c, k };
  const action = decide(p, params);
  const u = utilities(p, params);
  return <>
    <section className="card lab-block"><h2>{es ? 'Recorrido hipotético de la regla' : 'Hypothetical policy flow'}</h2>
      <p>{es ? 'Derivado del mismo escenario y de los parámetros congelados. No representa ejecución ni calibración real. Los vetos se explican por separado.' : 'Derived from the same scenario and frozen parameters. It does not represent execution or real calibration. Vetoes are explained separately.'}</p>
      <div className="brain-route">
        <svg className="lab-flow" viewBox="0 0 340 242" role="img" aria-label={flow.steps.map(x=>labels[x.node]).join(' → ')}>
          <defs><radialGradient id="pulse"><stop stopColor="currentColor" stopOpacity=".4"/><stop offset="1" stopColor="currentColor" stopOpacity="0"/></radialGradient></defs>
          <g fill="none" stroke="currentColor" strokeWidth="1.2" opacity=".44">
            <path d="M160 179Q139 176 120 190Q104 208 82 184C48 192 22 172 27 142C5 117 20 81 44 74Q58 36 96 38Q121 11 154 27Q185 8 216 29Q265 22 278 59Q318 71 313 109C335 142 300 177 265 170Q252 210 207 198L224 228L200 231L176 201Z"/>
            <path d="M44 74Q89 60 83 99T120 143Q146 147 160 179M96 38Q85 58 125 67T135 110M154 27Q180 39 150 75M216 29Q170 50 186 98T163 142M278 59Q243 42 230 91Q217 121 191 119M313 109Q275 82 260 120Q245 148 206 138M27 142Q41 116 70 135T82 184M120 190Q114 169 91 166M265 170Q241 150 203 170Q187 177 176 201M259 182Q230 168 205 180M250 192Q232 181 213 190"/>
          </g>
          {flow.steps.map((step,i)=>{
            const positions = [[46,114],[107,65],[149,128],[215,68],[275,129],[224,182]] as const;
            const [x,y] = positions[i]!;
            const prev = positions[i-1];
            const color = i >= 4 ? 'var(--'+flow.outcome+')' : i===3 ? 'var(--ask)' : 'var(--ink)';
            return <g key={step.node} color={color} opacity={i<=flow.index?1:.36}>
              {prev && <line x1={prev[0]} y1={prev[1]} x2={x} y2={y} stroke="currentColor" strokeDasharray={i>flow.index?'3 5':undefined} strokeWidth="1.6"/>}
              {i===flow.index && <circle cx={x} cy={y} r="41" fill="url(#pulse)"/>}
              <circle cx={x} cy={y} r="13" stroke="currentColor" strokeWidth={i===flow.index?3:1} fill="var(--bg)"/>
              <text x={x} y={y+5} textAnchor="middle" fill="currentColor" fontSize="13">{i+1}</text>
            </g>;
          })}
        </svg>
        <ol>{flow.steps.map((step,i)=><li key={step.node} aria-current={i===flow.index?'step':undefined}>{labels[step.node]}</li>)}</ol>
      </div>
      <p aria-live="polite">{es ? 'Paso' : 'Step'} {flow.index+1}/{flow.steps.length}: {labels[flow.steps[flow.index]!.node]}</p>
      <div className="lab-choices"><button className="btn" disabled={flow.status==='done'} onClick={()=>setFlow(f=>stepFlow(f, SEGMENT_SECONDS))}>{es ? 'Siguiente paso' : 'Next step'}</button><button className="btn" onClick={()=>setFlow(makeFlow())}>{es ? 'Reiniciar recorrido' : 'Reset flow'}</button></div>
    </section>
    <details className="card lab-block"><summary>{es ? '¿Qué cambiaría esta decisión?' : 'What would change this decision?'}</summary>
      <p>{es ? 'Exploración hipotética: estos controles no cambian el escenario ni los parámetros congelados de la política publicada. p representa comprensión, no éxito al ejecutar. Costos en unidades de utilidad.' : 'Hypothetical exploration: these controls do not change the scenario or the published policy’s frozen parameters. p represents understanding, not execution success. Costs are in utility units.'}</p>
      {([{id:'p',label:es?'Confianza supuesta p':'Assumed confidence p',value:p,max:1,step:.001,set:setP},{id:'c',label:es?'Costo de equivocarse c':'Error cost c',value:c,max:8,step:.1,set:setC},{id:'k',label:es?'Costo de preguntar k':'Question cost k',value:k,max:2,step:.01,set:setK}]).map(x=><label className="lab-slider" key={x.id}>{x.label}: {fmt(x.value,3,lang)}<input type="range" min="0" max={x.max} step={x.step} value={x.value} onChange={e=>x.set(Number(e.target.value))}/></label>)}
      <div className="lab-gauge-wrap"><Gauge params={params} p={p} action={action} label={es?'Sensibilidad hipotética':'Hypothetical sensitivity'} ticks lang={lang}/></div>
      <p aria-live="polite">{es?'Decisión exploratoria':'Exploratory decision'}: {names[lang][action]}. {Object.entries(u).map(([a,v])=>`${names[lang][a as Action]}: ${fmt(v,3,lang)}`).join(' · ')}</p>
      <button className="btn" onClick={()=>{setP(s.p);setC(base.c);setK(base.k);}}>{es?'Restablecer supuestos':'Reset assumptions'}</button>
    </details>
  </>;
}

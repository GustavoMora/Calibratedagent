import {it,expect} from 'vitest';
import {createElement} from 'react';
import {renderToString} from 'react-dom/server';
import {rounds,summarize} from '../src/components/lab/Challenge';
import {Gauge} from '../src/components/ui/Gauge';
import {FROZEN,decide} from '../src/domain/decisionModel';

it('covers five levels and all decisions with zero regret for matching answers',()=>{
  expect(rounds.map(r=>r.level)).toEqual([1,2,3,4,5]);
  const rows=summarize(rounds.map(scenario=>({scenario,choice:decide(scenario.p,FROZEN[scenario.riskClass])})));
  expect(new Set(rows.map(r=>r.best)).size).toBe(3);
  expect(rows.every(r=>r.direction===0 && r.gap===0)).toBe(true);
});
it('distinguishes autonomy from expected opportunity cost',()=>{
  const rows=summarize([{scenario:rounds[4]!,choice:'act'},{scenario:rounds[0]!,choice:'abstain'}]);
  expect(rows.map(r=>r.direction)).toEqual([2,-2]);
  expect(rows[0]!.gap).toBeCloseTo(2);
});
it('only displays the winning frontier when asking is dominated',()=>{
  const html=renderToString(createElement(Gauge,{params:{...FROZEN.alto,k:.8},p:.9,action:'act',label:'test',ticks:true}));
  expect(html).toContain('p₀ 0,800');
  expect(html).not.toMatch(/pₐ|p\*/);
});

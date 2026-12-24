// Teaches lib/mind.js what each habit, and a heavy moment, sounds like. Run: node train/train.mjs
// The examples were written by Claude, not collected from people.
import { readFileSync, writeFileSync } from 'node:fs'; import { initModel } from '@energetic-ai/embeddings'; import { modelSource } from '@energetic-ai/model-embeddings-en';
const L=(f)=>readFileSync(new URL(`examples/${f}.txt`, import.meta.url),'utf8').trim().split('\n'); const m=await initModel(modelSource);
export const prep=(s)=>s.toLowerCase().replace(/[’‘'`]/g,'').replace(/[^\p{L}\p{N}\s?]/gu,' ').replace(/\s+/g,' ').trim();
const norm=(v)=>{const n=Math.hypot(...v);return v.map((x)=>x/n)}; export const emb=async(a)=>(await m.embed(a.map(prep))).map((v)=>norm([...v]));
export function fit(P,N,W,l2=0.0015,it=1500){const d=P[0].length,X=[...P,...N],y=[...P.map(()=>1),...N.map(()=>0)],wp=N.length?W.reduce((a,b)=>a+b,0)/P.length:1,ws=[...P.map(()=>wp),...W],S=ws.reduce((a,b)=>a+b,0);let w=new Float64Array(d),b=0;
 for(let t=0;t<it;t++){const g=new Float64Array(d);let gb=0;for(let i=0;i<X.length;i++){let z=b;for(let j=0;j<d;j++)z+=w[j]*X[i][j];const e=(1/(1+Math.exp(-z))-y[i])*ws[i]/S;gb+=e;for(let j=0;j<d;j++)g[j]+=e*X[i][j]}const lr=8;for(let j=0;j<d;j++)w[j]-=lr*(g[j]+l2*w[j]);b-=lr*gb}return{w:[...w],b}}
export const score=(c,v)=>{let z=c.b;for(let j=0;j<v.length;j++)z+=c.w[j]*v[j];return 1/(1+Math.exp(-z))};
const H=['options','facts','view','wrong','cost','test','stuck','harsh','spiral'],E={};for(const f of [...H,'plain','danger','hurt','heavy','ordinary'])E[f]=await emb(L(f));
export const C={};for(const h of H){const N=[...E.plain,...E.ordinary],o=H.filter((x)=>x!==h).flatMap((x)=>E[x]);C[h]=fit(E[h],[...N,...o],[...N.map(()=>1),...o.map(()=>.35)])}
const calm=[...E.ordinary,...E.plain,...H.flatMap((h)=>E[h])],cw=[...E.ordinary.map(()=>1.5),...E.plain.map(()=>1),...H.flatMap((h)=>E[h].map(()=>.4))];C.worry=fit([...E.danger,...E.hurt,...E.heavy],calm,cw);
if(process.argv[1].endsWith('train.mjs'))writeFileSync(new URL('../lib/weights.js',import.meta.url),`// Made by train/train.mjs. One small classifier for each habit, plus one for heavy or worrying words.\nexport const WEIGHTS = ${JSON.stringify(Object.fromEntries(Object.entries(C).map(([k,c])=>[k,{b:+c.b.toFixed(4),w:c.w.map((x)=>+x.toFixed(3))}])))};\n`);

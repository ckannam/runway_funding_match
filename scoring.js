'use strict';
// ── rubric v2, ported from the summer build (scoring.js) ──
const W={p:.55,sc:.30,sec:.15},K=3,STATED_MAX=.75;
function pf(v,c){
 if(!v.port.length)return null;
 let cr=0;const hits=[];
 for(const [n,d,st] of v.port){
  const main=d.includes(c.doms[0]),any=d.some(x=>c.doms.includes(x));
  if(!any)continue;
  let w=.5;
  if(st!=null){const dist=Math.abs(RUNG[st]-0);w=dist===0?1:dist===1?.75:.5}
  if(!main)w*=.5;
  cr+=w;hits.push(n);
 }
 return {score:1-Math.exp(-cr/K),hits};
}
function stage(v){return v.stages.includes('pre-seed')?1:v.stages.includes('seed')?.5:0}
function check(v){if(!v.check||v.check.min==null)return .5;const m=v.check.min;return m<=1?1:m<=3?.6:.3}
function sector(v,c){
 if(v.any)return {s:.5,shared:[]};
 const p=c.doms.filter(d=>v.pri.includes(d)),s=c.doms.filter(d=>v.sec.includes(d));
 return {s:p.includes(c.doms[0])?1:p.length?.75:s.length?.5:0,shared:[...new Set([...p,...s])]};
}
function fit(v,c){
 const P=pf(v,c),sec=sector(v,c),sc=.5*stage(v)+.5*check(v);
 // no portfolio evidence -> 'stated' basis, capped below Strong (summer rule)
 const score=P?W.p*P.score+W.sc*sc+W.sec*sec.s:Math.min(STATED_MAX,(W.sc*sc+W.sec*sec.s)/(W.sc+W.sec));
 return {v,score,P,sc,sec};
}

// ── bring-your-own PitchBook export (parsed locally; mirrors summer scripts/ingest_pitchbook.js) ──
function parseCSV(t){const rows=[];let row=[],cur='',q=false;for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c=='"'){if(t[i+1]=='"'){cur+='"';i++}else q=false}else cur+=c}else if(c=='"')q=true;else if(c==','){row.push(cur);cur=''}else if(c=='\n'){row.push(cur);rows.push(row);row=[];cur=''}else if(c!='\r')cur+=c}if(cur||row.length){row.push(cur);rows.push(row)}return rows}
const PB_STAGE={'Angel (individual)':['pre-seed'],'Accelerator/Incubator':['pre-seed'],'Seed Round':['seed'],'Restart - Early VC':['seed'],'Early Stage VC':['A','B'],'Later Stage VC':['B+'],'Restart - Later VC':['B+']};
const PB_DOM=[[/artificial intelligence|machine learning|saas|enterprise|software|big data|legal tech/i,'ai'],[/fintech|payments|blockchain|crypto|insurtech|lending|financial/i,'fin'],[/neuro|brain|mental health/i,'neuro'],[/digital health|healthtech|mhealth|healthcare technology|healthcare services|healthcare devices|wearable/i,'dh'],[/life sciences|biotech|pharma|drug discovery|synthetic biology|genomics|diagnostic/i,'bio'],[/robot|drone|industrial technology|manufactur|autonomous|hardware/i,'robot'],[/clean ?tech|climate|energy|mobility tech|carbon|battery/i,'energy'],[/agtech|foodtech|agricultur|food/i,'ag'],[/cyber|security|privacy/i,'cyber'],[/femtech|women/i,'women'],[/consumer|b2c|e-commerce|fitness/i,'consumer']];
const norm=n=>n.toLowerCase().replace(/&/g,'and').replace(/\b(ventures?|capital|partners|vc|management|llc|fund|the)\b/g,'').replace(/[^a-z0-9]/g,'');
function ingest(text){
 const rows=parseCSV(text),H=rows.findIndex(r=>r.some(c=>/Investor ID/i.test(c)));
 if(H<0)throw new Error('No "Investor ID" column found. Export a PitchBook investor search with Search Result Columns.');
 const h=rows[H].map(x=>x.trim()),col=n=>h.indexOf(n),g=(r,n)=>(r[col(n)]||'').trim();
 const out=BASE.map(v=>({...v})),byName=new Map(out.map(v=>[norm(v.name),v]));let merged=0,added=0;
 for(const r of rows.slice(H+1)){
  const name=g(r,'Investors');if(!name)continue;
  const types=g(r,'Preferred Investment Types').split(',').map(x=>x.trim()).filter(Boolean);
  const stages=[...new Set(types.flatMap(t=>PB_STAGE[t]||[]))];
  const amt=g(r,'Preferred Investment Amount').match(/([\d.]+)\s*-\s*([\d.]+)/);
  const secText=g(r,'Preferred Verticals')+','+g(r,'Preferred PitchBook Industry');
  const doms=PB_DOM.filter(([re])=>re.test(secText)).map(([,d])=>d);
  const pb={stages,check:amt?{min:+amt[1],max:+amt[2]}:null,doms,desc:g(r,'Description'),hq:g(r,'HQ Location'),n:g(r,'Investments')};
  const ex=byName.get(norm(name));
  if(ex){ // PitchBook wins on descriptive fields; verified portfolio stays
   if(stages.length)ex.stages=stages;if(pb.check)ex.check=pb.check;
   if(doms.length&&!ex.any){ex.pri=doms;ex.sec=[]}
   ex.pbTag=true;merged++;
  }else{
   if(!stages.length&&!doms.length)continue;
   out.push({name,loc:pb.hq||'—',stages:stages.length?stages:['seed'],check:pb.check,pri:doms,sec:[],note:(pb.desc||'From your PitchBook export.').slice(0,240),port:[],pbTag:true});added++;
  }
 }
 return {out,merged,added};
}

// ── shared helpers (tiers match summer fitTier) ──
function fitTier(s){return s>=.8?{label:'Strong fit',cls:'strong'}:s>=.6?{label:'Good fit',cls:'good'}:{label:'Possible fit',cls:'possible'}}
const ranked=c=>VC.map(v=>fit(v,c)).filter(r=>r.sec.s>0||(r.P&&r.P.hits.length)).sort((a,b)=>b.score-a.score);

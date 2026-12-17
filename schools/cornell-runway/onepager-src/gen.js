const fs=require('fs'),path=require('path');
const {build,r,P,B,kv,flag,Packer}=require('./build.js');
// School-specific one-pager generator. Reads this school's data and the shared engine.
const SCHOOL=path.resolve(__dirname,'..'),ROOT=path.resolve(SCHOOL,'../..');
const J=f=>JSON.parse(fs.readFileSync(path.join(SCHOOL,'data',f),'utf8'));
const TAX=JSON.parse(fs.readFileSync(path.join(ROOT,'engine/taxonomy.json'),'utf8'));
const scorer=require(path.join(ROOT,'engine/score.js')).createScorer(JSON.parse(fs.readFileSync(path.join(ROOT,'rubrics/v2.json'),'utf8')),TAX);
const INV=J('investors.json'),GR=J('grants.json'),OV=J('overrides.json');
const DOM=Object.fromEntries(Object.entries(TAX.domains).map(([k,d])=>[k,d.label]));
const CO=J('startups.json').map(s=>({...s,doms:s.domains,desc:s.description}));
const ranked=c=>scorer.rankInvestors(INV,c,OV).map(x=>({...x,v:x.inv}));
const fitTier=s=>scorer.tier(s);
fs.mkdirSync('out',{recursive:true});
const C=require('./content.js');
const RED='B31B1B';
const rich=(s,size)=>s.split(/(\*\*[^*]+\*\*)/).filter(Boolean).map(x=>x.startsWith('**')?r(x.slice(2,-2),{bold:true,color:RED,size}):r(x,{size}));
const out={};
for(const c of CO){
  const k=C[c.name]; if(!k) continue;
  const name=k.name||c.name.replace(/ Inc\.$/,'');
  const top=ranked(c).slice(0,3);
  const grants=GR.filter(g=>g.domains.some(d=>c.domains.includes(d))).map(g=>g.name.replace(' (America’s Seed Fund)',''));
  const founders=c.founders;
  const doc={name,tagline:k.tag,sectorLabels:c.doms.map(d=>DOM[d].toUpperCase()),statusPill:`PRE-SEED · ${c.cohort} RUNWAY ${c.track.toUpperCase()}`,
   left:[['UNMET NEED',k.need.map(x=>rich(x))],['THE TECHNOLOGY',k.tech.map(x=>rich(x))],['MARKET BACKGROUND',[P(rich(k.market))]],['VALIDATION & TRACTION',k.trac.map(x=>rich(x))],
     ['DEVELOPMENT STATUS',[P([r('Stage: ',{bold:true,color:RED}),r(`Pre-seed, ${c.cohort} Runway ${c.track}. `),r('Funding: ',{bold:true,color:RED}),r('none disclosed.')]),flag(k.flag+' Confirm with the founders before sharing.')]]],
   right:[['FOUNDERS',[...(founders.length?founders.map((f,i)=>P([r(f,{bold:true,size:17}),r(i===0?' · Founder':' · Co-founder',{size:15,color:'595959'})],{after:30})):[P(r('Not listed publicly',{size:16,it:true}))]),flag('Founder backgrounds not summarized here.')]],
     ['KEY METRICS',[kv('STAGE','Pre-seed'),kv('RUNWAY COHORT',c.cohort),kv('TRACK',c.track.replace('Technology Founders Pilot','Founders Pilot')),kv('SECTOR',DOM[c.doms[0]].split(' ')[0])]],
     ['TOP FUNDER MATCHES',[P(r('From the Runway funder match tool (public data, Dec 2026)',{size:14,it:true,color:'595959'}),{after:60}),...top.map(x=>kv(x.v.name.replace(' / Red Bear Ventures',''),`${x.score.toFixed(2)} · ${fitTier(x.score).label.split(' ')[0]}`)),
       P([r('Grant fit: ',{size:16,bold:true}),r(grants.join(', ')||'none matched',{size:16})],{before:60})]],
     ['WHY IT WINS',k.why.map(([a,b])=>[r(a,{bold:true,color:RED,size:16}),r(' — '+b,{size:16})])],
     ['CONTACT',[P(r('Via the Cornell Tech Runway program',{size:16}),{after:20})]]],
   footer:`Prepared by Cole Kannam, Duke '27, from public sources: ${k.src.join('; ')}. Funder scores from the Runway Funder Match tool. Independent project, not affiliated with or endorsed by Cornell Tech or ${name}.`};
  const file=name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\(name tb[ad]\)/i,'').trim().replace(/[^A-Za-z0-9]+/g,'_').replace(/_+$/,'')+'_One_Pager.docx';
  out[c.name]=file;
  Packer.toBuffer(build(doc)).then(b=>fs.writeFileSync(path.join('out',file),b));
}
fs.writeFileSync('map.json',JSON.stringify(out,null,1));

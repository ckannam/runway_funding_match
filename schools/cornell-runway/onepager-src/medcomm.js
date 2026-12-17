const {build,r:t,P,B,kv,flag,Packer}=require('./build.js');const fs=require('fs');
const b=(x)=>t(x,{bold:true,color:'B31B1B'});
const c={
 name:'MedComm Health',
 tagline:'A voice AI care agent that calls every heart failure patient in the days after discharge',
 sectorLabels:['DIGITAL HEALTH','AI & ENTERPRISE SOFTWARE'],
 statusPill:'PRE-SEED · 2026 RUNWAY SPINOUT · NYC',
 left:[
  ['UNMET CLINICAL NEED',[
   B([t('The days after discharge are the riskiest for heart failure patients, and decline often starts as a missed follow-up or medication mix-up. Understaffed teams reach only about '),b('1 in 3 patients'),t(' by phone.')]),
   B([t('Medicare\'s '),b('Hospital Readmissions Reduction Program'),t(' cuts payments to hospitals with too many 30-day heart failure readmissions.')])]],
  ['THE TECHNOLOGY',[
   B([t('"Heather", an AI care agent, calls each patient within days of discharge and works through a '),b('protocol written by clinicians'),t(': care plan, medications, follow-up booking, home needs.')]),
   B([t('Clinical concerns go to a nurse with the call transcript and the reason for escalation. Nurses move from outbound dialing to '),b('reviewing escalations only'),t('.')])]],
  ['MARKET BACKGROUND',[
   P(t('About 6.5 million US adults live with heart failure, and one study found over 40% readmitted within 90 days. Competitor: Linea (backed by Redesign Health and DaVita).'))]],
  ['VALIDATION & TRACTION',[
   B([t('Internal benchmark (Jul 2026): with a generic prompt, a frontier voice model '),b('under-escalated 1 in 6'),t(' post-discharge cases. MedComm\'s workflow reached '),b('100% escalation accuracy'),t(' on clinician-labeled scenarios.')]),
   B([t('Independently red-teamed across '),b('600 adversarial conversations'),t('.')]),
   B([t('An '),b('IRB-approved validation study'),t(' is enrolling now.')]),
   B('Runner-up, Cornell Tech 2026 Startup Awards.')]],
  ['DEVELOPMENT STATUS',[
   P([b('Stage: '),t('Pre-seed, founded 2026, 1–10 employees. '),b('Funding: '),t('none disclosed.')]),
   flag('No customers, pilots, funding or patents found in public sources. Confirm with the founders before sharing.')]]
 ],
 right:[
  ['FOUNDERS',[
   P([t('Royi Rozen',{bold:true,size:17}),t(' · Founder & CEO',{size:15,color:'595959'})],{after:30}),
   P([t('Rishabh Patel',{bold:true,size:17}),t(' · Co-founder',{size:15,color:'595959'})],{after:30}),
   P([t('Brock Daniels',{bold:true,size:17}),t(' · Co-founder',{size:15,color:'595959'})],{after:50}),
   flag('Founder backgrounds aren\'t public.')]],
  ['KEY METRICS',[kv('STAGE','Pre-seed'),kv('FOUNDED','2026'),kv('RED-TEAM CONVERSATIONS','600'),kv('ESCALATION ACCURACY','100% (internal)')]],
  ['TOP FUNDER MATCHES',[
   P(t('From the Runway funder match tool (public data, Dec 2026)',{size:14,it:true,color:'595959'}),{after:60}),
   kv('Primary Venture Partners','74 · Good'),kv('SOSV','62 · Good'),kv('Lux Capital','59 · Possible'),
   P([t('Grant fit: ',{size:16,bold:true}),t('NIH SBIR/STTR',{size:16})],{before:60})]],
  ['WHY IT WINS',[
   B([t('Safety first',{bold:true,color:'B31B1B',size:16}),t(' — clinician-written protocols with measured escalation accuracy')]),
   B([t('Clear buyer',{bold:true,color:'B31B1B',size:16}),t(' — hospitals penalized for heart failure readmissions')]),
   B([t('Lighter staffing',{bold:true,color:'B31B1B',size:16}),t(' — nurses review only the escalated calls')])]],
  ['CONTACT',[P(t('medcomm.ai',{size:17,bold:true}),{after:20})]]
 ],
 footer:'Prepared by Cole Kannam, Duke \'27, from public sources (f4.fund company profile; Cornell Tech Runway 2026 announcement; CMS; HLTH). Company figures are self-reported. Not affiliated with or endorsed by Cornell Tech or MedComm.'
};
Packer.toBuffer(build(c)).then(buf=>fs.writeFileSync(require('path').join(__dirname,'../one-pagers/MedComm_Health_One_Pager.docx'),buf));

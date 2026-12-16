'use strict';
// Runway startups, investors (verified public portfolio samples), grant programs and sources.
const DOM={ai:'AI & enterprise software',fin:'Fintech',dh:'Digital health',neuro:'Neurotech & brain health',bio:'Bio & research tools',robot:'Robotics & hardware',energy:'Energy & climate',ag:'Agtech & food',cyber:'Security',women:"Women's health",consumer:'Consumer'};
const RUNG={'pre-seed':0,seed:1,A:2,B:3,'B+':3};

const S=[
 ['Cornell Tech, "Runway startups 2026" (Sep 22, 2026)','https://tech.cornell.edu/news/cornell-tech-runway-startups-2026/'],
 ['Cornell Tech, 2025 Runway and Spinout cohort','https://tech.cornell.edu/news/cornell-tech-runway-spinouts'],
 ['Cornell Chronicle, 2025 Startup Awards (gymii.ai, Reforma)','https://news.cornell.edu/node/330964'],
 ['Cornell Tech, 2025 Startup Awards (CreditQuant AI, SAIL)','https://tech.cornell.edu/news/cornell-tech-startup-awards-2025'],
 ['Fortune via AOL, Work-Bench $160M Fund IV','https://www.aol.com/bench-160-million-venture-fund-120021681.html'],
 ['CB Insights, Work-Bench investments','https://www.cbinsights.com/investor/work-bench'],
 ['TechCrunch, Work-Bench Fund IV (Spring Health, Socure)','https://techcrunch.com/2025/05/13/new-york-focused-vc-work-bench-has-raised-a-fresh-160m'],
 ['Pulse 2.0, Primary $625M Fund V','https://pulse2.com/primary-venture-partners-launches-625-million-fund-v/amp/'],
 ['VC Backed, Primary Venture Partners portfolio','https://www.vcbacked.co/directory/investors/primary-venture-partners'],
 ['Axios Pro, EZ Health seed (Primary)','https://www.axios.com/pro/health-tech-deals/2026/09/08/ez-health-emerges-stealth-26m-senior-care-navigation'],
 ['TechCrunch, Lux Capital $1.5B fund','https://techcrunch.com/2026/01/07/lux-capital-lands-1-5-billion-for-its-largest-fund-ever'],
 ['VC Backed, Lux Capital medical portfolio','https://www.vcbacked.co/directory/investors/lux-capital/medical'],
 ['VC Backed, Lux Capital portfolio (Bluenote Health)','https://www.vcbacked.co/directory/investors/lux-capital?page=3'],
 ['PR Newswire, Digitalis $100M fund','https://www.prnewswire.com/news-releases/digitalis-launches-100-million-fund-focused-on-human-health-300384958.html'],
 ['F4, Digitalis Ventures stages','https://f4.fund/firms/digitalis-ventures'],
 ['Betaworks Ventures','https://www.betaworks.com/ventures'],
 ['TechCrunch, Betaworks Fund III','https://techcrunch.com/2025/07/22/betaworks-third-fund-closes-at-66m-to-invest-in-early-stage-ai-startups'],
 ['TechCrunch, Red Bear Angels check size','https://techcrunch.com/?p=1220252'],
 ['Cornell Alumni, Red Bear Angels (Biotia)','https://alumni.cornell.edu/article/red-bear-angels-investing-in-innovation'],
 ['PRLog, Red Bear Ventures launch (Pacific Fusion, Adro)','https://business.mammothtimes.com/mammothtimes/article/prlog-2025-7-21-introducing-red-bear-ventures-rbv-a-new-community-first-investment-platform-investing-exclusively-in-cornell-affiliated-companies'],
 ['SOSV, "We Are SOSV"','https://indiebio.co/we-are-sosv'],
 ['SOSV, iOrganBio seed','https://sosv.com/iorganbio-emerges-from-stealth-with-2m-and-launches-the-1st-ai-powered-cell-manufacturing-platform/'],
 ['SOSV, fund close (OpenShelf, Opentrons)','https://indiebio.co/author/indiebio-team'],
 ['FemTech Insider, Kiara Health pre-seed (Coyote)','https://femtechinsider.com/kiara-health-secures-pre-seed-funding-for-personalized-fertility-platform/'],
 ['FemTech World, Hera Biotech seed (Coyote)','https://www.femtechworld.co.uk/?p=4124'],
 ['Mercury, Coyote Ventures stages','https://mercury.com/investor-database/jessica-karr'],
 ['F4, Clocktower activity (Fuse)','https://f4.fund/firms/clocktower-technology-ventures/activity'],
 ['VC Backed, Clocktower portfolio','https://www.vcbacked.co/directory/investors/clocktower-technology-ventures?page=2'],
 ['CB Insights, Congruent Ventures (Ezra)','https://www.cbinsights.com/investor/congruent-ventures'],
 ['Mass Investor Database, Congruent deals','https://massinvestordatabase.com/Congruent+Ventures/investmentfirm.php'],
 ['ImpactAlpha, Congruent Fund III stages','https://impactalpha.com/congruent-ventures-rakes-in-275-million-for-its-third-climate-tech-fund/'],
 ['Causeartist, Congruent check size','https://www.causeartist.com/funders/congruent-ventures'],
 ['CB Insights, Nexus NeuroTech Ventures (NeuraWorx)','https://www.cbinsights.com/investor/nexus-neurotech-ventures'],
 ['Dealroom, Serendipity Impact brain-health fund','https://dealroom.co/news/178748-serendipity-impact-reveals-five-startups-from-its-8m-brain-health-fund/'],
 ['SBA, SBIR/STTR reauthorization','https://www.sba.gov/article/2026/04/13/administrator-loeffler-applauds-sbir-sttr-reauthorization'],
 ['Crowell & Moring, SBIR/STTR reauthorized after lapse','https://www.crowell.com/en/insights/client-alerts/sbirsttr-programs-reauthorized-after-six-month-lapse'],
 ['NY Governor, 2026 Grow-NY winners','https://governor.ny.gov/news/governor-hochul-announces-2026-winners-selected-eighth-round-3-million-grow-ny-food-and'],
 ['Dealroom, Grow-NY winner terms','https://dealroom.co/news/172699-ithacas-cryobio-lands-500k-in-grow-nys-3m-agtech-contest/']
];

// [name, founders, cohort, track, domains (main first), description]
const CO=[
 ['L2 Labs','Andrew Bell','2025','Startup Postdoc',['ai'],'Task-specific language models, data mapping and information reliability tools.'],
 ['Enhansys','Andrea Fusco, Domenico Gioffrè','2025','Startup Postdoc',['energy','ai'],"One platform for energy professionals' software tools, with an AI co-pilot for energy modeling and optimization."],
 ['Blockchain venture (name TBA)','Ming-Chang Chiu','2025','Startup Postdoc',['fin'],'Blockchain-based auditing protocol that lets autonomous agents from different parties transact on a verifiable, decentralized network.'],
 ['Budbreak Innovations','Ertai Liu, Jonathan Moon','2025','Startup Postdoc',['ag','robot'],'Vineyard robots, starting with scouting for disease detection and yield estimation.'],
 ['Néa Fertility','Olivia Mendivil Ramos','2025','Startup Postdoc',['women','dh'],'Reproductive-medicine platform that trains foundation AI models on omics, clinical history and lifestyle data to personalize fertility care.'],
 ['RemNeuro','Nikolay Lukyanchikov','2025','Startup Postdoc',['neuro','dh'],'Compact chair-based hardware plus workflow software that standardizes neurological exams and tracks objective patient progress.'],
 ['Moon Wave','Yiran Zhao','2025','Startup Postdoc',['neuro','dh','consumer'],'CalmingBeats: a wearable that detects anxiety through mobile sensing and delivers calming biofeedback vibrations on the wrist.'],
 ['SAIL','Chansam Kim, Olivia Mei, William J. Reid, Salik Tehami, Ali Raza','2025','Spinout',['ai'],'AI trade compliance that automates tariff classification, duty optimization and regulatory monitoring.'],
 ['gymii.ai','Selina Li, Zach Zhong, Alex Taic','2025','Spinout',['consumer','dh'],'Nutrition tracking app that analyzes meals instantly, with a social feed and streaks.'],
 ['CreditQuant AI','Adam Liu','2025','Spinout',['fin','ai'],'Automated commercial credit underwriting that parses financials, calculates risk ratios and drafts credit memos.'],
 ['Reforma','Courtney Clapper','2025','Spinout',['consumer','ai'],'AI personal trainer that uses computer vision for form correction and performance tracking.'],
 ['Understood','Pehuén Moure','2026','Startup Postdoc',['dh','ai'],'Personalized AI speech models for people with speech impairments.'],
 ['Cool Labs Inc.','Dawei Liang','2026','Startup Postdoc',['bio','ai'],'AI workflow that reads real-time clinical trial data for biotech teams.'],
 ['Instant Bio Inc.','Louis Paone','2026','Startup Postdoc',['bio'],'Patient-derived organoid-on-chip models for preclinical drug testing.'],
 ['Wrench Robotics','Kwesi Rutledge','2026','Startup Postdoc',['robot','ai'],'Evaluation and benchmarking tools for robotics teams.'],
 ['Chart-structure venture (name TBD)','Brianna Wimer','2026','Startup Postdoc',['ai'],'Technology that recognizes chart and diagram structure, starting with accessibility tools.'],
 ['MedSimAI','Yann Hicke','2026','Technology Founders Pilot',['dh','ai'],'AI-simulated patients and feedback for training and assessing health professionals.'],
 ['Cradle','Mehrnaz Sabet','2026','Technology Founders Pilot',['robot','ai'],'Predictive AI that helps autonomous robots anticipate and recover from failures.'],
 ['Custos','Carlos Guerrero, Chloe Wang','2026','Spinout',['fin','cyber'],'Secure management of business-to-business payments made by AI agents.'],
 ['Lola','Bjorn Langer, Zane Mroue, Andrea Solano Abello','2026','Spinout',['ai'],'AI decision engine that turns expertise into repeatable workflows, starting with legal operations.'],
 ['Aiseptor','Sanjay Ram, Akshay Aggarwal, Divya Bhanushali, Sudhakar Padmanaban','2026','Spinout',['cyber','ai'],'Temporary security layer that blocks unauthorized AI tools during remote assessments.'],
 ['Kindred Intelligence Inc.','Julia Klingberg, Aagam Bakliwal','2026','Spinout',['bio','ai'],'AI reasoning engine that turns thousands of pages of medical device regulation into structured, traceable checklists.'],
 ['MedComm Health Inc.','Royi Rozen, Rishabh Patel, Brock Daniels','2026','Spinout',['dh','ai'],'Voice AI care agent that calls heart failure patients for 30 days after discharge and alerts clinicians when answers suggest deterioration.'],
 ['CoagHealth','Medi Tolou','2026','Spinout',['dh','ai'],'Predicts blood clot risk in cancer patients up to nine days ahead using only routine lab work, developed with Weill Cornell Medicine.']
].map(([name,founders,cohort,track,doms,desc],i)=>({id:i,name,founders,cohort,track,doms,desc}));

// Investors. check in $M (null = not published). port: [name, domains, stage|null, source#]
const BASE=[
 {name:'Work-Bench',loc:'New York',stages:['pre-seed','seed'],check:{min:2,max:6},pri:['ai','cyber'],sec:['fin'],note:'NYC enterprise seed fund. Its $160M Fund IV leads $2M to $6M pre-seed and seed rounds.',port:[['Chamelio (legal intelligence)',['ai'],'seed',6],['Socure (identity verification)',['cyber','fin'],null,7],['Spring Health (mental health)',['dh'],null,7]],src:[5,6,7]},
 {name:'Primary Venture Partners',loc:'New York',stages:['pre-seed','seed'],check:{min:0.1,max:5},pri:['ai','fin','dh'],sec:['consumer'],note:'NYC seed firm that leads pre-seed and seed rounds. Closed a $625M Fund V in Feb 2026.',port:[['Valerie Health (AI front office for providers)',['dh','ai'],'seed',9],['Tabs (AI revenue automation for B2B finance)',['fin','ai'],'seed',9],['EZ Health (senior-care navigation)',['dh'],'seed',10],['Zero (AI CRM)',['ai'],'seed',9]],src:[8,9,10]},
 {name:'Lux Capital',loc:'New York & Menlo Park',stages:['seed','A','B'],check:{min:1,max:15},pri:['robot','neuro','bio','ai'],sec:['dh','energy'],note:'Deep-tech firm that invests from seed to growth. Raised a $1.5B fund in Jan 2026.',port:[['Physical Intelligence (robot AI)',['robot','ai'],'B+',11],['Cala Health (wearable neuromodulation)',['neuro','dh'],null,12],['Frontera Health (AI for autism care)',['dh','ai'],'seed',12],['Bluenote Health (AI for life sciences)',['bio','ai'],'seed',13]],src:[11,12,13]},
 {name:'Digitalis Ventures',loc:'New York',stages:['pre-seed','seed','A','B'],check:{min:0.25,max:50},pri:['dh','bio'],sec:['consumer'],note:'NYC health fund that invests from pre-seed through growth.',port:[['CareDox (school health platform)',['dh'],null,14],['Girihlet (T-cell sequencing)',['bio'],null,14]],src:[14,15]},
 {name:'Betaworks Ventures',loc:'New York',stages:['pre-seed','seed'],check:{min:0.25,max:0.75},pri:['ai'],sec:['consumer'],note:'Pre-seed and seed checks of $250K to $750K. Its Camp program invests up to $500K per company.',port:[['Hugging Face (started in Betaworks Camp)',['ai'],'pre-seed',17],['Granola (AI notes)',['ai','consumer'],null,17]],src:[16,17]},
 {name:'Red Bear Angels / Red Bear Ventures',loc:'New York',stages:['seed','A','B'],check:{min:0.25,max:0.5},pri:[],sec:[],any:true,cornell:true,note:'Cornell alumni investors. They back only Cornell-affiliated founders, in any sector.',port:[['Pacific Fusion (fusion power)',['energy'],'A',20],['Adro (virtual bank)',['fin'],'seed',20],['Biotia (pathogen genomics)',['bio','dh'],'seed',19]],src:[18,19,20]},
 {name:'SOSV (SOSV NY / HAX)',loc:'New York & Newark',stages:['pre-seed','seed'],check:{min:0.15,max:0.5},pri:['bio','robot'],sec:['ag','energy','dh'],note:"Pre-seed checks of $150K to $500K, plus lab space at 7 Penn Plaza (the program formerly called IndieBio NY).",port:[['iOrganBio (AI cell and organoid manufacturing)',['bio'],'seed',22],['OpenShelf (healthcare inventory robots)',['robot','dh'],'pre-seed',23],['Opentrons (lab robots)',['bio','robot'],'pre-seed',23]],src:[21,22,23]},
 {name:'Coyote Ventures',loc:'San Francisco',stages:['pre-seed','seed','A'],check:null,pri:['women'],sec:['dh','consumer'],note:"Early-stage women's health fund. Every CEO in its portfolio is a woman.",port:[['Kiara Health (AI fertility care)',['women','dh'],'pre-seed',24],['Hera Biotech (endometriosis diagnostics)',['women'],'seed',25]],src:[24,25,26]},
 {name:'Clocktower Technology Ventures',loc:'Santa Monica',stages:['pre-seed','seed','A','B'],check:null,pri:['fin'],sec:[],note:'Fintech specialist across payments, lending, credit and insurance.',port:[['Fuse (B2B lending infrastructure)',['fin'],null,27],['Ximple (fintech)',['fin'],'seed',28],['WeatherPromise (weather-backed guarantees)',['fin'],'A',28]],src:[27,28]},
 {name:'Congruent Ventures',loc:'San Francisco',stages:['pre-seed','seed','A'],check:{min:1,max:null},pri:['energy','ag'],sec:['fin','ai'],note:'Climate-focused firm that leads pre-seed through Series A, with software and hardware deals.',port:[['GridStrong (grid tech, NY)',['energy'],'seed',30],['Avalanche Energy (fusion)',['energy'],'A',30],['Ezra (AI for asset-backed finance)',['fin','ai'],'seed',29]],src:[29,30,31,32]},
 {name:'Nexus NeuroTech Ventures',loc:'US',stages:['seed'],check:null,pri:['neuro'],sec:['dh'],note:'Neurotech fund for devices, software, diagnostics and clinical data platforms.',port:[['NeuraWorx (CNS neurotech therapy)',['neuro'],'seed',33]],src:[33]},
 {name:'Serendipity Impact VC',loc:'US',stages:['pre-seed','seed'],check:null,pri:['neuro'],sec:['dh'],note:'$8M early-stage fund for brain and mental health technology.',port:[['FIND Neuro (brain-network analysis for epilepsy)',['neuro','dh'],null,34]],src:[34]}
];
let VC=BASE.slice();

const GR=[
 {name:'NIH SBIR/STTR',doms:['dh','neuro','bio','women'],note:'Federal R&D funding for health and life sciences. Reauthorized through Sep 30, 2031, and unused FY2026 funds carry over into FY2027.',src:[35,36]},
 {name:'NSF SBIR/STTR (America’s Seed Fund)',doms:['ai','robot','energy','cyber','bio','ag'],note:'Federal R&D funding for deep-tech startups across most sectors. Same reauthorization through 2031.',src:[35,36]},
 {name:'DOE SBIR/STTR',doms:['energy'],note:'Department of Energy R&D funding for energy technology.',src:[35]},
 {name:'USDA SBIR',doms:['ag'],note:'Department of Agriculture R&D funding for agtech.',src:[35]},
 {name:'DoD SBIR/STTR',doms:['robot','cyber'],note:'Defense R&D funding, relevant for autonomy and security.',src:[35]},
 {name:'Grow-NY competition',doms:['ag'],note:'$3M split among seven agrifood winners, with a $1M grand prize. Winners must operate in the upstate region for at least a year and give Cornell a small equity stake. The next round is planned to open Mar 1, 2027.',src:[37,38]}
];


// One-pagers in one-pagers/Startup One Pagers/ (filled in as they are written)
const ONE_PAGERS={
 "L2 Labs": "L2_Labs_One_Pager.docx",
 "Enhansys": "Enhansys_One_Pager.docx",
 "Blockchain venture (name TBA)": "Agent_Audit_Protocol_One_Pager.docx",
 "Budbreak Innovations": "Budbreak_Innovations_One_Pager.docx",
 "Néa Fertility": "Nea_Fertility_One_Pager.docx",
 "RemNeuro": "RemNeuro_One_Pager.docx",
 "Moon Wave": "Moon_Wave_One_Pager.docx",
 "SAIL": "SAIL_One_Pager.docx",
 "gymii.ai": "gymii_ai_One_Pager.docx",
 "CreditQuant AI": "CreditQuant_AI_One_Pager.docx",
 "Reforma": "Reforma_One_Pager.docx",
 "Understood": "Understood_One_Pager.docx",
 "Cool Labs Inc.": "Cool_Labs_One_Pager.docx",
 "Instant Bio Inc.": "Instant_Bio_One_Pager.docx",
 "Wrench Robotics": "Wrench_Robotics_One_Pager.docx",
 "Chart-structure venture (name TBD)": "Chart_Structure_AI_One_Pager.docx",
 "MedSimAI": "MedSimAI_One_Pager.docx",
 "Cradle": "Cradle_One_Pager.docx",
 "Custos": "Custos_One_Pager.docx",
 "Lola": "Lola_One_Pager.docx",
 "Aiseptor": "Aiseptor_One_Pager.docx",
 "Kindred Intelligence Inc.": "Kindred_Intelligence_One_Pager.docx",
 "CoagHealth": "CoagHealth_One_Pager.docx",
 "MedComm Health Inc.": "MedComm_Health_One_Pager.docx"
};

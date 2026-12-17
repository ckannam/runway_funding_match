import json,glob,collections
# name: (technologyType, diseaseArea, regenMed)   -- Claude's read of each public description; edit freely
P={
# NYU FY24
"Adraxe":("device","neuro_other","neither"),"Anzor Pharmaceuticals":("therapeutic","kidney","neither"),"Autotune Me":("digital_health","neuro_degen","neither"),
"Cara Systems":("digital_health","neuro_other","neither"),"CareTuner":("digital_health","neuro_other","neither"),"E4Life":("device","infectious","neither"),
"Heliotrope Photonics":("energy_climate","none","neither"),"Imagenomix":("diagnostic","cancer","neither"),"KaryoVerse":("life_tools","other","gene_therapy"),
"nOhm":("quantum_semis","none","neither"),"OverT Bio":("therapeutic","cancer","neither"),"Remunix":("therapeutic","autoimmune","neither"),
"SC2 Technology":("cyber","none","neither"),"SonoVoice":("digital_health","other","neither"),"Synko Pharma":("therapeutic","infectious","neither"),
"Unco Therapeutics":("therapeutic","pain_addiction","neither"),"UnMute Enterprises":("digital_health","neuro_other","neither"),"Wonder Galleries":("consumer","none","neither"),
# UCSF Catalyst
"Nexocura":("therapeutic","other","neither"),"Reciprocal Therapeutics":("therapeutic","kidney","neither"),"AngioMind BioSciences":("therapeutic","neuro_degen","neither"),
"Omneo Therapeutics":("therapeutic","cancer","neither"),"TREK-1 agonists for glaucoma":("therapeutic","eye","neither"),"PNRx Bio":("therapeutic","eye","neither"),
"DetruSense":("device","other","neither"),"EpiFUS":("device","neuro_other","neither"),"ICHx System":("device","neuro_other","neither"),"VenoSense":("diagnostic","cardio","neither"),
"FaceShift":("digital_health","peds","neither"),"SpectraHub":("life_tools","other","neither"),"GlioSense":("digital_health","cancer","neither"),"TumorTrace AI":("digital_health","cancer","neither"),
"AirCode":("diagnostic","infectious","neither"),"InformaDerm":("diagnostic","cancer","neither"),"iMET":("diagnostic","cancer","neither"),"Immunectra":("diagnostic","ms","neither"),"RespondRT":("diagnostic","cancer","neither"),
# Querrey
"Amino Cosmetic Peptides":("consumer","none","neither"),"Atrellx":("life_tools","womens","neither"),"HIDENN-AI":("ai_software","none","neither"),"ImmPro":("life_tools","other","neither"),
"Laborecom Therapeutics":("therapeutic","cardio","neither"),"Mattiq":("materials_chem","none","neither"),"Melanyze":("therapeutic","other","neither"),"NylaNova":("materials_chem","none","neither"),
"Third Coast Dynamics":("digital_health","cardio","neither"),"Actinia":("materials_chem","none","neither"),"Aplexis":("therapeutic","blood_cancer","neither"),"ARMA Biosciences":("device","other","neither"),
"Flashpoint Therapeutics":("therapeutic","cancer","gene_therapy"),"GO-Eco":("materials_chem","none","neither"),"Coral Innovations":("materials_chem","none","neither"),"HemoRhythmics":("device","cardio","neither"),
"Opera Bioscience":("synbio","none","neither"),"PreDx Imaging":("diagnostic","other","neither"),"Rhaeos":("device","neuro_other","neither"),"Skyway Biosciences":("diagnostic","other","neither"),
"SNC Therapeutics":("therapeutic","autoimmune","neither"),"Syenex":("synbio","other","gene_therapy"),"Temprian Oncology":("therapeutic","cancer","neither"),"Volexion":("energy_climate","none","neither"),
# Columbia
"CAST Therapeutics":("therapeutic","rare","gene_therapy"),"NebulEASE":("device","other","neither"),"NOVAJoint":("device","other","stem_cell"),"PROscope":("diagnostic","neuro_degen","neither"),
"SAAtient Therapeutics":("therapeutic","blood_cancer","neither"),"Saravir Biopharma":("therapeutic","infectious","neither"),"SME Biosciences":("diagnostic","cancer","neither"),"Synaptic Bio":("therapeutic","cancer","neither"),
"Zip Therapeutics":("therapeutic","blood_cancer","neither"),"ArmChair":("ai_software","none","neither"),"Atom Array Technologies":("quantum_semis","none","neither"),"Pathway Labs (Pathwai)":("digital_health","cardio","neither"),
"Redox Metals":("materials_chem","none","neither"),"SecureFinAI Lab":("ai_software","none","neither"),"Tessellate 2D":("quantum_semis","none","neither"),"Turnover Labs":("energy_climate","none","neither"),
"Proofread Therapeutics":("therapeutic","womens","neither"),"Ariva Bio":("therapeutic","eye","neither"),"DeckTx":("therapeutic","neuro_other","neither"),"Integral Discovery":("therapeutic","eye","neither"),
"Blend Health Technologies":("device","cardio","neither"),"Greenore":("energy_climate","none","neither"),"KAV Labs":("cyber","none","neither"),"Tailored Surveys":("ai_software","none","neither"),
# Cornell Runway
"L2 Labs":("ai_software","none","neither"),"Enhansys":("energy_climate","none","neither"),"Blockchain venture (name TBA)":("cyber","none","neither"),"Budbreak Innovations":("robotics_hardware","none","neither"),
"Néa Fertility":("digital_health","womens","neither"),"RemNeuro":("device","neuro_other","neither"),"Moon Wave":("digital_health","neuro_other","neither"),"SAIL":("ai_software","none","neither"),
"gymii.ai":("consumer","none","neither"),"CreditQuant AI":("ai_software","none","neither"),"Reforma":("consumer","none","neither"),"Understood":("digital_health","neuro_other","neither"),
"Cool Labs Inc.":("ai_software","other","neither"),"Instant Bio Inc.":("life_tools","other","neither"),"Wrench Robotics":("robotics_hardware","none","neither"),"Chart-structure venture (name TBD)":("ai_software","none","neither"),
"MedSimAI":("digital_health","other","neither"),"Cradle":("robotics_hardware","none","neither"),"Custos":("cyber","none","neither"),"Lola":("ai_software","none","neither"),"Aiseptor":("cyber","none","neither"),
"Kindred Intelligence Inc.":("ai_software","other","neither"),"MedComm Health Inc.":("digital_health","cardio","neither"),"CoagHealth":("digital_health","cancer","neither"),
}
STAGE={"pre-seed":"pre_seed","seed":"seed","A":"series_a","B":"growth"}
COH={"nyu-tov":"../nyu_startups.json","ucsf-catalyst":"../ucsf_startups.json","querrey":"../querrey_startups.json","columbia-ctv":"../columbia_startups.json","cornell-runway":"../../schools/cornell-runway/data/startups.json"}
def profile(school,s):
    t,dz,rg=P[s["name"]]
    d={"technologyType":t,"diseaseArea":dz,"regenMed":rg,"affiliated":"yes","stateBased":"yes","cityBased":"yes" if school!="querrey" else "no",
       "ventureStage":STAGE.get(s.get("stage"),"pre_seed")}
    if school=="ucsf-catalyst": d.update(entityType="none",leadRole="faculty",disclosed="yes",licensing="unlicensed",ventureStage="ideation",dilutive="0")
    if school=="nyu-tov": d.update(disclosed="yes")
    return d   # everything else left blank -> conditional, by design
def evaluate(g,d,uni):
    s=g.get("baseStatus","eligible"); out=[]; blanks=0
    rank={"eligible":0,"likely":1,"conditional":2,"ineligible":3}
    def worse(a,b): return a if rank[a]>=rank[b] else b
    for r in g["rules"]:
        v=d.get(r["field"],"")
        if v in ("",None):
            kind=r.get("blank","warn")
            if kind=="warn": kind="blank"; blanks+=1
        elif v in r["fail"]: kind="fail"
        elif v in r["warn"]: kind="warn"
        elif v in r["pass"]: kind="pass"
        else: kind=r.get("other","pass")
        m=r["msg"].get("blank" if kind=="blank" else kind,"") or (r["msg"].get("warn","") if kind=="blank" else "")
        if kind=="fail": s="ineligible"
        elif kind=="warn": s=worse("conditional",s)
        elif kind=="blank": s=worse("likely",s)
        if m: out.append({"t":"todo" if kind=="blank" else kind,"x":m.replace("{UNIVERSITY}",uni)})
    for n in g["notes"]:
        if n.get("downgrade"): s=worse("conditional",s)
        out.append({"t":n["t"],"x":n["x"]})
    return s,out
UNI={"nyu-tov":"NYU","ucsf-catalyst":"UCSF","querrey":"Northwestern","columbia-ctv":"Columbia","cornell-runway":"Cornell"}
profiles={};summary={}
for sch,f in COH.items():
    d=json.load(open(f)); st=d["startups"] if isinstance(d,dict) else d
    grants=json.load(open(f"assembled_{sch}.json"))["grants"]
    profiles[sch]={}
    for s in st:
        p=profile(sch,s); profiles[sch][s["name"]]=p
        res=[(g["id"],evaluate(g,p,UNI[sch])[0]) for g in grants]
        c=collections.Counter(x for _,x in res)
        summary.setdefault(sch,[]).append((s["name"],c["eligible"]+c["likely"],c["conditional"],[i for i,x in res if x=="eligible"]))
json.dump({"_about":"Pre-screen answers per cohort startup (Claude's read of public descriptions). Unanswered questions stay blank so the engine shows 'conditional'. Edit any value.","schools":profiles},open("startup_grant_profiles.json","w"),indent=1)
for sch,rows in summary.items():
    zero=[n for n,e,c,_ in rows if e+c==0]
    print(f"== {sch}: avg eligible {sum(r[1] for r in rows)/len(rows):.1f}, avg conditional {sum(r[2] for r in rows)/len(rows):.1f}, startups with no eligible/conditional: {zero}")
    for n,e,c,ids in rows[:3]: print("  ",n,e,c,ids)

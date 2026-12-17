// Runway one-pager builder: summer JHTV "Technology Opportunity Brief" layout, Cornell Tech colors.
const d=require('docx');
const {Document,Packer,Paragraph,TextRun,Table,TableRow,TableCell,WidthType,ShadingType,BorderStyle,LevelFormat,AlignmentType,VerticalAlign,TabStopType}=d;
const RED='B31B1B',CHAR='222222',TXT='222222',MUTE='595959',PINK='F4C7C7',SIDE='F3F3F3',RULE='D0D0D0';
const SANS='Helvetica Neue',SERIF='Georgia';
const none={style:BorderStyle.NONE,size:0,color:'FFFFFF'};
const NB={top:none,bottom:none,left:none,right:none};
const r=(text,o={})=>new TextRun({text,font:o.serif?SERIF:SANS,size:o.size||17,bold:o.bold,italics:o.it,color:o.color||TXT});
const P=(runs,o={})=>new Paragraph({children:[].concat(runs),spacing:{before:o.before||0,after:o.after??50,line:o.line||252},alignment:o.align,tabStops:o.tabs});
const H=(s,side)=>new Paragraph({children:[r(s,{serif:true,bold:true,size:side?17:19,color:RED})],spacing:{before:side?140:150,after:60},keepNext:true,border:{bottom:{style:BorderStyle.SINGLE,size:6,color:RED,space:2}}});
const B=(runs,side)=>new Paragraph({children:[].concat(typeof runs==='string'?[r(runs,{size:side?16:17})]:runs),numbering:{reference:'sq',level:0},spacing:{after:45,line:250}});
const flag=s=>P([r('⚑ ',{size:15,color:RED}),r(s,{size:15,it:true,color:RED})],{after:40});
const kv=(k,v)=>new Paragraph({children:[r(k,{size:13,color:MUTE}),new TextRun({text:'\t'+v,font:SERIF,size:19,bold:true,color:RED})],tabStops:[{type:TabStopType.RIGHT,position:3560}],spacing:{after:40},border:{bottom:{style:BorderStyle.SINGLE,size:2,color:RULE,space:2}}});
const cell=(children,w,o={})=>new TableCell({children,width:{size:w,type:WidthType.DXA},borders:o.borders||NB,shading:o.fill?{type:ShadingType.CLEAR,color:'auto',fill:o.fill}:undefined,margins:{top:o.mt??100,bottom:o.mb??100,left:o.ml??180,right:o.mr??180},verticalAlign:o.va});
const W=11376,L=6996,RW=W-L;
const tbl=(rows)=>new Table({width:{size:W,type:WidthType.DXA},columnWidths:[L,RW],rows});
function build(c){
 const head=tbl([
  new TableRow({children:[
   cell([P(r('RF',{serif:true,bold:true,size:50,color:'FFFFFF'}),{after:0,line:300}),P(r('RUNWAY FUNDER MATCH',{bold:true,size:15,color:PINK}),{after:0})],L,{fill:RED,mt:160,mb:140}),
   cell([P(r('STARTUP OPPORTUNITY BRIEF',{bold:true,size:16,color:'FFFFFF'}),{align:AlignmentType.RIGHT,after:40}),P(r('ckannam.github.io/runway_funding_match',{size:16,color:PINK}),{align:AlignmentType.RIGHT,after:0})],RW,{fill:RED,mt:160,mb:140,va:VerticalAlign.CENTER})]}),
  new TableRow({children:[
   cell([...c.sectorLabels.map(s=>P(r(s,{bold:true,size:13,color:'FFFFFF'}),{after:20})),P(r('  '+c.statusPill+'  ',{bold:true,size:13,color:'FFFFFF'}),{before:60,after:0})],L,{fill:CHAR,mt:120,mb:120,va:VerticalAlign.CENTER}),
   cell([P(r(c.name,{serif:true,bold:true,size:40,color:'FFFFFF'}),{after:40,line:288}),P(r(c.tagline,{serif:true,it:true,size:17,color:'FFFFFF'}),{after:0,line:264})],RW,{fill:RED,mt:140,mb:140,va:VerticalAlign.CENTER})]})
 ]);
 const L1=[],R1=[];
 for(const [h,items] of c.left){L1.push(H(h));for(const it of items)L1.push(Array.isArray(it)||typeof it==='string'?B(it):it)}
 for(const [h,items] of c.right){R1.push(H(h,true));for(const it of items)R1.push(Array.isArray(it)||typeof it==='string'?B(it,true):it)}
 const body=tbl([new TableRow({children:[cell(L1,L,{ml:180,mr:240,mt:60}),cell(R1,RW,{fill:SIDE,mt:60})]})]);
 const foot=tbl([new TableRow({children:[
  cell([P([r('Prepared by: ',{size:13,color:PINK}),r("Cole Kannam, Duke '27",{size:13,color:'FFFFFF'})],{after:0})],L,{fill:RED,mt:70,mb:70}),
  cell([P(r('ckannam.github.io/runway_funding_match',{size:13,color:'FFFFFF'}),{align:AlignmentType.RIGHT,after:0})],RW,{fill:RED,mt:70,mb:70})]})]);
 const note=P(r(c.footer,{size:12,color:MUTE}),{before:60,after:0,line:220});
 return new Document({numbering:{config:[{reference:'sq',levels:[{level:0,format:LevelFormat.BULLET,text:'■',alignment:AlignmentType.LEFT,style:{paragraph:{indent:{left:240,hanging:200}},run:{size:14,color:RED,bold:true}}}]}]},
  styles:{default:{document:{run:{font:SANS,size:17,color:TXT}}}},
  sections:[{properties:{page:{size:{width:12240,height:15840},margin:{top:432,bottom:432,left:432,right:432}}},children:[head,body,foot,note]}]});
}
module.exports={build,r,P,B,kv,flag,Packer};

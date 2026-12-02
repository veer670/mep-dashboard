const assert=require('assert');
const P=require('../mep-parser.js');
let n=0; const ok=(c,m)=>{assert(c,m);n++;};

// 1. matrix: rows=flats, cols=stages (with group header, serial col, remarks, total row)
const matrix=[
 ['','','Pipe Work','','Testing','','Remarks'],
 ['S.No','Flat','Sleeve','Hydro test','Pressure','Final','Remarks'],
 ['1','101','Done','Done','Pending','',''],
 ['2','102','Done','WIP','','', 'pipe clash at shaft'],
 ['3','103','Done','Done','Done','Done',''],
 ['4','104','NA','50%','Hold','',''],
 ['','Total','4','2','1','1','']
];
let r=P.parseTab(matrix);
ok(!r.unparsed,'matrix parsed');
ok(r.meta.rowsAreUnits,'rows are units');
ok(r.items.length===16,'16 items, got '+r.items.length);
const get=(u,s)=>r.items.find(i=>i.unit.includes(u)&&i.stage.includes(s)).state;
ok(get('101','Sleeve')==='done'&&get('101','Pressure')==='pending'&&get('101','Final')==='pending','blank=pending');
ok(get('102','Hydro')==='wip'&&get('104','Hydro')==='wip'&&get('104','Pressure')==='hold'&&get('104','Sleeve')==='na');
ok(r.items[0].stage.includes('Pipe Work'),'group header kept: '+r.items[0].stage);
ok(r.remarks.length===1&&/clash/.test(r.remarks[0].text),'remark column');
ok(!r.items.some(i=>/total/i.test(i.unit)),'total row skipped');

// 2. transposed: rows=stages, cols=floors
const tr=[
 ['Activity','Floor 1','Floor 2','Floor 3','Floor 4'],
 ['Conduiting','Done','Done','Done','Pending'],
 ['Wiring','Done','Pending','Pending','Pending'],
 ['Testing','Done','','','']
];
r=P.parseTab(tr);
ok(!r.unparsed&&!r.meta.rowsAreUnits,'transposed: cols are units');
ok(r.items.length===12);
ok(r.items.filter(i=>i.state==='pending').length===7,'pending=7 got '+r.items.filter(i=>i.state==='pending').length);
ok(r.items.find(i=>i.unit==='Floor 4'&&i.stage==='Wiring').state==='pending');

// 3. dates
const dt=[['Flat','Cabling','Fixtures'],['101','12/03/25','5-Mar-25'],['102','','Done'],['103','Done','Done']];
r=P.parseTab(dt); ok(r.items.find(i=>i.unit==='101'&&i.stage==='Cabling').state==='wip','date=wip');
r=P.parseTab(dt,{dateIsDone:true}); ok(r.items.find(i=>i.unit==='101'&&i.stage==='Cabling').state==='done','date=done on DATES tab');

// 4. blank toggle
r=P.parseTab(matrix,{blankIsPending:false}); ok(r.items.length<16,'blank off');

// 5. unparseable
r=P.parseTab([['Terrace floor layout'],['see drawing'],['']]); ok(r.unparsed,'unparsed flagged');

// 6. classify + loc
ok(P.classify('100%')==='done'&&P.classify('0%')==='pending'&&P.classify('Under Hold')==='hold'&&P.classify('Tower 3')===null&&P.classify('-')==='na','classify');
ok(P.inferLoc('Tower-03 Lift looby').loc==='Tower 3'&&P.inferLoc('Tower-03 Lift looby').part==='Lobbies');
ok(P.inferLoc('T05- DATES').loc==='Tower 5'&&P.inferLoc('Club area').loc==='Club Area'&&P.inferLoc('Basement ventilation').loc==='Basement');
ok(P.inferLoc('Zones','Basement').loc==='Basement');

// 7. source level + xlsx roundtrip
const XLSX=require('../lib/xlsx.full.min.js');
const wb=XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(matrix),'Tower-02 flats');
XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(tr),'T05- DATES');
XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([['hello']]),'Notes');
const wb2=XLSX.read(XLSX.write(wb,{type:'buffer',bookType:'xlsx'}),{type:'buffer'});
const td={};wb2.SheetNames.forEach(s=>td[s]=XLSX.utils.sheet_to_json(wb2.Sheets[s],{header:1,raw:false,defval:''}));
const out=P.parseSource({disc:'Plumbing',name:'Test'},td);
ok(out.items.length===28&&out.tabs.filter(t=>!t.ok).length===1,'source-level: '+out.items.length);
ok(out.items[0].loc==='Tower 2'&&out.items[0].part==='Flats');

/* ---- flat-wise hold counting (FLAT + Areas layout, and "Area Name = flat id" layout) ---- */
{
  const T=true, hd=['FLOOR','FLAT','Contractor Name','Areas','Cutout','Block filling','PCC'], rows=[hd];
  const add=(f,fn,areas,vals)=>areas.forEach((a,i)=>rows.push([f,fn,'Pradeep',a,...vals[i]]));
  add('1st Floor','12',['Toilet-01','Toilet-02'],[[T,T,T],[T,T,T]]);
  add('5th Floor','52',['Toilet-01','Toilet-02','Kitchen'],[[T,'HOLD','HOLD'],[T,'HOID','HOLD'],[T,T,T]]);
  add('6th Floor','62',['Toilet-01','Toilet-02'],[[T,'HOLD','HOLD'],[T,'HOLD','HOLD']]);
  const o=P.parseSource({disc:'Plumbing',name:'Pradeep'},{'T-01':rows});
  const fh=new Set(o.items.filter(i=>i.state==='hold').map(i=>i.flat));
  ok(fh.size===2 && fh.has('52') && fh.has('62'),'FLAT+Areas layout: 2 flats on hold (not 5 toilets), HOID typo counted');
  ok(o.items.find(i=>i.flat==='52').unit==='52 · Toilet-01','unit label = flat · area');
  const r1=[['Record #','Area Name','Flat Type','Floor conducting','Final Testing'],[8,'T01/52','Hold',T,'Hold'],[9,'T01/62','Hold',T,'Hold'],[7,'T01/12',T,T,T]];
  const o1=P.parseSource({disc:'Electrical',name:'Bijliwala'},{'T-01':r1});
  const h1=new Set(o1.items.filter(i=>i.state==='hold').map(i=>i.flat));
  ok(h1.size===2 && h1.has('T01/52') && h1.has('T01/62'),'Area Name = flat id layout: 2 flats on hold');
}
console.log('all',n,'assertions passed');

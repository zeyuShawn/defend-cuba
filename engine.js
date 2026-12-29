(function(root){
'use strict';
const R=['food','power','med','support','pressure'];
const clamp=x=>Math.max(0,Math.min(100,Math.round(x)));
const rng=s=>{s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296};
const pick=(s,a)=>a[Math.floor(rng(s)*a.length)];
const card=(id,t,rarity,icon,delta={},perk=null)=>({id,t,rarity,icon,delta,perk});
const C=[
card('rice',['粮食补给','Food supply'],0,'🌾',{food:11}),card('water',['净水物资','Water supply'],0,'💧',{food:9,med:2}),card('repair',['维修工具','Repair kit'],0,'🔧',{power:12}),card('battery',['储能电池','Battery bank'],0,'🔋',{power:10}),card('medicine',['药品包','Medicine'],0,'✚',{med:12}),card('clinic',['社区医护','Community care'],0,'🩹',{med:8,food:3}),card('radio',['广播消息','Radio bulletin'],0,'📻',{support:5,pressure:-2}),card('neighbors',['邻里互助','Neighbors'],0,'🤝',{food:5,med:5}),
card('farm',['社区农场','Community farm'],1,'🌱',{food:7},'food'),card('grid',['备用电网','Backup grid'],1,'⚡',{power:7},'power'),card('aidclinic',['临时诊所','Field clinic'],1,'🏥',{med:7},'med'),card('foodship',['援助粮船','Aid shipment'],1,'🚢',{food:19}),card('generators',['移动电源','Mobile power'],1,'🔌',{power:18}),card('hospital',['医疗援助','Medical aid'],1,'✚',{med:18}),card('dialogue',['国际联络','International contact'],1,'🕊',{support:12,pressure:-5}),card('community',['守望相助','Mutual aid'],1,'🤝',{food:8,med:8,power:4}),
card('harvest',['丰收季','Harvest season'],2,'🌾',{food:22,power:4},'food'),card('solar',['太阳能合作','Solar partnership'],2,'☀',{power:18},'power'),card('health',['医疗网络','Care network'],2,'🏥',{med:18},'med'),card('port',['联合援助','Joint relief'],2,'🚢',{food:12,power:12,med:12}),card('mediator',['国际调停','Mediation'],2,'🕊',{support:18,pressure:-11}),
card('recovery',['万家灯火','Lights return'],3,'💡',{food:20,power:20,med:20}),card('peace',['和平之窗','Peace window'],3,'🕊',{support:22,pressure:-18}),card('solidarity',['人道协作','Solidarity'],3,'🤝',{food:13,power:13,med:13,support:15,pressure:-10})
];
const A=[
{id:'food',t:['分发物资','Distribute supplies'],icon:'🌾',delta:{food:19}},
{id:'power',t:['抢修电网','Repair grid'],icon:'⚡',delta:{power:19}},
{id:'med',t:['医疗救助','Medical aid'],icon:'✚',delta:{med:19}},
{id:'community',t:['社区互助','Mutual aid'],icon:'🤝',delta:{food:9,med:8,power:4}},
{id:'diplomacy',t:['外交沟通','Diplomacy'],icon:'🕊',delta:{support:12,pressure:-9}},
{id:'renew',t:['恢复公共服务','Restore services'],icon:'🔧',delta:{power:10,med:7,food:4}}
];
const E=[
{t:['运输延迟','Supply delay'],delta:{food:-9}},{t:['局部停电','Power shortage'],delta:{power:-10}},{t:['医院负荷上升','Hospital strain'],delta:{med:-10}},{t:['社区物资紧缺','Community shortage'],delta:{food:-6,med:-5}},
{t:['发电设备故障','Utility failure'],delta:{power:-8,med:-4}},{t:['通信中断','Communication outage'],delta:{power:-6,support:-3}},{t:['援助计划通过','Relief approved'],delta:{food:5,support:5,pressure:-3}},{t:['社区自发互助','Neighbors help'],delta:{food:4,med:4}},{t:['外交对话停滞','Stalled talks'],delta:{pressure:6,support:-2}},{t:['国际调停推进','Mediation progresses'],delta:{pressure:-5,support:6}},{t:['饮水供应紧张','Water shortage'],delta:{food:-7,med:-4}},{t:['需求突然增加','Demand surge'],delta:{food:-6,power:-6}}
];
function make(seed,mode='survival'){
 return {v:2,mode,seed:(seed>>>0)||1,day:1,phase:'box',food:73,power:70,med:72,support:31,pressure:76,perks:{food:0,power:0,med:0},collection:[],opened:0,streak:0,calm:0,actions:[],history:[],result:null,boxes:[],event:null,card:null};
}
function apply(s,d){for(const [k,n] of Object.entries(d)) if(R.includes(k)) s[k]=clamp(s[k]+n)}
function begin(s){
 const day=s.day;let e;
 if(day===7)e={t:['第一道危机','First checkpoint'],delta:{food:-18,power:-18,med:-14,pressure:7},hard:true}
 else if(day===14)e={t:['综合资源危机','Compound crisis'],delta:{food:-24,power:-24,med:-23,pressure:9},hard:true}
 else if(day>=21&&day%7===0)e={t:['长期消耗危机','Protracted crisis'],delta:{food:-24,power:-24,med:-23,pressure:9},hard:true}
 else e=pick(s,E);
 const up=day<7?5:day<14?7:8;
 const d={food:-up+s.perks.food,power:-up+s.perks.power,med:-up+s.perks.med};
 // Early first day is welcoming.
 if(day===1){e={t:['应急供应启动','Emergency supplies begin'],delta:{food:-3,power:-4,med:-2}};}
 apply(s,d);apply(s,e.delta);
 s.event=e;s.phase='box';s.card=null;s.boxes=[0,1,2].map(()=>draw(s));s.actions=[];
}
function draw(s){
 let p=rng(s);let rarity=s.streak>=4?(p<.70?1:p<.94?2:3):p<.55?0:p<.85?1:p<.97?2:3;
 return pick(s,C.filter(c=>c.rarity===rarity)).id;
}
function open(s,index){
 if(s.phase!=='box'||index<0||index>2)return false;
 let c=C.find(c=>c.id===s.boxes[index]);if(!c)return false;
 apply(s,c.delta);
 if(c.perk)s.perks[c.perk]=Math.min(3,s.perks[c.perk]+1);
 s.opened++;s.streak=c.rarity===0?s.streak+1:0;
 if(!s.collection.includes(c.id))s.collection.push(c.id);
 s.card=c.id;s.phase='reveal';
 return true;
}
function options(s){
 const low=['food','power','med'].sort((a,b)=>s[a]-s[b])[0];
 const other=['food','power','med'].filter(k=>k!==low).sort((a,b)=>s[a]-s[b])[0];
 // Offer a guaranteed rescue, a second recovery action, and a long-term diplomatic choice.
 return [low, rng(s)<0.7?other:pick(s,['community','renew']), 'diplomacy'];
}
function choosePhase(s){if(s.phase!=='reveal')return false;s.phase='action';s.actions=options(s);return true}
function act(s,id){
 if(s.phase!=='action'||!s.actions.includes(id))return false;
 const a=A.find(a=>a.id===id);apply(s,a.delta);
 const alive=Math.min(s.food,s.power,s.med);
 const avg=(s.food+s.power+s.med)/3;
 if(alive>=25&&avg>=52){apply(s,{pressure:-1,support:1})}
 else if(alive<15){apply(s,{pressure:4})}
 else if(alive>=30){apply(s,{pressure:0})}
 // No instantaneous arbitrary victory; sustained emergency resilience required.
 if(s.mode==='survival'&&s.day>=21&&s.pressure<=10&&s.support>=70&&alive>=30)s.calm++;else s.calm=0;
 s.history.push({day:s.day,action:id,card:s.card,food:s.food,power:s.power,med:s.med,pressure:s.pressure,support:s.support});
 if(alive<=0||s.pressure>=100){s.phase='result';s.result='loss';return true;}
 if((s.mode==='quick'&&s.day>=7)||(s.mode==='survival'&&s.calm>=3)){s.phase='result';s.result='win';return true;}
 s.day++;begin(s);return true;
}
const engine={R,C,A,E,make,begin,open,choosePhase,act,clamp};
if(typeof module!=='undefined')module.exports=engine;else root.GameEngine=engine;
})(typeof globalThis!=='undefined'?globalThis:this);

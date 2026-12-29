(function(){
'use strict';
const G=GameEngine,app=document.getElementById('app'),KEY='defend-cuba-demo-v2';
let lang='zh',state=null,page='menu',previous='menu',collected=[],best=0;
const read=k=>{try{return JSON.parse(localStorage.getItem(KEY+k))}catch{return null}};
const write=(k,v)=>{try{localStorage.setItem(KEY+k,JSON.stringify(v))}catch{}};
lang=read('-lang')||'zh';collected=read('-cards')||[];best=read('-best')||0;
const saved=read('-state');if(saved&&saved.v===2&&saved.phase!=='result'){state=saved;if(state.mode==='daily'){state.mode='survival';write('-state',state)}}
const tr=(z,e)=>lang==='en'?e:z;
const lab=(z,e)=>lang==='en'?e+'<span class="en">'+z+'</span>':z+'<span class="en">'+e+'</span>';
const name=k=>({food:tr('民生','Food'),power:tr('电力','Power'),med:tr('医疗','Medical'),support:tr('支持','Support'),pressure:tr('压力','Pressure')})[k];
const symbols={food:'🌾',power:'⚡',med:'✚',support:'🤝',pressure:'!'};
const rarity=['#aebfc6','#5bcfdf','#cf9bfc','#ffd56b'];
const rarityText=[['普通','COMMON'],['稀有','RARE'],['史诗','EPIC'],['传奇','LEGENDARY']];
const btn=(z,e,action,primary=false)=>'<button type="button" class="'+(primary?'primary':'secondary')+'" data-do="'+action+'">'+lab(z,e)+'</button>';
const fmtDelta=d=>Object.entries(d).map(([k,v])=>symbols[k]+' '+name(k)+' '+(v>0?'+':'')+v).join(' · ');
function save(){if(state)write('-state',state);write('-cards',collected);write('-best',best)}
function header(game=false){
 return '<header class="top"><div class="brand"><i class="flag" aria-hidden="true"></i><div>'+tr('保卫古巴','DEFEND CUBA')+'<small>'+tr('DEFEND CUBA','保卫古巴')+'</small></div></div><div class="navright">'+(game?'<div class="day">'+tr('第','DAY ') + String(state.day).padStart(2,'0')+tr('天','')+'<small>'+tr('DAY '+String(state.day).padStart(2,'0')+(state.mode==='quick'?'/07':''),'第'+state.day+'天'+(state.mode==='quick'?'/7':''))+'</small></div>':'')+'<button class="lang" data-do="lang" aria-label="Language">'+tr('EN','中文')+'</button>'+(game?'<button class="iconbtn" data-do="pause" aria-label="'+tr('返回菜单','Menu')+'">☰</button>':'')+'</div></header>';
}
function footer(){return '<div class="footer">'+tr('虚构危机模拟 · 非真实新闻或军事行动 · 免费试玩','Fictional crisis simulation · Not real news or military action · Free demo')+'<br>DEMO v0.2 · zeyuShawn</div>'}
function menu(){
 return header()+'<h1 class="hero-title">'+tr('保卫古巴','DEFEND CUBA')+'</h1><div class="hero-sub">'+tr('DEFEND CUBA','保卫古巴')+'</div><div class="menuhero"><img src="assets/title.png" alt="Pixel-art Havana waterfront"></div><p class="tagline">'+tr('每天开一个盲盒，做一项决定。守住岛屿，直到危机解除。','Open one crate. Make one choice. Keep the island alive until peace returns.')+'</p><div class="modebuttons">'+(state&&state.phase!=='result'?btn('继续游戏 · 第'+state.day+'天','CONTINUE · DAY '+state.day,'resume',true):'')+btn('快速模式 · 7天','QUICK MODE · 7 DAYS','quick',!state||state.phase==='result')+btn('持久战 · 不限天数','SURVIVAL · UNTIL PEACE','start')+btn('卡牌图鉴 '+collected.length+'/24','COLLECTION '+collected.length+'/24','collection')+btn('玩法说明','HOW TO PLAY','help')+'</div><div class="notice">'+tr('个人纪录：','Personal best: ')+best+tr('天',' days')+'</div>'+footer();
}
function stat(k,zh,en){const v=state[k];return '<div class="stat"><div class="statline"><span>'+symbols[k]+' '+tr(zh,en)+'</span><strong class="'+(v<25?'bad':'')+'">'+v+'</strong></div><div class="en">'+tr(en,zh)+'</div><div class="bar"><i style="width:'+v+'%;background:'+(v<25?'#ff7864':v<45?'#ffc459':'#b3df64')+'"></i></div></div>';}
function board(){
 const low=Math.min(state.food,state.power,state.med);
 const peace=100-state.pressure;
 let stage=state.day<7?['初期应急','EARLY CRISIS']:state.day<14?['长期对峙','STANDOFF']:state.day<21?['资源危机','RESOURCE CRISIS']:['持久消耗','LONG SURVIVAL'];
 const next=state.day<7?7:state.day<14?14:Math.ceil((state.day+1)/7)*7;
 return '<div class="stats">'+stat('food','民生','FOOD')+stat('power','电力','POWER')+stat('med','医疗','MEDICAL')+'</div><div class="map '+(low<25?'danger':low<45?'warning':'')+'"><img src="assets/island.png" alt="'+tr('虚构古巴像素岛屿','Fictional pixel island')+'"><div class="badge">'+tr(...stage)+'</div>'+(state.event.hard?'<div class="siren">'+tr('⚠ 卡点','⚠ CHECKPOINT')+'</div>':'')+'</div><div class="progress"><div class="progressline"><span>'+lab('危机解除','PEACE PROGRESS')+'</span><b>'+peace+'%</b></div><div class="peacebar"><i style="width:'+peace+'%"></i></div><div class="support"><span>'+tr('国际支持','Support')+' '+state.support+'/100</span><span>'+tr('危机压力','Pressure')+' '+state.pressure+'/100</span></div></div>'+(state.calm>0?'<div class="warning-note">'+tr('和平窗口：连续稳定','Peace window: stable streak')+' '+state.calm+'/3</div>':'')+(next-state.day<=2&&!state.event.hard?'<div class="warning-note">'+tr('⚠ 第'+next+'天卡点即将到来，请积累资源。','⚠ Day '+next+' checkpoint approaching. Stock up.')+'</div>':'')+'<div class="event '+(state.event.hard?'hard':'')+'"><div><div class="flagtext">'+tr(state.event.hard?'困难关卡':'今日急报',state.event.hard?'HARD CHECKPOINT':'DAILY ALERT')+'</div><strong>'+tr(...state.event.t)+'</strong><small>'+tr(state.event.t[1],state.event.t[0])+'</small></div><div class="effects">'+fmtDelta(state.event.delta)+'</div></div><div class="perkline">'+tr('每日基础消耗：','Daily upkeep: ')+'−'+(state.day<7?5:state.day<14?7:8)+' '+tr('每项生命指标（长期增益抵扣）','per lifeline (offset by perks)')+'</div>';
}
function game(){
 const perms=Object.entries(state.perks).filter(x=>x[1]>0);let contents='';
 if(state.phase==='box')contents='<div class="step"><h2>'+lab('挑选一个盲盒','PICK ONE CRATE')+'</h2><div class="sub">'+tr('免费 · 1/天','FREE · 1/DAY')+'</div></div><div class="crates">'+[0,1,2].map(i=>'<button class="crate" data-do="box:'+i+'" aria-label="'+tr('打开盲盒','Open crate')+' '+(i+1)+'"><div class="wood">?</div><span>0'+(i+1)+'</span></button>').join('')+'</div>';
 else if(state.phase==='action')contents='<div class="step"><h2>'+lab('选择一项行动','CHOOSE ONE ACTION')+'</h2><div class="sub">'+tr('选择后进入下一天','ADVANCE A DAY')+'</div></div><div class="actions">'+state.actions.map(id=>{const a=G.A.find(x=>x.id===id);return '<button class="action" data-do="act:'+id+'"><span class="ico">'+a.icon+'</span><span class="label">'+lab(...a.t)+'</span><span class="value">'+Object.entries(a.delta).map(([k,v])=>symbols[k]+' '+(v>0?'+':'')+v).join(' ')+'</span></button>'}).join('')+'</div>';
 return header(true)+board()+contents+(perms.length?'<div class="perkline">'+tr('永久增益：','Permanent benefits: ')+perms.map(([k,v])=>symbols[k]+name(k)+' +'+v+'/'+tr('天','day')).join(' · ')+'</div>':'')+footer();
}
function reveal(){
 const c=G.C.find(x=>x.id===state.card);
 return header(true)+'<section class="reveal-screen"><h2>'+lab('获得新补给','SUPPLY ACQUIRED')+'</h2><div class="openbox">📦</div><article class="card" style="--rarity:'+rarity[c.rarity]+'"><div class="rarity">'+lab(...rarityText[c.rarity])+'</div><div class="art">'+c.icon+'</div><h3>'+lab(...c.t)+'</h3><div class="delta">'+fmtDelta(c.delta)+'</div>'+(c.perk?'<div class="perk">'+tr('永久：每天 '+name(c.perk)+' +1（上限3）','Permanent: '+name(c.perk)+' +1/day (cap 3)')+'</div>':'')+'</article>'+btn('继续选择行动','CONTINUE','choose',true)+'</section>'+footer();
}
function result(){
 const won=state.result==='win',quick=state.mode==='quick';
 return header()+'<div class="resulttitle">'+lab(won?(quick?'七日坚守':'哈瓦那黎明'):'坚守结束',won?(quick?'SEVEN DAYS SECURED':'HAVANA DAWN'):'RUN ENDED')+'</div><div class="bigday">'+state.day+tr('天',' DAYS')+'</div><div class="notice">'+(won?(quick?tr('成功度过七天！接下来挑战持久战。','You survived all seven days! Try Survival next.'):tr('危机解除 · 你让城市重新亮起灯火','CRISIS ENDED · You kept the lights on')):tr('城市已无法继续维持。下一局，尝试提前储备。','The city could not hold on. Stock up earlier next time.'))+'</div><div class="resultscene"><img src="assets/'+(won?'victory':'result')+'.png" alt="Pixel coastal scene"></div><div class="result-grid"><div>'+lab('国际支持','SUPPORT')+'<b>'+state.support+'</b></div><div>'+lab('已开盲盒','CRATES')+'<b>'+state.opened+'</b></div><div>'+lab('解除进度','PEACE')+'<b>'+(100-state.pressure)+'%</b></div></div>'+btn('再试一次','PLAY AGAIN','retry',true)+(quick?btn('挑战持久战','PLAY SURVIVAL','start'):'')+btn('保存战绩海报','SAVE RESULT','share')+btn('返回首页','MAIN MENU','menu')+footer();
}
function collection(){
 return header()+'<section class="panel"><h2>'+lab('卡牌图鉴','COLLECTION')+' '+collected.length+'/24</h2><div class="collection">'+G.C.map(c=>'<div class="'+(collected.includes(c.id)?'':'locked')+'" style="border-color:'+rarity[c.rarity]+'"><span class="emoji">'+(collected.includes(c.id)?c.icon:'?')+'</span>'+lab(...(collected.includes(c.id)?c.t:['未解锁','LOCKED']))+'</div>').join('')+'</div>'+btn('返回','BACK','goBack')+'</section>'+footer();
}
function help(){
 return header()+'<section class="panel helptext"><h2>'+lab('怎么玩','HOW TO PLAY')+'</h2><h3>'+lab('一天两次点击','TWO TAPS A DAY')+'</h3><p>'+tr('每天先开一个免费盲盒，再选一项行动。民生、电力、医疗是生命线，任何一项在结算时为零，或压力达到100，就失败。','Open a free mystery crate and select an action. If any lifeline reaches zero at day-end or pressure reaches 100, your run ends.')+'</p><h3>'+lab('难度卡点','CHECKPOINTS')+'</h3><p>'+tr('第7、14、21天及此后每7天发生综合危机。提前储备，收集长期增益卡。','Day 7, 14, 21 and then each seventh day bring major crises. Stock up and collect long-term bonuses.')+'</p><h3>'+lab('如何胜利','HOW TO WIN')+'</h3><p>'+tr('快速模式：成功度过第7天即通关。持久战：第21天以后，解除进度≥90%、国际支持≥70、三项生命线≥30，并连续稳定3天，即触发危机解除。','Quick Mode: survive through day 7. Survival: after day 21, peace ≥90%, support ≥70, all three lifelines ≥30 for 3 consecutive days.')+'</p><p>'+tr('盲盒概率：普通55%，稀有30%，史诗12%，传奇3%。连续4次普通后，第5次至少稀有。仅免费抽取，结果不能兑换金钱。','Crate odds: 55% common, 30% rare, 12% epic, 3% legendary. After four commons, the next is rare or better. Free only, no cash value.')+'</p>'+btn('返回','BACK','goBack')+'</section>'+footer();
}
function render(){
 document.documentElement.lang=lang==='en'?'en':'zh-CN';
 if(page==='menu')app.innerHTML=menu();else if(page==='collection')app.innerHTML=collection();else if(page==='help')app.innerHTML=help();else if(state.phase==='reveal')app.innerHTML=reveal();else if(state.phase==='result')app.innerHTML=result();else app.innerHTML=game();
}
function start(mode){
 if(state&&state.phase!=='result'&&page==='menu'&&!confirm(tr('开始新游戏会替换当前进度。继续？','Start a new run and replace your current progress?')))return;
 let seed=((Date.now()^Math.floor(Math.random()*0xffffffff))>>>0);
 state=G.make(seed,mode);G.begin(state);page='game';save();render();window.scrollTo(0,0)
}
async function share(){
 const c=document.createElement('canvas');c.width=900;c.height=1200;const ctx=c.getContext('2d');ctx.fillStyle='#082b3e';ctx.fillRect(0,0,900,1200);
 const img=new Image();img.src='assets/'+(state.result==='win'?'victory':'result')+'.png';try{await img.decode();ctx.drawImage(img,0,650,941,500,0,380,900,478)}catch{}
 ctx.textAlign='center';ctx.fillStyle='#ffe3aa';ctx.font='bold 62px sans-serif';ctx.fillText('保卫古巴 · DEFEND CUBA',450,105);
 ctx.fillStyle='#ffbf38';ctx.font='bold 96px sans-serif';ctx.fillText(state.day+' DAYS',450,235);
 ctx.fillStyle='#f8edd2';ctx.font='bold 36px sans-serif';ctx.fillText(state.result==='win'?(state.mode==='quick'?'七日坚守 · SEVEN DAYS SECURED':'哈瓦那黎明 · HAVANA DAWN'):'坚守结束 · RUN ENDED',450,310);
 ctx.font='30px sans-serif';ctx.fillText('国际支持 SUPPORT '+state.support+'  ·  盲盒 CRATES '+state.opened,450,947);ctx.fillText('危机解除 PEACE '+(100-state.pressure)+'%',450,1000);ctx.font='23px sans-serif';ctx.fillStyle='#aebdc1';ctx.fillText('DEFEND CUBA DEMO · zeyuShawn',450,1100);
 c.toBlob(async blob=>{if(!blob)return;const file=new File([blob],'defend-cuba-result.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:'DEFEND CUBA'});return}catch(e){if(e.name==='AbortError')return}}const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=file.name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)},'image/png');
}
app.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]');if(!b)return;const a=b.dataset.do;
 if(a==='lang'){lang=lang==='en'?'zh':'en';write('-lang',lang);render();return}
 if(a==='start')return start('survival');if(a==='quick')return start('quick');if(a==='retry')return start(state?.mode==='quick'?'quick':'survival');
 if(a==='resume'){page='game';render();return}
 if(a==='pause'||a==='menu'){page='menu';render();return}
 if(a==='collection'||a==='help'){previous=page;page=a;render();return}
 if(a==='goBack'){page=previous;render();return}
 if(a==='share'){share();return}
 if(a.startsWith('box:')){if(G.open(state,Number(a.split(':')[1]))){collected=[...new Set([...collected,...state.collection])];save();render();window.scrollTo(0,0)}return}
 if(a==='choose'){if(G.choosePhase(state)){save();render();window.scrollTo(0,0)}return}
 if(a.startsWith('act:')){if(G.act(state,a.split(':')[1])){if(state.phase==='result')best=Math.max(best,state.day);save();render();window.scrollTo(0,0)}return}
});
render();
})();

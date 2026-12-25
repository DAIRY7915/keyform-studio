(() => {
'use strict';
const $=s=>document.querySelector(s),K=Keyform;
const icons={help:'<circle cx="12" cy="12" r="9"/><path d="M9.3 9.2a2.8 2.8 0 0 1 5.5.5c0 1.9-2.8 2.1-2.8 4M12 17h.01"/>',save:'<path d="M4 4h13l3 3v13H4z"/><path d="M8 4v6h8V4M8 20v-7h8v7"/>',box:'<path d="m12 2 9 5v10l-9 5-9-5V7l9-5Zm-9 5 9 5 9-5M12 12v10"/>',layers:'<path d="m2 8 10-5 10 5-10 5L2 8Zm0 5 10 5 10-5M2 18l10 5 10-5"/>',mouse:'<rect x="6" y="2" width="12" height="20" rx="6"/><path d="M12 5v4"/>',minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14M12 5v14"/>',reset:'<path d="M3 10a9 9 0 1 1 1.6 8M3 4v6h6"/>',expand:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',play:'<path d="m7 4 12 8-12 8z" fill="currentColor" stroke="none"/>',stop:'<rect x="5" y="5" width="14" height="14" rx="1" fill="currentColor" stroke="none"/>',pcb:'<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3"/><rect x="9" y="9" width="6" height="6" rx="1"/>',shell:'<path d="m3 8 9-5 9 5v8l-9 5-9-5V8Zm0 0 9 5 9-5m-9 5v8"/>',sw:'<path d="m3 11 9-5 9 5v6l-9 5-9-5v-6Zm0 0 9 5 9-5m-9 5v6M8 8V5l4-2 4 2v3"/>',caps:'<path d="m2.5 16 3-10 12-1 4 10-9 5-10-4Z"/><path d="m5.5 6 7 4 5-5m-5 5v10"/>',zap:'<path d="m13 2-8 12h6l-1 8 9-13h-7l1-7Z"/>',check:'<path d="m5 12 4 4 10-10"/>',x:'<path d="m6 6 12 12M18 6 6 18"/>'};
icons.plate=icons.layers;
icons.stab='<rect x="2" y="5" width="6" height="9" rx="1.4"/><rect x="16" y="5" width="6" height="9" rx="1.4"/><path d="M5 11v6q0 2 2 2h10q2 0 2-2v-6M8 9h8"/>';
const I=n=>'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24">'+(icons[n]||'')+'</svg>';
function fillIcons(node=document){node.querySelectorAll('i[data-i]').forEach(el=>el.innerHTML=I(el.dataset.i))}
fillIcons();
const labels={pcb:'PCB',plate:'定位板',sw:'轴体',stab:'卫星轴',shell:'外壳',caps:'键帽'},order=Object.keys(labels);
const descriptions={plate:'开孔随 PCB 配列匹配；选择材质可查看定位板落位。',pcb:'选择配列，同步匹配底壳尺寸和定位板。',shell:'选择外壳材质与颜色，预览整机质感。',sw:'选择手感，查看轴体插入定位板的过程。',caps:'选择键帽配色与高度，查看键帽压合。'};
let conf={pcb:'65',plate:K.defaultPlate,shell:'carbon',sw:'red',caps:'retro'},tab='pcb',renderer,activeStep=null,playing=false,focusBefore=null,toastTimer;
const installed=new Set();
const stabilizers={screw:'PCB 螺丝固定式',clip:'定位板卡扣式'};
function required(){return order.find(k=>!installed.has(k))}
function unlocked(k){return installed.has(k)||k===required()}
const stabOptions=Object.entries(stabilizers).map(([id,name])=>({
 id,name,detail:id==='screw'?'螺丝从 PCB 背面锁紧轴座':'轴座卡入定位板开孔固定'
}));
function partImage(type,id){
 const explicit=K.catalog[type]?.find(o=>o.id===id)?.image;
 if(explicit){
   const embedded=window.KEYFORM_IMAGES?.[explicit.split('/').pop().replace('.webp','')];
   const revision=id==='carbon-real'?window.KeyformImportedPlate?.meta.sourceSHA256?.slice(0,12):null;
   return embedded||explicit+(revision?'?v='+revision:'');
 }
 const key=type+'-'+id+(type==='plate'?'-'+conf.pcb:'');
 return window.KEYFORM_IMAGES?.[key]||'parts/'+key+'.webp';
}
function showSample(){const o=K.catalog[tab].find(x=>x.id===conf[tab]),pieces=o.detail.split(' · ');$('#sampleName').textContent=o.name;$('#sampleDetail').textContent=pieces[0];$('#sampleParam').textContent=pieces[1]||'';$('#sampleImage').src=partImage(tab,o.id);$('#categoryIndex').textContent='0'+(order.indexOf(tab)+1)+' / '+String(order.length).padStart(2,'0');}
function safe(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function splitDetailTags(detail){
 return String(detail??'').split('·').map(tag=>tag.trim()).filter(tag=>tag.length>0);
}
function card(type,id,name,detail,img,chosen){
 const option=K.catalog[type]?.find(o=>o.id===id),compatible=type!=='plate'||K.plateCompatible(option,conf.pcb);
 const unavailable=type==='plate'&&id==='carbon-real'&&!window.KeyformImportedPlate;
 const disabled=!compatible||unavailable;
 const key=type==='stab'?'data-stab':'data-opt';
 const tags=splitDetailTags(detail).map(tag=>'<span>'+safe(tag)+'</span>').join('');
 const illustration=img?'<img src="'+img+'" alt="">':I('stab');
 return '<article class="part-card '+(chosen?'equipped':'')+'" data-part="'+id+'" data-kind="'+type+'">'+
 '<div class="part-art">'+illustration+(id==='carbon-real'?'<span class="preview-badge">3D 可旋转预览</span>':'')+'</div><div class="part-data"><strong>'+safe(name)+'</strong><div class="spec-tags">'+tags+'</div></div>'+
 '<div class="part-actions"><button data-info aria-label="查看'+name+'介绍">查看介绍</button><button class="animated-button" '+key+'="'+id+'" '+(disabled?'disabled ':'')+'aria-label="选用'+name+'"'+(disabled?' title="'+(unavailable?'模型暂未载入，请刷新重试':'请先选择 60% ISO PCB')+'"':'')+'><span>'+(unavailable?'载入失败':!compatible?'需 ISO 配列':chosen?'已选用':'选用')+'</span><span aria-hidden="true"></span></button></div></article>';
}
function updateOptions(){
 const list=tab==='stab'?stabOptions:K.catalog[tab];
 if(tab==='stab')$('#categoryIndex').textContent='04 / 06';else showSample();
 const available=tab==='plate'?list.filter(o=>K.plateCompatible(o,conf.pcb)).length:list.length;
 $('#categoryName').textContent=labels[tab]+'选择';$('#categoryCount').textContent=available+' 种可选'+(available<list.length?' / '+list.length+' 种配件':'');
 $('#categoryHelp').textContent=tab==='plate'?'黑碳纤维定位板适配 60% ISO；双击配件可查看细节与配列说明。':'双击配件卡片或点击「查看介绍」了解详情。';
 $('#options').innerHTML=list.map(o=>card(tab,o.id,o.name,o.detail,tab==='stab'?null:partImage(tab,o.id),installed.has(tab)&&conf[tab]===o.id)).join('');
}
const introductions={pcb:'PCB 决定键位布局，热插拔插座用于连接轴体。',plate:'定位板的开孔固定轴体位置。模型中的开孔会跟随当前 PCB 配列。',sw:'轴体决定按键的触感。选好轴体后，还可以为长键选择卫星轴。',shell:'外壳从下方承托 PCB 和定位板，决定整把键盘的外观。',caps:'键帽压合在轴心上，配色和轮廓会直接体现在成品预览中。',stab:'卫星轴支撑空格、回车等长键的两端，让偏离中心的按压也能带动整颗键帽。'};
let detailSource=null,listOffset=0,partPreview=null,detailGeneration=0;
function disposePartPreview(){detailGeneration++;partPreview?.dispose();partPreview=null}
function closeInfo(restore=true){
 disposePartPreview();
 $('#partPage').hidden=true;document.querySelector('.selection-zone').classList.remove('reading');
 document.querySelector('.selection-zone').scrollTop=listOffset;
 if(restore)detailSource?.querySelector('[data-info]')?.focus({preventScroll:true});
}
function openInfo(source){
 disposePartPreview();
 const type=source.dataset.kind,id=source.dataset.part;
 const o=type==='stab'?{name:stabilizers[id]+'卫星轴',detail:id==='screw'?'通过螺丝固定在 PCB 上':'通过卡扣固定在定位板上'}:K.catalog[type].find(v=>v.id===id);
 detailSource=source;const zone=document.querySelector('.selection-zone');listOffset=zone.scrollTop;
 const compatible=type!=='plate'||K.plateCompatible(o,conf.pcb);
 const interactive=type==='plate'&&id==='carbon-real';
 const visual=interactive?'<div class="part-visual interactive-visual"><div class="preview-caption"><span>实物模型 · 3D 预览</span><span>285 × 95 mm</span></div><div class="part-canvas-wrap"><img class="preview-poster" src="'+partImage(type,id)+'" alt="'+o.name+'"><canvas id="partCanvas" tabindex="0" role="img" aria-label="黑碳纤维定位板三维预览，拖动或使用方向键旋转，Home 键复位" aria-describedby="partGesture" hidden></canvas><p class="preview-message" role="status">正在载入三维模型…</p></div><div class="part-view-tools"><span id="partGesture">拖动旋转 · 方向键微调</span><div role="group" aria-label="定位板查看角度"><button data-pose="front" disabled aria-pressed="false">正面</button><button data-pose="back" disabled aria-pressed="false">背面</button><button data-pose="reset" disabled aria-pressed="true">复位</button></div></div></div>':
 '<div class="part-visual static-visual">'+(type==='stab'?I('stab'):'<img src="'+partImage(type,id)+'" alt="'+o.name+'">')+'</div>';
 const page=$('#partPage');page.innerHTML='<button class="back-list">← 返回配件列表</button><div class="part-profile">'+visual+
 '<div class="part-description"><small>'+ (labels[type]||'卫星轴')+' / 配件介绍</small><h2 id="partTitle" tabindex="-1">'+o.name+'</h2><strong>'+o.detail+'</strong><p>'+(o.introduction||introductions[type])+'</p>'+
 (type==='pcb'?'<p>这款配列有 '+K.layout(id).keys.length+' 个键位。</p>':'')+'<button class="primary animated-button"><span>'+(compatible?'选用此配件':'先选择 60% ISO PCB')+'</span><span aria-hidden="true"></span></button></div></div>';
 zone.classList.add('reading');page.hidden=false;zone.scrollTop=0;$('#partTitle').focus({preventScroll:true});
 page.querySelector('.back-list').onclick=()=>closeInfo();
 page.querySelector('.primary').onclick=async()=>{closeInfo(false);if(compatible)source.querySelector('[data-opt],[data-stab]').click();else{await choose('pcb','60iso');setTab('plate');toast('已切换到 60% ISO，请选用定位板')}};
 if(interactive)loadPartPreview(page,detailGeneration);
}
async function loadPartPreview(page,generation){
 const canvas=page.querySelector('#partCanvas'),message=page.querySelector('.preview-message');
 const current=()=>generation===detailGeneration&&canvas.isConnected&&!page.hidden;
 try{
   const asset=window.KeyformImportedPlate;if(!asset)throw Error('missing');
   await asset.load();if(!current())return;
   canvas.hidden=false;
   const markPose=pose=>page.querySelectorAll('[data-pose]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pose===pose)));
   partPreview=new K.PartPreview(canvas,asset,markPose);
   page.querySelector('.preview-poster').hidden=true;message.hidden=true;
   page.querySelectorAll('[data-pose]').forEach(button=>{button.disabled=false;button.onclick=()=>{
     partPreview?.view(button.dataset.pose);markPose(button.dataset.pose);
   }});
 }catch{
   if(!current())return;
   partPreview?.dispose();partPreview=null;canvas.hidden=true;
   message.textContent='三维预览暂未载入，可先查看图片。';
   const retry=document.createElement('button');retry.className='preview-retry';retry.textContent='重新载入';
   retry.onclick=()=>{message.textContent='正在载入三维模型…';loadPartPreview(page,generation)};
   message.append(' ',retry);
 }
}
function browse(e){
 const source=e.target.closest('[data-part]');if(!source)return;
 if(e.target.closest('[data-info]')||(e.type==='dblclick'&&!e.target.closest('button')))openInfo(source);
}
document.querySelector('.selection-zone').addEventListener('dblclick',browse);
document.querySelector('.selection-zone').addEventListener('click',browse);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#partPage').hidden&&!$('#modal').open)closeInfo()});
function updateSpecs(){let l=K.layout(conf.pcb);$('#modelCode').textContent='KF-'+conf.pcb.toUpperCase();$('#modelMeta').textContent=K.pcbLabel(conf.pcb)+' 配列 / '+l.keys.length+' 键';$('#emptyStage').hidden=installed.size>0;
 if(!installed.size){$('#modelCode').textContent='待组装';$('#modelMeta').textContent='请选择 PCB'}
 $('#save').disabled=$('#replay').disabled=Boolean(required());
 updateSteps();}
function setTab(t){if(!$("#partPage").hidden)closeInfo(false);const wasTab=document.activeElement?.closest('#tabs'),wasOption=document.activeElement?.closest('#options');tab=t;$('#tabs').innerHTML=order.map(k=>'<button type="button" class="tab '+(k===t?'is-active':'')+'" data-tab="'+k+'" '+(unlocked(k)?'':'disabled')+' aria-pressed="'+(k===t)+'">'+I(k)+labels[k]+'</button>').join('');updateOptions();updateSteps();if(wasTab)document.querySelector('#tabs .is-active').focus({preventScroll:true});else if(wasOption)document.querySelector('#options button')?.focus({preventScroll:true})}
function buildAssemblyItems(assembly,conf,installed,catalog,stabilizers,active,next){
 const currentId=active||next;
 return assembly.map(({id,label})=>{
   const selected=conf[id];
   const done=id==='stab'?installed.has('sw')&&Object.hasOwn(stabilizers,selected):installed.has(id);
   const name=id==='stab'?stabilizers[selected]:catalog[id].find(option=>option.id===selected)?.short;
   return {id,label,value:done?name:'待选择',done,enabled:done||id===next,current:id===currentId};
 });
}
function updateSteps(){
 const next=required();
 const items=buildAssemblyItems(K.assembly,conf,installed,K.catalog,stabilizers,activeStep,next);
 $('#partCount').textContent=items.filter(item=>item.done).length+' / '+items.length;
 const rail=$('#specs'),lastFocus=rail.contains(document.activeElement)?document.activeElement.dataset.step:null;
 rail.innerHTML=items.map(({id,label,value,done,enabled,current},i)=>{
   const name=id==='pcb'&&done?K.pcbLabel(conf.pcb)+' / '+K.layout(conf.pcb).keys.length+' 键':value;
   return '<button class="spec-item'+(done?' complete':'')+(current?' active':'')+'" data-step="'+id+'" '+(enabled?'':'disabled')+
     (current?' aria-current="step"':'')+' title="'+(done?'查看配置并演示':'选择')+label+'">'+
     '<span class="spec-label"><b>'+String(i+1).padStart(2,'0')+'</b>'+label+(done?' ✓':'')+'</span><strong>'+safe(name)+'</strong></button>';
 }).join('');
 if(lastFocus)rail.querySelector('[data-step="'+lastFocus+'"]')?.focus({preventScroll:true});
 const follow=rail.querySelector('[aria-current="step"]');
 if(follow&&rail.scrollWidth>rail.clientWidth)rail.scrollLeft+=follow.getBoundingClientRect().left-rail.getBoundingClientRect().left;
}
function status(msg,step){if(msg==='已装配')step=null;if($('#stageStatus').textContent!==msg)$('#stageStatus').textContent=msg;if(activeStep!==step){activeStep=step;updateSteps()}if(playing&&!msg){playing=false;playButton()}}
function playButton(){$('#replay').innerHTML=I(playing?'stop':'play')+'<span>'+(playing?'停止播放':'播放组装')+'</span>'}
function view(b){renderer.setSplit(b);$('#normal').classList.toggle('selected',!b);$('#exploded').classList.toggle('selected',b);$('#normal').setAttribute('aria-pressed',!b);$('#exploded').setAttribute('aria-pressed',b)}
let selectionRequest=0;
async function choose(t,id){
 if(!unlocked(t))return;
 const request=++selectionRequest;
 if(t==='plate'){
   if(!K.plateCompatible(K.catalog.plate.find(o=>o.id===id),conf.pcb))return toast('请先选择 60% ISO PCB');
   if(id==='carbon-real'){
     const button=$('#options [data-opt="carbon-real"]');
     if(button){button.disabled=true;button.setAttribute('aria-busy','true');button.querySelector('span').textContent='正在载入'}
     try{if(!window.KeyformImportedPlate)throw Error('missing');await window.KeyformImportedPlate.load()}
     catch{if(request===selectionRequest){updateOptions();toast('定位板模型载入失败，请刷新重试')}return}
     if(request!==selectionRequest||!K.plateCompatible(K.catalog.plate.find(o=>o.id===id),conf.pcb))return;
   }
 }
 const first=!installed.has(t);
 renderer.stop();conf={...conf,[t]:id};installed.add(t);view(false);
 if(t==='pcb'&&!K.plateCompatible(K.catalog.plate.find(o=>o.id===conf.plate),conf.pcb)){
   conf.plate=K.defaultPlate;delete conf.stab;order.slice(1).forEach(k=>installed.delete(k));
   renderer.setConf(conf);renderer.start('single',null,'pcb');setTab('plate');updateSpecs();
   toast('已更换配列，请重新选择适配的定位板');return;
 }
 if(first||t==='stab'){renderer.setConf(conf);renderer.start('single',null,t)}else renderer.start(t,{...conf});
 setTab(first?(required()||t):t);updateSpecs();if(first)document.querySelector('.selection-zone').scrollTop=0;
}
function replay(){if(playing){renderer.stop();return}view(false);renderer.start('all');if(!renderer.reduced){playing=true;playButton()}else toast('已显示完整装配')}
function toast(msg){$('#toast').textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').textContent='',2100)}
document.documentElement.classList.add('js');renderer=new K.Renderer($('#board'),conf,status);renderer.installed=installed;setTab(tab);updateSpecs();
$('#tabs').onclick=e=>{let b=e.target.closest('[data-tab]');if(b)setTab(b.dataset.tab)};
$('#options').onclick=e=>{let b=e.target.closest('[data-opt],[data-stab]');if(b)choose(tab,b.dataset.opt||b.dataset.stab)};
$('#specs').onclick=e=>{
 const button=e.target.closest('[data-step]');if(!button||button.disabled)return;
 const id=button.dataset.step;
 setTab(id);
 const zone=document.querySelector('.selection-zone');
 zone.scrollTop=0;

 if(id==='stab'?Boolean(conf.stab):installed.has(id)){view(false);renderer.start('single',null,id)}
};
$('#normal').onclick=()=>{renderer.stop();view(false)};$('#exploded').onclick=()=>{renderer.stop();view(true)};$('#replay').onclick=replay;$('#reset').onclick=()=>renderer.reset();
function full(b){$('#stage').classList.toggle('expanded',b);document.body.classList.toggle('preview-expanded',b);$('#full').setAttribute('aria-label',b?'退出展开':'展开预览');$('#full').title=b?'退出展开':'展开预览';renderer.invalidate()}$('#full').onclick=()=>full(!$('#stage').classList.contains('expanded'));window.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#stage').classList.contains('expanded'))full(false)});
let modal=$('#modal');const storageKey='keyform.saved.v1';
function readSaves(){
 try{
  const saved=JSON.parse(localStorage.getItem(storageKey)||'[]');
  if(!Array.isArray(saved))return [];
  return saved.filter(x=>x&&typeof x.name==='string'&&x.conf)
   .map(x=>({...x,conf:{plate:K.defaultPlate,...x.conf}}))
   .filter(x=>order.filter(k=>k!=='stab').every(k=>K.catalog[k].some(o=>o.id===x.conf[k]))&&K.plateCompatible(K.catalog.plate.find(o=>o.id===x.conf.plate),x.conf.pcb));
 }catch{return []}
}
function dialog(k){if(!modal.open)focusBefore=document.activeElement;let inner=$('#modalContent');if(k==='help'){inner.innerHTML='<h2>操作指南</h2><ul><li>拖动可绕键盘中心旋转。滚轮用于滚动页面。聚焦模型后也可用方向键旋转。</li><li>在零件配置中选择零件，直接观看对应装配动作；再次点击已选零件即可重播。</li><li>切换到「分解视图」查看层次，或点击「播放组装」按 PCB、定位板、轴体、卫星轴、外壳、键帽的顺序装配。</li><li>点击「保存方案」保存到当前浏览器，之后可从方案库恢复。</li></ul>'}
 if(k==='save'){inner.innerHTML='<h2>保存当前方案</h2><p>'+K.pcbLabel(conf.pcb)+' 配列 / '+K.catalog.plate.find(x=>x.id===conf.plate).name+' / '+K.catalog.sw.find(x=>x.id===conf.sw).name+' / '+stabilizers[conf.stab]+' / '+K.catalog.caps.find(x=>x.id===conf.caps).name+'</p><form id="saveForm"><label for="buildName">方案名称</label><input id="buildName" name="buildName" required maxlength="45" value="我的 KF-'+conf.pcb.toUpperCase()+'" autocomplete="off"><button class="primary" type="submit">'+I('save')+'保存到方案库</button></form>';$('#saveForm').onsubmit=e=>{e.preventDefault();const name=$('#buildName').value.trim();if(!name){$('#buildName').focus();return}let a=readSaves();a.unshift({id:Date.now(),name,conf:{...conf}});try{localStorage.setItem(storageKey,JSON.stringify(a));modal.close();toast('方案已保存到此浏览器')}catch{toast('无法保存，请检查浏览器存储权限')}}}
 if(k==='library'){let all=readSaves();inner.innerHTML='<h2>我的方案库</h2>'+(all.length?'<div class="library-list">'+all.map(x=>'<div class="saved-row"><div><strong>'+safe(x.name)+'</strong><small>'+K.pcbLabel(x.conf.pcb)+' / '+K.catalog.plate.find(v=>v.id===x.conf.plate).name+' / '+K.catalog.sw.find(v=>v.id===x.conf.sw).name+'</small></div><button type="button" data-load="'+x.id+'">载入</button></div>').join('')+'</div>':'<p>还没有保存的方案。在工作台挑好零件后，点击「保存方案」，就能在这里找回它。</p>');inner.querySelectorAll('[data-load]').forEach(b=>b.onclick=()=>{let o=all.find(x=>x.id===+b.dataset.load);if(!o)return;selectionRequest++;renderer.stop();conf={...o.conf};installed.clear();(stabilizers[conf.stab]?order:order.slice(0,3)).forEach(k=>installed.add(k));renderer.setConf(conf);renderer.reset();view(false);setTab(required()||'stab');updateSpecs();modal.close();toast('已载入「'+o.name+'」')})}
 inner.querySelector('h2').id='dialogTitle';if(!modal.open)modal.showModal();if(k==='save')$('#buildName').focus()}
$('#help').onclick=()=>dialog('help');$('#save').onclick=()=>dialog('save');$('#libNav').onclick=()=>dialog('library');$('#workNav').onclick=()=>{if(modal.open)modal.close();document.querySelector('.selection-zone').scrollTo({top:0,behavior:'smooth'})};$('#closeDialog').onclick=()=>modal.close();modal.addEventListener('close',()=>focusBefore?.focus());modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
})();

/* KEYFORM / parametric keyboard model. Coordinates are in key units (x, height, front). */
(() => {
'use strict';
const K=window.Keyform={};
// One sequence drives the step buttons, playback labels, and mesh motion.
K.assembly = [
 {id:'pcb',layer:1,label:'PCB',start:0,end:.12,lift:1},
 {id:'plate',layer:2,label:'定位板',start:.12,end:.24,lift:1},
 {id:'sw',layer:3,label:'轴体',start:.24,end:.43,lift:1},
 {id:'stab',layer:5,label:'卫星轴',start:.43,end:.62,lift:1},
 {id:'shell',layer:0,label:'外壳',start:.62,end:.80,lift:-1},
 {id:'caps',layer:4,label:'键帽',start:.80,end:1,lift:1}
];
K.defaultPlate='aluminum';
K.catalog={
 plate:[
  {id:'carbon-real',name:'黑碳纤维定位板',short:'黑碳纤维 · ISO',detail:'原作模型 · 60% ISO · 285 × 95',color:'#303238',pcbIds:['60iso'],image:'parts/plate-carbon-real.webp',introduction:'来自你制作的黑碳纤维定位板模型，保留原始开孔、固定结构和编织纹理。它采用 ISO 大回车与短左 Shift 配列，搭配「60% ISO PCB」进行组装预览。'},
  {id:'aluminum',name:'铝合金定位板',short:'铝合金',detail:'铝合金 · 灰绿色哑光',color:'#858c7e'},
  {id:'brass',name:'黄铜定位板',short:'黄铜',detail:'黄铜 · 暖金色',color:'#b08d57'},
  {id:'fr4',name:'FR4 定位板',short:'FR4',detail:'玻纤环氧板 · 墨绿色哑光',color:'#33463c'}
 ],
 pcb:[{id:'60iso',name:'60% ISO PCB',short:'60% ISO · 62 键',detail:'ISO 大回车 · 适配黑碳纤维定位板',color:'#514c66'},{id:'65',name:'65% 热插拔 PCB',short:'65% · 热插拔',detail:'紧凑配列 · 独立方向键',color:'#477461'},{id:'60',name:'60% 热插拔 PCB',short:'60% · 热插拔',detail:'ANSI 配列 · 无独立方向键',color:'#514c66'},{id:'75',name:'75% 热插拔 PCB',short:'75% · 热插拔',detail:'功能配列 · 独立 F 区',color:'#526e85'}],
 shell:[{id:'carbon',name:'石墨黑铝壳',short:'石墨黑 · 铝壳',detail:'阳极氧化铝 · 细砂纹理',color:'#494c46'},{id:'ivory',name:'象牙白铝壳',short:'象牙白 · 铝壳',detail:'涂层铝合金 · 柔和哑光',color:'#ddd9c6'},{id:'sage',name:'鼠尾草绿外壳',short:'鼠尾草绿 · 塑料壳',detail:'ABS 塑料 · 轻量外壳',color:'#84927b'}],
 sw:[{id:'red',name:'线性红轴',short:'线性红轴',detail:'顺滑直上直下 · 45 gf',color:'#c65742'},{id:'brown',name:'段落茶轴',short:'段落茶轴',detail:'轻微段落反馈 · 55 gf',color:'#956044'},{id:'blue',name:'有声青轴',short:'有声青轴',detail:'清脆点击反馈 · 60 gf',color:'#4e9aab'}],
 caps:[{id:'retro',name:'复古奶油键帽',short:'复古奶油 · Cherry',detail:'Cherry 高度 · PBT',color:'#e7dfc8',mod:'#aaa58e',accent:'#d87843'},{id:'polar',name:'极夜蓝键帽',short:'极夜蓝 · OEM',detail:'OEM 高度 · PBT',color:'#718398',mod:'#40546b',accent:'#bcdbd7'},{id:'forest',name:'森林苔绿键帽',short:'森林苔绿 · XDA',detail:'XDA 高度 · PBT',color:'#d8dfc5',mod:'#8b9d81',accent:'#e6bf6e'}]};
const parse=s=>s.split('|').map(k=>{const a=k.split('~');return [a[0],a[1]?+a[1]:1]});
function layout(id){
 const iso=id==='60iso',compact=id==='60'||iso;
 const rows=['Esc|1|2|3|4|5|6|7|8|9|0|-|=|Back~2','Tab~1.5|Q|W|E|R|T|Y|U|I|O|P|[|]|BSL~1.5','Caps~1.75|A|S|D|F|G|H|J|K|L|;|QUOTE|Enter~2.25','Shift~2.25|Z|X|C|V|B|N|M|,|.|/|Shift~2.75','Ctrl~1.25|Win~1.25|Alt~1.25|Space~6.25|Alt~1.25|Fn~1.25|Menu~1.25|Ctrl~1.25'];
 if(iso){rows[1]='Tab~1.5|Q|W|E|R|T|Y|U|I|O|P|[|]';rows[2]='Caps~1.75|A|S|D|F|G|H|J|K|L|;|QUOTE|BSL';rows[3]='Shift~1.25|LTGT|Z|X|C|V|B|N|M|,|.|/|Shift~2.75'}
 if(!compact){rows[0]+='|Del';rows[1]+='|Home';rows[2]+='|PgUp';rows[3]=rows[3].replace('2.75','1.75')+'|UP|PgDn';rows[4]='Ctrl~1.25|Win~1.25|Alt~1.25|Space~6.25|Alt|Fn|Ctrl|LEFT|DOWN|RIGHT'}
 if(id==='75'){rows.unshift('Esc|F1|F2|F3|F4|F5|F6|F7|F8|F9|F10|F11|F12|Prt|Ins|Del');rows[1]=rows[1].replace('Esc','TILDE').replace('Del','End')}
 const W=compact?15:16,H=rows.length,keys=[];
 rows.forEach((r,j)=>{let x=-W/2;parse(r).forEach(([key,w],i)=>{keys.push({key,w,x:x+w/2,z:j-(H-1)/2,row:j,delay:(i+j*.9)/(W+H-1)});x+=w})});
 if(iso)keys.push({key:'Enter',w:1.25,x:6.875,z:-.5,row:1,delay:.75,isoEnter:true});
 return {W,H,keys}}
K.layout=layout;
K.pcbLabel=id=>id==='60iso'?'60% ISO':id+'%';
K.plateCompatible=(plate,pcbId)=>Boolean(plate&&(!plate.pcbIds||plate.pcbIds.includes(pcbId)));
const pcbAspect = 28.5 / 9.5;
const goldenShare = (Math.sqrt(5) - 1) / 2;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>{t=clamp(t);return t*t*(3-2*t)},rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),shade=(c,s)=>c.map(v=>clamp(v*s)),baseRig=()=>({y:Array(7).fill(0),a:Array(7).fill(1),phase:Array(7).fill(1),amp:Array(7).fill(0)});
const labels={BSL:'\\',LTGT:'<',QUOTE:"'",Space:'',UP:'↑',DOWN:'↓',LEFT:'←',RIGHT:'→',TILDE:'~',Back:'Backspace'};
const symbols={'1':'!','2':'@','3':'#','4':'$','5':'%','6':'^','7':'&','8':'*','9':'(','0':')','-':'_','=':'+','[':'{',']':'}',';':':',QUOTE:'"',',':'<','.':'>','/':'?',BSL:'|'};
function atlas(keys){const unique=[...new Set(keys.map(k=>k.key))];let c=document.createElement('canvas');c.width=1024;c.height=1024;const cx=c.getContext('2d'),map={};for(let i=0;i<unique.length;i++){const k=unique[i],key=keys.find(v=>v.key===k),x=i%8*128,y=Math.floor(i/8)*80,txt=labels[k]??k;cx.fillStyle='#fff';cx.textBaseline='top';cx.font=(txt.length>2?'600 17px':'600 26px')+' Arial, sans-serif';cx.save();cx.translate(x+12,y+12);cx.scale(1/Math.max(.88,key.w*.61),1);cx.fillText(txt,0,0);cx.restore();if(symbols[k]){cx.font='13px Arial';cx.fillText(symbols[k],x+11,y+38)}map[k]=[x/1024,y/1024,(x+127)/1024,(y+79)/1024]}return {c,map}}
function rounded(x,z,w,d,r,n=3){let a=[];r=Math.min(r,w/2-.0001,d/2-.0001);for(let i=0;i<4;i++){let sx=i===0||i===3?1:-1,sz=i<2?1:-1,cx=x+sx*(w/2-r),cz=z+sz*(d/2-r);for(let j=0;j<=n;j++){let ang=i*Math.PI/2+j*Math.PI/(2*n);a.push([cx+Math.cos(ang)*r,cz+Math.sin(ang)*r])}}return a}
function build(conf){
 const obj=Object.fromEntries(Object.keys(K.catalog).map(k=>[k,K.catalog[k].find(o=>o.id===conf[k])]));const {W,H,keys}=layout(conf.pcb),at=atlas(keys),V=Array.from({length:7},()=>[]),faces=Array.from({length:7},()=>[]);let g=0,delay=0;
 // Apply the same board-depth scale to every mating surface and key center.
 const pcbLength = W + .02;
 const pcbDepth = pcbLength / pcbAspect;
 const depthScale = conf.pcb==='60iso'?1:pcbDepth / (H + .02);
 function poly(p,col,uv=null,ink=0,label=null){
   p=p.map(([x,y,z])=>[x,y,z*depthScale]);
   if(label)label={...label,z:label.z*depthScale,d:label.d*depthScale};
   const normal=faceNormal(p);
   const f={p,col,label,ink,delay};faces[g].push(f);let a=V[g];for(let j=1;j<p.length-1;j++){for(let n of [0,j,j+1])a.push(...p[n],...col,...(uv?uv[n]:[-1,-1]),ink,delay,...normal)}}
 function panel(r,y,c,tex=null,info=null){let p=r.map(([x,z])=>[x,y,z]);if(!tex){poly(p,c);return}const [x,z,w,d,key,ink]=info;let uv=r.map(([px,pz])=>[mix(tex[0],tex[2],(px-x)/w+.5),mix(tex[1],tex[3],(pz-z)/d+.5)]);poly(p,c,uv,ink,{x:x-w*.4,z:z-d*.37,y,key,w,d})}
 function walls(r1,y1,r2,y2,c,bright=1){for(let j=0;j<r1.length;j++){let k=(j+1)%r1.length,dx=r1[k][0]-r1[j][0],dz=r1[k][1]-r1[j][1],l=Math.hypot(dx,dz)||1;
 let f=bright*(.78+dz/l*.12-dx/l*.05);poly([[r1[j][0],y1,r1[j][1]],[r1[k][0],y1,r1[k][1]],[r2[k][0],y2,r2[k][1]],[r2[j][0],y2,r2[j][1]]],shade(c,f))}}
 function block(x,z,w,d,y,h,col,r=.04){let c=rgb(col),ring=rounded(x,z,w,d,r,1);walls(ring,y,ring,y+h,c);panel(ring,y+h,c);panel(ring.slice().reverse(),y,shade(c,.64))}
 const Wc=W+.72,Dc=H+.72,sc=rgb(obj.shell.color);
 let r0=rounded(0,0,Wc-.18,Dc-.18,.33,5),r1=rounded(0,0,Wc,Dc,.38,5),r2=rounded(0,0,Wc-.07,Dc-.07,.35,5),inside=rounded(0,0,W+.11,H+.11,.16,5);
 panel(r0.slice().reverse(),0,shade(sc,.72));walls(r0,0,r1,.13,sc,.8);walls(r1,.13,r1,.46,sc,.96);walls(r1,.46,r2,.51,sc,1.22);walls(r2,.51,inside,.51,shade(sc,1.23),1.13);walls(inside,.51,inside,.12,shade(sc,.7));panel(inside,.12,shade(sc,.68));
 for(const sx of [-1,1])for(const sz of [-1,1])block(sx*(W/2-.5),sz*(H/2-.3),1.2,.43,-.09,.11,'#30312d',.1);
 block(-W*.38,-Dc/2-.006,.66,.028,.18,.18,'#262924',.06);
 g=1;block(0,0,W+.02,conf.pcb==='60iso'?pcbDepth:H+.02,.17,.105,obj.pcb.color,.1);
 for(const k of keys){block(k.x,k.z,.36,.24,.278,.014,'#252c28',.04);for(let n of [-1,1])block(k.x+n*.24,k.z+.12,.085,.085,.277,.014,'#c0a46d',.025);block(k.x+.03,k.z-.36,.72,.022,.277,.009,'#96a179',.006)}
 // Each key has a through-opening. Wide keys keep the same central switch cutout.
 g=2;const plate=obj.plate.color;
 const importedPlate=obj.plate.id==='carbon-real'&&K.plateCompatible(obj.plate,conf.pcb)&&window.KeyformImportedPlate;
 if(!importedPlate)for(const k of keys){let hole=.70,pad=(1-hole)/2,side=(k.w-hole)/2;for(let s of [-1,1]){block(k.x,k.z+s*(.5-pad/2),k.w,pad,.391,.075,plate,.001);block(k.x+s*(hole/2+side/2),k.z,side,hole,.391,.075,plate,.001)}}
 g=3;for(const k of keys){delay=k.delay;block(k.x,k.z,.62,.64,.28,.23,'#414a42',.05);block(k.x,k.z,.75,.73,.46,.10,'#647064',.06);block(k.x,k.z,.61,.59,.55,.155,'#aeafa0',.075);block(k.x,k.z,.38,.37,.695,.033,'#51594d',.03);block(k.x,k.z,.16,.43,.715,.17,obj.sw.color,.02);block(k.x,k.z,.44,.16,.715,.17,obj.sw.color,.02)}
 if(conf.stab){for(const k of keys.filter(key=>key.w>=2||key.isoEnter)){
   g=5;delay=k.delay;
   const distance=conf.pcb==='60iso'?(k.w>5?2.625:.625):(k.w>5?2.35:.60), screw=conf.stab==='screw';
   const vertical=Boolean(k.isoEnter),position=side=>[k.x+(vertical?0:side*distance),k.z+(vertical?side*distance:0)];
   block(k.x+(vertical?.19:0),k.z+(vertical?0:.19),vertical?.07:2*distance,vertical?2*distance:.07,.49,.06,'#b4b8ba',.02);
   for(const side of [-1,1]){const [x,z]=position(side);block(x,z,vertical?(screw?.49:.39):.27,vertical?.27:(screw?.49:.39),screw?.29:.39,screw?.44:.34,screw?'#706758':'#bab9a6')}
   if(screw){g=6;for(const side of [-1,1]){const [x,z]=position(side);block(x,z,.19,.19,.11,.06,'#bbc0bb',.08);block(x,z,.09,.09,.17,.17,'#858780',.035)}}
 }}
 g=4;for(const k of keys){delay=k.delay;const isAccent=['Esc','Enter'].includes(k.key),isMod=k.key.length>1&&!['QUOTE','BSL','LTGT','TILDE','Space'].includes(k.key)&&!/^F\d/.test(k.key);let color=rgb(obj.caps[isAccent?'accent':isMod?'mod':'color']);
 if(k.isoEnter){
   const ring=(m,lean=0)=>[[-.875+m,-1+m],[.625-m,-1+m],[.625-m,1-m],[-.625+m,1-m],[-.625+m,-m],[-.875+m,-m]].map(([x,z])=>[x+k.x,z+k.z+lean]);
   const bottom=ring(.047),skirt=ring(.0355),top=ring(obj.caps.id==='forest'?.10:.14,-.035),lip=ring(obj.caps.id==='forest'?.126:.166,-.035);
   const height=1.018+(obj.caps.id==='polar'?.095:0),dark=color[0]*.3+color[1]*.59+color[2]*.11<.55;
   // Explicit triangles preserve the concave ISO outline at the inner corner.
   for(const tri of [[1,2,3],[1,3,4],[1,4,5],[1,5,0]]){panel(tri.map(i=>bottom[i]).reverse(),.63,shade(color,.53));panel(tri.map(i=>lip[i]),height+.026,color,at.map[k.key],[k.x-.125,k.z-.035,1.5-.332,2-.332,k.key,dark?1:0])}
   walls(bottom,.63,skirt,.69,color,.83);walls(skirt,.69,top,height,color,1.04);walls(top,height,lip,height+.026,color,1.17);
   continue;
 }
 let w=k.w-.071,d=.928,topW=w-(obj.caps.id==='forest'?.13:.205),topD=d-.21;
 let bottom=rounded(k.x,k.z,w-.022,d-.015,.074,2),skirt=rounded(k.x,k.z,w,d,.077,2),top=rounded(k.x,k.z-.035,topW,topD,.085,2),lip=rounded(k.x,k.z-.035,topW-.052,topD-.052,.075,2);
 let height=.986+(obj.caps.id==='polar'?.095:0)+(obj.caps.id==='forest'?0:[.065,.032,.006,0,.025,.045][k.row]||0);panel(bottom.slice().reverse(),.63,shade(color,.53));walls(bottom,.63,skirt,.69,color,.83);walls(skirt,.69,top,height,color,1.04);walls(top,height,lip,height+.026,color,1.17);const dark=color[0]*.3+color[1]*.59+color[2]*.11<.55;panel(lip,height+.026,color,at.map[k.key],[k.x,k.z-.035,topW-.052,topD-.052,k.key,dark?1:0])}
 const buffers=V.map(v=>new Float32Array(v));
 if(importedPlate)buffers[2]=importedPlate.mesh();
 return {V:buffers,faces,at,W,H:H*depthScale,pcbLength,pcbDepth,plateMaterial:importedPlate||null,keys:keys.map(k=>({...k,z:k.z*depthScale}))}}
function faceNormal(points){
 const [a,b,c]=points, ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2];
 const vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
 const x=vy*uz-vz*uy,y=vz*ux-vx*uz,z=vx*uy-vy*ux;
 const length=Math.hypot(x,y,z)||1;
 return [x/length,y/length,z/length];
}
// Tilt the keyboard on its stand, turn the stand, then view it from above.
// Column-major rotation matrix shared by every mesh, the light and the shadow.
function turntable(yaw,pitch,elevation){
 const c=Math.cos(yaw),s=Math.sin(yaw),ct=Math.cos(pitch-elevation),st=Math.sin(pitch-elevation);
 const ce=Math.cos(elevation),se=Math.sin(elevation);
 return new Float32Array([
   c, se*s, -ce*s,
   s*st, ce*ct-se*c*st, se*ct+ce*c*st,
   s*ct, -ce*st-se*c*ct, -se*st+ce*c*ct
 ]);
}
const VS=`attribute vec3 p,normal;attribute vec3 color;attribute vec2 uv;attribute float ink, delay;
uniform mat3 cam;uniform vec4 viewport;uniform vec4 motion;varying vec3 C,N,P;varying vec2 U;varying float I;
void main(){
 float lift=motion.x+motion.y*(1.-smoothstep(0.,1.,(motion.z-delay*.24)/.76));
 vec3 view=cam*vec3(p.x,p.y+lift-viewport.w,p.z);
 gl_Position=vec4(view.xy*viewport.xy,-view.z/35.,1.);
 float light=.81+.24*max(0.,dot(cam*normal,vec3(-.36,.72,.59)));
 C=color*light;U=uv;I=ink;N=cam*normal;P=view;}`;
const FS=`precision mediump float;varying vec3 C,N,P;varying vec2 U;varying float I;uniform sampler2D atlas,plateColor,plateNormal,plateRoughness,plateMetalness;uniform float opacity;
void main(){
 if(I>1.5){
   vec3 n=normalize(N);
   /*MAPPED_NORMAL*/
   vec3 light=normalize(vec3(-.36,.72,.59));
   float roughness=clamp(texture2D(plateRoughness,U).r,.2,1.);
   float metalness=texture2D(plateMetalness,U).r;
   float spec=pow(max(0.,dot(n,normalize(light+vec3(0.,0.,1.)))),mix(100.,5.,roughness));
   vec3 color=texture2D(plateColor,U).rgb*(.82+.34*max(0.,dot(n,light)))+vec3(spec*(.025+.08*metalness));
   gl_FragColor=vec4(color,opacity);return;
 }
 float a=U.x<0.?0.:texture2D(atlas,U).a;vec3 label=mix(vec3(.15,.16,.14),vec3(.96,.95,.90),I);gl_FragColor=vec4(mix(C,label,a),opacity);
}`;
function makeGL(canvas){let gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:true});if(!gl)return null;
 const derivatives=gl.getExtension('OES_standard_derivatives');
 const materialNormal=derivatives?`vec3 q1=dFdx(P),q2=dFdy(P);vec2 st1=dFdx(U),st2=dFdy(U);
   float determinant=st1.x*st2.y-st1.y*st2.x;
   if(abs(determinant)>.0000001){
     vec3 t=normalize((q1*st2.y-q2*st1.y)/determinant);
     vec3 b=normalize((-q1*st2.x+q2*st1.x)/determinant);
     vec3 map=texture2D(plateNormal,U).xyz*2.-1.;
     n=normalize(t*map.x+b*map.y+n*map.z);
   }`:'';
 const comp=(t,src)=>{let s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
 let prog=gl.createProgram();const shaders=[comp(gl.VERTEX_SHADER,VS),comp(gl.FRAGMENT_SHADER,(derivatives?'#extension GL_OES_standard_derivatives : enable\n':'')+FS.replace('/*MAPPED_NORMAL*/',materialNormal))];shaders.forEach(s=>gl.attachShader(prog,s));gl.linkProgram(prog);shaders.forEach(s=>gl.deleteShader(s));if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
 let loc={};for(let n of ['p','color','uv','ink','delay','normal'])loc[n]=gl.getAttribLocation(prog,n);for(let n of ['cam','viewport','motion','opacity','atlas','plateColor','plateNormal','plateRoughness','plateMetalness'])loc[n]=gl.getUniformLocation(prog,n);
 const bufs=Array.from({length:7},()=>gl.createBuffer()),tex=gl.createTexture();gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(0,0,0,0);
 const materialKeys=['basecolor','normal','roughness','metalness'],materialNames=['plateColor','plateNormal','plateRoughness','plateMetalness'];
 const materialTextures=materialKeys.map((key,i)=>{const texture=gl.createTexture();gl.activeTexture(gl.TEXTURE1+i);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(i===1?[128,128,255,255]:[48,50,56,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.uniform1i(loc[materialNames[i]],i+1);return texture});
 let materialUploaded=false;
 return {upload(m){m.V.forEach((v,g)=>{gl.bindBuffer(gl.ARRAY_BUFFER,bufs[g]);gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW)});
 if(m.plateMaterial?.state==='ready'&&!materialUploaded){materialKeys.forEach((key,i)=>{gl.activeTexture(gl.TEXTURE1+i);gl.bindTexture(gl.TEXTURE_2D,materialTextures[i]);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,m.plateMaterial.images[key]);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);gl.generateMipmap(gl.TEXTURE_2D)});gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);materialUploaded=true}
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,m.at.c);gl.uniform1i(loc.atlas,0)},
 draw(m,rig,c,v){gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniformMatrix3fv(loc.cam,false,c);gl.uniform4fv(loc.viewport,v);for(let g=0;g<m.V.length;g++){if(rig.a[g]<.006)continue;gl.uniform1f(loc.opacity,rig.a[g]);gl.uniform4f(loc.motion,rig.y[g],rig.amp[g],rig.phase[g],0);gl.bindBuffer(gl.ARRAY_BUFFER,bufs[g]);for(let [n,num,off] of [['p',3,0],['color',3,12],['uv',2,24],['ink',1,32],['delay',1,36],['normal',3,40]]){gl.enableVertexAttribArray(loc[n]);gl.vertexAttribPointer(loc[n],num,gl.FLOAT,false,52,off)}gl.drawArrays(gl.TRIANGLES,0,m.V[g].length/13)}},
 dispose(){bufs.forEach(b=>gl.deleteBuffer(b));[tex,...materialTextures].forEach(t=>gl.deleteTexture(t));gl.deleteProgram(prog);gl.getExtension('WEBGL_lose_context')?.loseContext()}}}

// Fallback uses the WebGL triangles, depth convention and legend atlas.
// A depth per pixel handles long case walls which intersect many keys in screen space.
function drawCPU(cx,mesh,rig,cam,w,h,s,cy,pivot){
 const atlas=mesh.at.c,aw=atlas.width,ah=atlas.height;
 const tex=mesh.at.pixels??=atlas.getContext('2d').getImageData(0,0,aw,ah).data;
 if(!cx.frame||cx.frame.width!==w||cx.frame.height!==h){
   cx.frame=cx.createImageData(w,h);
   cx.depth=new Float32Array(w*h);
 }
 const pixels=cx.frame.data,depth=cx.depth;
 pixels.fill(0);
 depth.fill(-Infinity);
 for(let layer=0;layer<mesh.V.length;layer++){
   const opacity=rig.a[layer];
   if(opacity<.006)continue;
   const verts=mesh.V[layer];
   for(let i=0;i<verts.length;i+=39){
     const lift=rig.y[layer]+rig.amp[layer]*(1-smooth((rig.phase[layer]-verts[i+9]*.24)/.76));
     const points=[];
     for(let j=i;j<i+39;j+=13){
       const x=verts[j],y=verts[j+1]+lift-pivot,z=verts[j+2];
       points.push([w/2+s*(cam[0]*x+cam[3]*y+cam[6]*z),cy-s*(cam[1]*x+cam[4]*y+cam[7]*z),cam[2]*x+cam[5]*y+cam[8]*z]);
     }
     const [a,b,c]=points,area=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);
     if(Math.abs(area)<1e-7)continue;
     const nx=verts[i+10],ny=verts[i+11],nz=verts[i+12];
     const light=.81+.24*Math.max(0,-.36*(cam[0]*nx+cam[3]*ny+cam[6]*nz)+.72*(cam[1]*nx+cam[4]*ny+cam[7]*nz)+.59*(cam[2]*nx+cam[5]*ny+cam[8]*nz));
     const x0=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),x1=Math.min(w-1,Math.ceil(Math.max(a[0],b[0],c[0])));
     const y0=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),y1=Math.min(h-1,Math.ceil(Math.max(a[1],b[1],c[1])));
     for(let py=y0;py<=y1;py++)for(let px=x0;px<=x1;px++){
       const u=((b[1]-c[1])*(px+.5-c[0])+(c[0]-b[0])*(py+.5-c[1]))/area;
       const v=((c[1]-a[1])*(px+.5-c[0])+(a[0]-c[0])*(py+.5-c[1]))/area;
       const t=1-u-v;
       if(Math.min(u,v,t)<0)continue;
       const z=u*a[2]+v*b[2]+t*c[2],index=py*w+px;
       if(z<depth[index])continue;
       depth[index]=z;
       let glyph=0,plateColor=null;
       if(verts[i+8]>1.5&&mesh.plateMaterial?.pixels.basecolor){
         const image=mesh.plateMaterial.pixels.basecolor;
         const U=u*verts[i+6]+v*verts[i+19]+t*verts[i+32],V=u*verts[i+7]+v*verts[i+20]+t*verts[i+33];
         const tx=((Math.floor(U*image.width)%image.width)+image.width)%image.width;
         const ty=((Math.floor((1-V)*image.height)%image.height)+image.height)%image.height;
         const offset=(ty*image.width+tx)*4;
         plateColor=[image.data[offset]/255,image.data[offset+1]/255,image.data[offset+2]/255];
       }else if(verts[i+8]<1.5&&verts[i+6]>=0){
         const tx=Math.min(aw-1,Math.max(0,Math.floor(aw*(u*verts[i+6]+v*verts[i+19]+t*verts[i+32]))));
         const ty=Math.min(ah-1,Math.max(0,Math.floor(ah*(u*verts[i+7]+v*verts[i+20]+t*verts[i+33]))));
         glyph=tex[(ty*aw+tx)*4+3]/255;
       }
       const pos=index*4,oldAlpha=pixels[pos+3]/255*(1-opacity),alpha=oldAlpha+opacity;
       for(let k=0;k<3;k++){
         const label=verts[i+8]?[.96,.95,.90][k]:[.15,.16,.14][k];
         const color=plateColor?plateColor[k]*light:verts[i+3+k]*light*(1-glyph)+label*glyph;
         pixels[pos+k]=(color*255*opacity+pixels[pos+k]*oldAlpha)/alpha;
       }
       pixels[pos+3]=alpha*255;
     }
   }
 }
 cx.putImageData(cx.frame,0,0);
}
// A separate, fixed-scale turntable for the imported part. It never changes the assembly.
K.PartPreview=class{
 constructor(canvas,asset,onRotate=()=>{}){
   this.canvas=canvas;this.frame=0;this.disposed=false;this.angle=-.18;this.pitch=1.04;
   const vertices=asset.mesh(),V=Array.from({length:7},()=>new Float32Array());V[2]=vertices;
   const atlas=document.createElement('canvas');atlas.width=atlas.height=2;
   this.m={V,at:{c:atlas},plateMaterial:asset};this.rig=baseRig();
   let minY=Infinity,maxY=-Infinity,hx=0,hz=0;
   for(let i=0;i<vertices.length;i+=13){hx=Math.max(hx,Math.abs(vertices[i]));hz=Math.max(hz,Math.abs(vertices[i+2]));minY=Math.min(minY,vertices[i+1]);maxY=Math.max(maxY,vertices[i+1])}
   this.pivot=(minY+maxY)/2;
   this.radiusX=Math.hypot(hx,hz,(maxY-minY)/2);
   this.radiusY=Math.hypot(hz,(maxY-minY)/2);
   this.gl=makeGL(canvas);this.cx=this.gl?null:canvas.getContext('2d');
   this.gl?.upload(this.m);
   this.events=new AbortController();const options={signal:this.events.signal};
   let pointer=null;
   canvas.addEventListener('pointerdown',e=>{
     if(!e.isPrimary||e.button!==0||pointer)return;
     pointer={id:e.pointerId,x:e.clientX,y:e.clientY};
     canvas.setPointerCapture(e.pointerId);canvas.classList.add('dragging');canvas.focus({preventScroll:true});
   },options);
   canvas.addEventListener('pointermove',e=>{
     if(pointer?.id!==e.pointerId)return;
     this.angle=(this.angle+(e.clientX-pointer.x)*.009)%(Math.PI*2);
     this.pitch=(this.pitch+(e.clientY-pointer.y)*.009)%(Math.PI*2);
     pointer.x=e.clientX;pointer.y=e.clientY;onRotate();this.invalidate();
   },options);
   const release=e=>{if(pointer?.id!==e.pointerId)return;pointer=null;canvas.classList.remove('dragging')};
   ['pointerup','pointercancel','lostpointercapture'].forEach(name=>canvas.addEventListener(name,release,options));
   canvas.addEventListener('keydown',e=>{
     const d={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.12],ArrowDown:[0,-.12]}[e.key];
     if(d){e.preventDefault();this.angle+=d[0];this.pitch+=d[1];onRotate();this.invalidate()}
     else if(e.key==='Home'){e.preventDefault();this.view('reset');onRotate('reset')}
   },options);
   this.resize=new ResizeObserver(()=>this.invalidate());this.resize.observe(canvas.parentElement);this.invalidate();
 }
 view(pose){this.angle=pose==='reset'?-.18:0;this.pitch=pose==='front'?Math.PI/2:pose==='back'?-Math.PI/2:1.04;this.invalidate()}
 invalidate(){if(!this.disposed&&!this.frame)this.frame=requestAnimationFrame(()=>{this.frame=0;this.draw()})}
 draw(){
   if(this.disposed)return;
   const canvas=this.canvas,box=canvas.getBoundingClientRect(),w=Math.round(box.width),h=Math.round(box.height);
   if(!w||!h)return;
   const dpr=this.gl?Math.min(devicePixelRatio||1,2):1;
   if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
   // At zero elevation, vertical extent depends only on plate depth and thickness.
   // Fit the worst rotation once per viewport size, so rotating cannot resize or clip the part.
   const s=Math.min((w-36)/(2*this.radiusX),(h-36)/(2*this.radiusY)),cam=turntable(this.angle,this.pitch,0);
   this.scale=s;
   if(this.gl)this.gl.draw(this.m,this.rig,cam,[2*s/w,2*s/h,0,this.pivot]);
   else drawCPU(this.cx,this.m,this.rig,cam,w,h,s,h/2,this.pivot);
 }
 dispose(){
   if(this.disposed)return;
   this.disposed=true;cancelAnimationFrame(this.frame);this.events.abort();this.resize.disconnect();this.gl?.dispose();
   this.canvas.classList.remove('dragging');
 }
};
K.Renderer=class{
 constructor(canvas,conf,notify){this.canvas=canvas;this.notify=notify;this.angle=0;this.pitch=.88;this.split=0;this.splitGoal=0;this.rig=baseRig();this.anim=null;this.frame=0;this.last=0;this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 this.gl=makeGL(canvas);if(!this.gl)this.cx=canvas.getContext('2d');this.shadow=document.createElement('canvas');this.shadow.setAttribute('aria-hidden','true');Object.assign(this.shadow.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none'});canvas.before(this.shadow);this.setConf(conf);
 let pointer=null;
 canvas.onpointerdown=e=>{if(!e.isPrimary||e.button!==0||pointer)return;pointer={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);canvas.classList.add('dragging')};
 canvas.onpointermove=e=>{if(!pointer||pointer.id!==e.pointerId)return;this.angle+=(e.clientX-pointer.x)*.009;this.pitch=clamp(this.pitch+(e.clientY-pointer.y)*.008,-1.4,1.56);pointer.x=e.clientX;pointer.y=e.clientY;this.invalidate()};
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(pointer?.id!==e.pointerId)return;pointer=null;canvas.classList.remove('dragging')};
 canvas.addEventListener('keydown',e=>{let d={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];if(d){e.preventDefault();this.angle+=d[0];this.pitch=clamp(this.pitch+d[1],-1.4,1.56);this.invalidate()}});
 const resize=new ResizeObserver(()=>this.invalidate());
 resize.observe(canvas.parentElement);
 resize.observe(document.documentElement)}
 setConf(conf){this.conf={...conf};this.m=build(conf);this.gl?.upload(this.m);this.invalidate();
   if(this.m.plateMaterial&&this.m.plateMaterial.state!=='ready')this.m.plateMaterial.load().then(()=>{if(this.m.plateMaterial){this.gl?.upload(this.m);this.invalidate()}}).catch(()=>this.notify('定位板材质未能载入，请重新选用','plate'));
 }
 reset(){this.angle=0;this.pitch=.88;this.invalidate()}
 setSplit(b){this.splitGoal=+b;this.invalidate()}
 stop(){if(this.anim?.target&&!this.anim.swapped)this.setConf(this.anim.target);this.anim=null;this.rig=baseRig();this.notify('',null);this.invalidate()}
 start(type,target,previewStep=null){this.stop();if(this.reduced){if(target)this.setConf(target);this.notify('已装配',previewStep||type);return}this.anim={type,target,previewStep,start:performance.now(),swapped:false};this.invalidate()}
 animate(now){let A=this.anim;if(!A)return;const all=A.type==='all',duration=all?9000:A.type==='sw'?4400:3300;let t=clamp((now-A.start)/duration),r=baseRig(),S=(a,b)=>smooth((t-a)/(b-a)),pulse=(a,b,c,d)=>S(a,b)*(1-S(c,d));let msg,step;
 if(all||A.previewStep){
  const sequence=K.assembly;
  const current=A.previewStep?sequence.find(s=>s.id===A.previewStep):sequence.find(s=>t<s.end)||sequence[sequence.length-1];
  const time=A.previewStep?mix(current.start,current.end,clamp(t/.82)):t;
  for(const part of sequence){
   const progress=clamp((time-part.start)/(part.end-part.start));
   const layer=part.layer;
   r.a[layer]=smooth(progress/.15);
   r.amp[layer]=part.lift*(part.id==='shell'?1.8:2.6);
   r.phase[layer]=progress;
   if(A.previewStep&&part.start>=current.end){r.a[layer]=S(.85,1);r.amp[layer]=0}
  }
  const mounting=sequence.find(part=>part.id==='stab');
  const progress=clamp((time-mounting.start)/(mounting.end-mounting.start));
  const screw=this.conf.stab==='screw';
  r.phase[5]=clamp((progress-.10)/.60);
  if(!screw)r.y[5]=-.10*Math.sin(Math.PI*clamp((progress-.70)/.21));
  r.a[6]=smooth((progress-.58)/.13);
  r.amp[6]=-1.05;r.phase[6]=clamp((progress-.64)/.34);
  if(A.previewStep&&time<mounting.start)r.a[6]=r.a[5];
  step=current.id;
  msg=String(sequence.indexOf(current)+1).padStart(2,'0')+' / '+{pcb:'PCB 就位',plate:'定位板对齐 PCB',sw:'轴体压入定位板',stab:progress<.25?'卫星轴对准长键两侧':progress<.68?'平衡杆与轴座落位':screw?'底部螺丝向上固定':'卡扣压入定位板',shell:'外壳从下方就位',caps:'键帽压合至轴心'}[step];
 }
 else {step=A.type;const g=K.assembly.find(part=>part.id===step).layer;for(let i=g+1;i<5;i++){r.y[i]=(1.4+(i-g)*.65)*pulse(0,.22,.79,1);r.a[i]=1-.97*pulse(.02,.19,.8,1)}r.y[g]=1.9*S(.09,.29)*(1-S(.37,.75));r.a[g]=1-.96*pulse(.2,.285,.31,.39);
 if(step==='sw'||step==='caps'){r.y[g]=1.9*S(.09,.29)*(1-S(.30,.37));r.amp[g]=1.9*S(.30,.37);r.phase[g]=clamp((t-.40)/.33)}
 if(step==='pcb'){r.y[2]=2.5*pulse(0,.23,.67,.88);r.a[2]=1-.82*pulse(.05,.21,.63,.85)}
 if(A.target&&!A.swapped&&t>=.30){this.setConf(A.target);A.swapped=true}
 let partName={plate:'定位板',sw:'轴体',caps:'键帽',pcb:'PCB',shell:'外壳'}[step];msg=t<.30?'移开'+(step==='sw'?'键帽与原轴体':'原部件'):t<.77?({plate:'定位板对齐 PCB，向下落位',sw:'轴体对准开孔，压入定位板',caps:'键帽对准轴心，向下压合',pcb:'PCB 对齐外壳，定位板落位',shell:'底壳对齐 PCB 安装位置'}[step]):partName+'就位'}
 this.rig=r;this.notify(msg,step);if(t>=1){this.anim=null;this.rig=baseRig();this.notify('',null)}}
 invalidate(){if(!this.frame)this.frame=requestAnimationFrame(t=>{this.frame=0;this.draw(t)})}
 draw(now){let dt=Math.min(50,Math.max(8,now-this.last));this.last=now;this.animate(now);this.split=this.reduced?this.splitGoal:mix(this.split,this.splitGoal,1-Math.exp(-dt/125));if(Math.abs(this.split-this.splitGoal)<.003)this.split=this.splitGoal;
 const c=this.canvas;
 const pageWidth=document.documentElement.clientWidth;
 const stage=c.closest('.stage');
 if(stage)stage.style.setProperty('--page-width',pageWidth+'px');
 const w=c.clientWidth,h=c.clientHeight;
 // Fit each preview mode once for this viewport. Dragging only changes orientation.
 const nominal=pageWidth*goldenShare/this.m.pcbLength;
 const halfLong=(this.m.pcbLength+1)/2;
 const splitView=this.splitGoal||this.split>.003;
 const clearance=splitView?3.55:.8;
 const cross=Math.hypot((this.m.pcbDepth+1)/2,clearance);
 const available=Math.max(1,(h-8)/2);
 const elevation=clamp((available/nominal-cross)/halfLong,.035,Math.PI/10);
 const s=this.pixelScale=Math.min(nominal,available/(halfLong*Math.sin(elevation)+cross*Math.cos(elevation)));
 if(!w||!h)return;
 const dpr=this.gl?Math.min(window.devicePixelRatio||1,2):1;
 if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){this.shadow.width=c.width=Math.round(w*dpr);this.shadow.height=c.height=Math.round(h*dpr)}
 const split=this.split,pitch=clamp(this.pitch-.24*split,-1.45,1.56),cam=turntable(this.angle,pitch,elevation);
 const levels=[0,1.30,2.45,3.95,5.55,3.95,3.95];let r=this.rig,rig={...r,y:r.y.map((y,i)=>y+split*levels[i])};
 if(this.installed)for(const part of K.assembly){if(!(part.id==='stab'?this.conf.stab:this.installed.has(part.id)))rig.a[part.layer]=0}
 const pivot=.55+split*levels[4]/2,cy=h/2;
 // Limit only installation travel near the viewport edge. The seated mesh keeps its scale.
 if(this.anim&&Math.abs(cam[4])>.001){
   const room=(available/s-Math.abs(cam[1])*halfLong-Math.abs(cam[7])*(this.m.pcbDepth+1)/2)/Math.abs(cam[4]);
   const lower=pivot-room+.12, upper=pivot+room-1.2;
   rig.amp=r.amp.map((lift,i)=>clamp(rig.y[i]+lift,lower,upper)-clamp(rig.y[i],lower,upper));
   rig.y=rig.y.map(y=>clamp(y,lower,upper));
 }
 const v=[2*s/w,2*s/h,0,pivot];
 const sh=this.shadow.getContext('2d');
 sh.setTransform(dpr,0,0,dpr,0,0);
 sh.clearRect(0,0,w,h);
 const shadowOpacity=.26*clamp(cam[5]/.45);
 if(shadowOpacity>0&&(!this.installed||this.installed.size)){
   const outline=rounded(0,0,this.m.W+.64,this.m.H+.65,.4,5);
   sh.save();
   sh.filter='blur('+Math.max(3,s*.18)+'px)';
   sh.fillStyle='rgba(10,12,12,'+shadowOpacity+')';
   sh.beginPath();
   outline.forEach(([x,z],i)=>{
     const X=w/2+s*(cam[0]*x-cam[3]*pivot+cam[6]*z+.08);
     const Y=cy-s*(cam[1]*x-cam[4]*pivot+cam[7]*z-.22);
     if(i)sh.lineTo(X,Y);else sh.moveTo(X,Y);
   });
   sh.closePath();sh.fill();sh.restore();
 }
 if(this.gl)this.gl.draw(this.m,rig,cam,v);else{this.cx.setTransform(dpr,0,0,dpr,0,0);drawCPU(this.cx,this.m,rig,cam,w,h,s,cy,pivot)}if(this.anim||this.split!==this.splitGoal)this.invalidate()}
};
})();

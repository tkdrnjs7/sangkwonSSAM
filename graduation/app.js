const $=id=>document.getElementById(id),all=q=>[...document.querySelectorAll(q)],val=id=>$(id).value,idx=id=>$(id).selectedIndex,paths={
folder:'M2 6h8l2 2h10v12H2zM2 7V4h7l2 2',rewind:'M5 4v16M19 5 8 12l11 7z',download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',undo:'M4 4v6h6M4 10a8 8 0 1 1 1 7',edit:'M4 16 16 4l4 4L8 20H4zM14 6l4 4',music:'M9 17V6l11-2v11M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0M20 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0',style:'M4 20 17 7l-3-3L1 17zM8 10l3 3M6 2v5M3.5 4.5h5M19 13v7M15.5 16.5h7',lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3',full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',photo:'M3 4h18v16H3zM3 16l6-6 5 5 3-3 4 4M16 8h.1',plus:'M12 4v16M4 12h16',play:'M7 4v16l13-8z',pause:'M7 5v14M17 5v14',sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6'}
const icon=k=>'<svg viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[k]+'"/></svg>'
all('[data-i]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.i)))
function mark(arr,n){arr.forEach((b,i)=>b.classList.toggle('on',i===n))}
all('nav button').forEach((b,i)=>b.onclick=()=>{mark(all('nav button'),i);all('.box').forEach((d,j)=>d.hidden=i!==j)})
const c=$('c'),g=c.getContext('2d',{alpha:false}),images=[],clamp=n=>Math.min(1,Math.max(0,n)),clock=t=>[Math.floor(t/60),Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':')
let offset=0,localSongURL='',messages=[],notes=[],noteTime=0,endAt=0,scenes=[],W,H,S,vertical,theme=2,picks=[2,6,14,1],stage=-1,lastVideo=null,solo=false,t=0,duration,intro,roll,rows,pages,cols,tempo,playing=false,origin,raf,recording=false,rec,ac,source,gain,streamOut,custom,buffers={},generation=0
const typeNames=['단정한 명조','또렷한 고딕','굵은 고딕','가을소풍 굵게','가을소풍 가늘게','둥근미소','알림장','은하수','우주','여행']
const files=['Gaeulsopung-Bold','Gaeulsopung-Light','Dunggeunmiso-R','Allimjang-R','Eunhasu','Wooju','Yeohaeng']
let faces=[3,6,7,3]
const fallback=['"AppleMyungjo","Batang","Noto Serif CJK KR",serif','sans-serif','sans-serif']
function family(i){return fallback[i]||'School'+i+',sans-serif'}
const samples=[]
for(let i of [3,4,5,6,7,8,9,0,1,2]){
 let b=document.createElement('button');b.textContent=typeNames[i];b.style.fontFamily=family(i);if(i===2)b.style.fontWeight='700'
 b.onclick=()=>{pause();faces[stage]=i;$('fontNotice').textContent='';syncFace();draw()}
 samples[i]=b;$('samples').append(b)}
function syncFace(){
 mark(samples,faces[stage]);mark(all('#fontStages button'),stage)
 all('#fontStages button').forEach((b,i)=>{b.disabled=![intro,roll,noteTime,messages.length][i];b.title=typeNames[faces[i]]})
 $('fontAll').hidden=solo
}
all('#fontStages button').forEach((b,i)=>b.onclick=()=>all('#parts button')[i].click())
$('fontAll').onclick=()=>{pause();faces.fill(faces[stage]);syncFace();draw();$('fontNotice').textContent=typeNames[faces[stage]]+' 글꼴을 전체 장면에 적용했어요.'}
const fontReady=Promise.all(files.map(async(file,j)=>{
 let i=j+3
 try{let face=await new FontFace('School'+i,'url("fonts/'+file+'.woff2")').load();document.fonts.add(face)}
 catch{samples[i].disabled=true;samples[i].title='글꼴을 불러올 수 없습니다.'}
})).then(()=>{
 $('fontNotice').textContent=samples.some(b=>b.disabled)?'불러오지 못한 글꼴은 기본 글꼴로 표시됩니다.':''
 draw()
})
function prepare(){
vertical=idx('ratio');W=vertical?1080:1920;H=vertical?1920:1080;S=vertical?.86:1
if(c.width!==W){c.width=W;c.height=H}
$('screen').classList.toggle('portrait',!!vertical);$('size').textContent=W+' × '+H
let groups=[{label:'',list:[]}],names=[]
for(let line of val('names').split(/\n/)){
let m=line.trim().match(/^\[([^\]]+)\](.*)$/)
if(m){groups.push({label:m[1],list:[]});line=m[2]}
let ns=line.trim().split(/[\s,，、;]+/).filter(Boolean);groups.at(-1).list.push(...ns);names.push(...ns)}
$('count').textContent=names.length+'명';let seen=new Set(),repeated=[...new Set(names.filter(n=>seen.has(n)||!seen.add(n)))]
$('alert').textContent=repeated.length?'중복 확인 · '+repeated.join(', '):''
cols=+val('columns')||(vertical?2:4);rows=[];pages=[];stage=-1
if(!solo)for(let a of groups){if(!a.list.length)continue
if(a.label)rows.push({label:a.label})
let part=[];for(let i=0;i<a.list.length;i+=cols){let r={list:a.list.slice(i,i+cols)};rows.push(r);part.push(r);if(part.length===(vertical?8:5)||i+cols>=a.list.length){pages.push({label:a.label,part});part=[]}}}
tempo=+val('speed');intro=!solo&&(val('school').trim()||val('sub').trim())?+val("introSec"):0
roll=rows.length?tempo*(idx('effect')?pages.length*5:(vertical?11:6)+rows.length*1.1):0
roll=Math.ceil(roll)
$('rollSec').placeholder=roll||'자동'
$('autoRoll').classList.toggle('enabled',!val('rollSec'))
if(roll&&val('rollSec'))roll=+val('rollSec')
messages=val('msg').trim().split(/\n\s*\n/).filter(Boolean)
notes=[]
if(!solo&&$('includeLetter').checked){
const limit=vertical?13:23
for(let paragraph of val('letter').trim().split(/\n\s*\n/)){
if(!paragraph.trim())continue
let page=[]
for(let raw of paragraph.split('\n')){
let chars=Array.from(raw.trim())
while(chars.length>limit){
let at=chars.slice(0,limit+1).lastIndexOf(' ')
if(at<limit*.53)at=limit
page.push(chars.splice(0,at).join('').trim());while(chars[0]===' ')chars.shift()}
if(chars.length)page.push(chars.join(''))}
while(page.length)notes.push(page.splice(0,vertical?6:4))}}
noteTime=notes.length*val('seconds');endAt=intro+roll+noteTime
$('letterCount').textContent=notes.length+'장 · '+noteTime+'초'
$('letterEditor').hidden=!$('includeLetter').checked
$('showLetter').disabled=!noteTime
duration=endAt+messages.length*val('hold')
scenes=[]
if(intro)scenes.push(['제목',0,intro])
if(roll)scenes.push(['졸업생 '+names.length+'명',intro,roll])
if(noteTime)scenes.push(['편지',intro+roll,noteTime])
if(messages.length)scenes.push(['엔딩'+(messages.length>1?' '+messages.length+'장':''),endAt,duration-endAt])
$('scenes').replaceChildren()
for(let [name,start,len] of scenes){let b=document.createElement('button');b.textContent=name+' · '+len+'초';b.style.flex=Math.max(.65,Math.min(1.7,len/7));b.onclick=()=>{pause();t=start+(name.startsWith('졸업생')&&idx('effect')?roll/pages.length/2:name==='편지'?val('seconds')/2:name.startsWith('엔딩')?val('hold')/2:len/2);$('seek').dataset.moved='1';draw()};$('scenes').append(b)}
$('seek').max=duration;$('total').textContent=clock(Math.ceil(duration));$('save').disabled=!duration;$('play').disabled=!duration
$('status').textContent=duration?'':'문구나 명단을 입력해 주세요.'
}
function lettering(str,x,y,size,width,opacity=1){
if(!str||opacity<=0)return
g.save();g.globalAlpha=clamp(opacity);g.fillStyle=val('ink');g.textAlign='center';g.textBaseline='middle';g.shadowColor=light>.54?'#100a1be6':'#12091caa';g.shadowBlur=9+light*10;g.shadowOffsetY=3
let face=faces[stage];let font=n=>(face===2?'700 ':'400 ')+n+'px '+family(face)
g.font=font(size);let w=g.measureText(str).width;if(w>width)g.font=font(size*width/w)
g.fillText(str,x,y);g.restore()}
function lines(text,x,y,size,width,opacity){
let ls=text.trim().split('\n').flatMap(l=>l.match(new RegExp('.{1,'+(vertical?13:21)+'}','gu'))||[''])
size=Math.min(size,H*.72/(ls.length*1.45))
ls.forEach((l,i)=>lettering(l,x,y+(i-(ls.length-1)/2)*size*1.45,size,width,opacity))}
const probe=document.createElement('canvas')
probe.width=12;probe.height=8
const pg=probe.getContext('2d',{willReadFrequently:true}),lightCache=new WeakMap()
let light=.4
function luminance(img){
 if(!img || !(img.width||img.videoWidth)||img instanceof HTMLImageElement&&!img.naturalWidth)return .4
 let hit=lightCache.get(img)
 if(hit!==undefined)return hit
 try{
 pg.drawImage(img,0,0,12,8)
 let d=pg.getImageData(2,1,8,6).data,sum=0
 for(let i=0;i<d.length;i+=4)sum+=.213*d[i]+.715*d[i+1]+.072*d[i+2]
 let v=sum/(48*255)
 if(!(img instanceof HTMLVideoElement)||img.readyState>=2)lightCache.set(img,v)
 return v
 }catch{return .4}
}
const ease=x=>{x=clamp(x);return x*x*(3-2*x)}
function layer(id,elapsed,length,active){
 let img=images[id],movie=img instanceof HTMLVideoElement?img:null
 if(active){
 if(lastVideo&&lastVideo!==movie)lastVideo.pause()
 lastVideo=movie
 }
 if(movie&&movie.readyState>=2){
 if(active){
 let target=elapsed%movie.duration
 if(!movie.seeking&&Math.abs(movie.currentTime-target)>(playing?.35:.09))movie.currentTime=target
 if(playing&&movie.paused)movie.play().catch(()=>{})
 }
 let w=movie.videoWidth,h=movie.videoHeight,z=Math.max(W/w,H/h)
 g.drawImage(movie,(W-w*z)/2,(H-h*z)/2,w*z,h*z)
 }else if(id===8){g.fillStyle='#050506';g.fillRect(0,0,W,H)}
 else if(img instanceof HTMLCanvasElement||img?.naturalWidth){
 let z=Math.max(W/img.width,H/img.height)*(1+.043*ease(elapsed/Math.max(1,length)))
 g.drawImage(img,(W-img.width*z)/2,(H-img.height*z)/2,img.width*z,img.height*z)
 }else{let q=g.createRadialGradient(W*.4,H,0,W*.45,H,H*1.14);q.addColorStop(0,id===9?'#a76837':'#455493');q.addColorStop(1,id===9?'#241313':'#090b20');g.fillStyle=q;g.fillRect(0,0,W,H)}
}
function backdrop(){
let lengths=[intro,roll,noteTime,duration-endAt],starts=[0,intro,intro+roll,endAt]
let part=t<intro?0:t<intro+roll?1:t<endAt?2:messages.length||solo?3:noteTime?2:roll?1:0
if(stage!==part){stage=part;syncPanel()}
let first=part,last=part
while(first>0&&picks[first-1]===theme)first--
while(last<3&&picks[last+1]===theme)last++
let prev=first-1
while(prev>=0&&!lengths[prev])prev--
let dt=t-starts[first],mix=prev<0?1:ease(dt/Math.min(.86,lengths[part]*.42))
light=luminance(images[theme])
if(mix<1){
 let id=picks[prev]
 layer(id,lengths[prev],lengths[prev],false)
 light=mix*light+(1-mix)*luminance(images[id])
}
g.globalAlpha=mix
layer(theme,dt,starts[last]+lengths[last]-starts[first],true)
g.globalAlpha=1
let dim=+val('dim')/100
g.fillStyle='rgba(11,8,30,'+(dim+(1-dim)*clamp((light-.44)*.82))+')';g.fillRect(0,0,W,H)
let f=idx('fx')||[2,1,3,3,4,1,3,3,4,3,2,3,3,3,4,2,3,1][theme]||4;if(f===4)return
for(let i=1;i<=100;i++){
let n=(i*0.618034)%1,x=((i*151.25+35*Math.sin(t*.5+i)+W)%W),h=f===1&&theme===1&&!vertical?H*.36:H,y=((i*71.9+t*(f===3?-8:30+n*63)+h*10000)%h)
g.save();g.translate(x,y);g.globalAlpha=(theme===9?.26:1)*(.45+.25*Math.sin(i+t*1.8))*(f===2?.7:1);g.fillStyle=f===2?'#ffd0dd':f===1?'white':'#ffe2ac'
g.beginPath();if(f===2){g.rotate(i+t);g.ellipse(0,0,3+n*8,1+4*Math.abs(Math.sin(i+t)),0,0,7)}
else{if(f===3){g.shadowColor='#ffcc70';g.shadowBlur=14}g.arc(0,0,1+n*(theme===9&&i%3===0?48:3),0,7)}g.fill();g.restore()}}
function row(r,y,a){
if(r.label)return lettering(r.label,W/2,y,60*S,W*.8,a)
let dx=W*.82/cols;r.list.forEach((v,i)=>lettering(v,W/2+(i-(r.list.length-1)/2)*dx,y,69*S,dx*.88,a))}
function fade(x,len){return ease(Math.min(x,len-x)/Math.min(1.15,len*.32))}
function draw(){
backdrop();let u=t-intro
let zoom=val('scale')/100
let cy=([10,11,12,13,15,17].includes(theme)?.34:theme===16?.42:.5)
if(stage!==1&&cy<.5){let sh=g.createLinearGradient(0,0,0,H);sh.addColorStop(0,'#0e102121');sh.addColorStop(cy,'#0e10214d');sh.addColorStop(.68,'#0e102100');g.fillStyle=sh;g.fillRect(0,0,W,H)}
if(t<intro){
let title=val('school').trim(),sub=val('sub').trim(),a=fade(t,intro)
lettering(title,W/2,H*(cy-(sub?.045:0))+16*(1-ease(t/Math.min(1.5,intro*.45))),116*S*zoom,W*.85,a)
lettering(sub,W/2,H*(cy+(title?.096:0)),49*S*Math.min(zoom,1.2),W*.82,a)
}
else if(u<roll){
if(idx('effect')){let pageTime=roll/pages.length;let p=pages[Math.min(pages.length-1,Math.floor(u/pageTime))],rs=p.label?[{label:p.label},...p.part]:p.part;rs.forEach((r,i)=>row(r,H/2+(i-(rs.length-1)/2)*133,fade(u%pageTime,pageTime)))}
else{let offset=H*.96-u/roll*(H*.92+(rows.length-1)*138);rows.forEach((r,i)=>{let y=offset+i*138;if(y>0&&y<H)row(r,y,Math.min(y/H-.04,.96-y/H)*8)})}}
else if(t<endAt){
let at=Math.max(0,u-roll),len=+val('seconds'),page=notes[Math.floor(at/len)]||[],phase=at%len
let size=Math.min(81*S*zoom,W*.84/Math.max(1,...page.map(l=>Array.from(l).length))),gap=size*1.65
let center=Math.max(H*cy,gap*(page.length-1)/2+H*.12)
let step=Math.min(.38,len*.32/Math.max(1,page.length-1))
page.forEach((line,i)=>lettering(line,W/2,center+(i-(page.length-1)/2)*gap,size,W*.86,fade(phase,len)*ease((phase-i*step)/Math.min(.85,len*.16))))
}
else if(messages.length){let at=Math.max(0,t-endAt),len=+val('hold');lines(messages[Math.floor(at/len)]||'',W/2,H*(messages[Math.floor(at/len)]?.length>32?.5:cy),110*S*zoom,W*.84,fade(at%len,len)*ease((duration-t-Math.min(1.15,len*.22))/Math.min(1.3,len*.25)))}
mark([...$('scenes').children],scenes.findIndex(([,start,len])=>t>=start&&t<start+len))
if(duration){let opacity=1-ease(Math.min(t/Math.min(1.05,scenes[0][2]*.32),(duration-t)/Math.min(.95,scenes.at(-1)[2]*.25)))
g.fillStyle='rgba(0,0,0,'+opacity+')';g.fillRect(0,0,W,H)}
$('time').textContent=clock(t);$('seek').value=t}
function refresh(at){delete $("seek").dataset.moved;pause();prepare();t=Math.min(duration,at??(intro?intro/2:roll?(idx('effect')?roll/pages.length/2:roll/2):noteTime?val('seconds')/2:val('hold')/2));draw()}
function syncPanel(){
theme=picks[stage];syncFace()
mark(all('.themes button'),theme)
mark(all('#parts button'),stage)
all('#parts button').forEach((b,i)=>{b.disabled=![intro,roll,noteTime,messages.length][i];b.title=all('.themes button')[picks[i]]?.textContent||''})
$('same').hidden=solo
}
function setTheme(i){pause();picks[stage]=i;syncPanel();draw()}
$('same').onclick=()=>{pause();picks.fill(theme);syncPanel();draw();$('status').textContent='모든 장면에 같은 배경을 적용했습니다.'}
all('#parts button').forEach((b,i)=>b.onclick=()=>{pause();t=[intro/2,intro+(idx('effect')?roll/pages.length/2:roll/2),intro+roll+val('seconds')/2,endAt+val('hold')/2][i];$('seek').dataset.moved='1';draw()})

all('.themes button').forEach((b,i)=>b.onclick=()=>setTheme(i<4?i:i+4))
all('#mode button').forEach((b,i)=>b.onclick=()=>{solo=!!i;$('group').hidden=solo;mark(all('#mode button'),i);refresh()})
$('pic').onchange=async e=>{
pause();let files=[...e.target.files],which=stage;e.target.value=''
for(let file of files){
let video=file.type.startsWith('video/'),m=video?document.createElement('video'):new Image()
if(video){m.muted=true;m.loop=true;m.playsInline=true;m.preload='auto'}
let url=URL.createObjectURL(file)
try{await new Promise((ok,no)=>{m[video?'onloadeddata':'onload']=ok;m.onerror=no;m.src=url})}
catch{URL.revokeObjectURL(url);alert(file.name+' 파일을 읽지 못했습니다. 다른 파일을 선택해 주세요.');continue}
let id=images.length;images.push(m)
let b=document.createElement('button'),thumb=document.createElement('i')
if(video){let cv=document.createElement('canvas');cv.width=240;cv.height=135;cv.getContext('2d').drawImage(m,0,0,240,135);thumb.style.backgroundImage='url('+cv.toDataURL()+')';m.onseeked=()=>{if(!playing&&theme===id)draw()}}
else thumb.style.backgroundImage='url('+url+')'
b.append(thumb,document.createTextNode(file.name));b.title=file.name;b.onclick=()=>setTheme(id);$('themes').append(b)
if(file===files[0]&&!recording){all('#filters button')[4].click();picks[which]=id;syncPanel();draw()}
}}
$('song').onchange=()=>{custom=$('song').files[0];if(!custom)return;pause();delete buffers[2];if(localSongURL)URL.revokeObjectURL(localSongURL);localSongURL=URL.createObjectURL(custom);$('music').options[2]=new Option(custom.name,'file');$('music').selectedIndex=2;setupMusic();icons()}
$('clear').onclick=()=>{$('names').value='';$('names').focus();refresh()}
$('names').oninput=()=>{$('clear').textContent='지우기';refresh();refresh(intro+(idx("effect")&&pages.length?roll/pages.length/2:Math.min(roll/2,4*tempo)))}
$('msg').oninput=$('jump').onclick=()=>{refresh();refresh(endAt+Math.max(0,messages.length-.5)*val('hold'))}
for(let k of ['ratio','school','sub','effect','columns'])$(k).oninput=()=>refresh()
for(let k of ['dim','ink','fx','font','scale'])$(k).oninput=draw
$('reset').onclick=()=>{if(confirm('입력한 내용을 지우고 처음으로 돌아갈까요?')){try{sessionStorage.removeItem(draftKey)}catch{}resetting=true;location.reload()}}
$('still').onclick=async()=>{await fontReady;c.toBlob(b=>download(b,'졸업_장면.png'))}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('screen').requestFullscreen?.()
function icons(){$('play').ariaLabel=playing?'일시정지':'재생';$('play').innerHTML=icon(playing?'pause':'play');$('mute').innerHTML=icon(idx('music')===1||!+val('vol')?'mute':'sound')}
function pause(){lastVideo?.pause();generation++;cancelAnimationFrame(raf);playing=false;if(source){source.stop();source.disconnect();source=null}icons()}
async function start(exporting=false){
pause();$('audition').pause();let gen=generation,track=idx('music');await fontReady;if(gen!==generation)return
if(track!==1){try{
if(!ac){ac=new AudioContext();gain=ac.createGain();gain.connect(ac.destination);streamOut=ac.createMediaStreamDestination();gain.connect(streamOut)}
await ac.resume()
if(gen!==generation)return;if(!buffers[track]){let data=await(track===2?custom.arrayBuffer():fetch(trackURL(track)).then(r=>r.arrayBuffer()));let buf=await ac.decodeAudioData(data);if(gen!==generation)return;buffers={};buffers[track]=buf}
if(gen!==generation)return;source=ac.createBufferSource();source.buffer=buffers[track];source.loop=true;source.connect(gain);gain.gain.value=+val('vol')/100
}catch{throw Error('음악을 읽을 수 없습니다. 다른 파일이나 무음을 선택해 주세요.')}}
if(exporting){
let stream=c.captureStream(30);if(source)stream.addTrack(streamOut.stream.getAudioTracks()[0])
let mime=['video/mp4;codecs=avc1.42E028'+(source?',mp4a.40.2':''),'video/mp4','video/webm;codecs=vp9'+(source?',opus':''),'video/webm'].find(m=>MediaRecorder.isTypeSupported(m))
if(!mime)throw Error('PC 크롬에서 다시 시도해 주세요.')
let chunks=[];rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:8500000})
const current=rec;rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
rec.onerror=()=>fail(Error('녹화에 실패했습니다. PC 크롬에서 다시 시도해 주세요.'))
rec.onstop=()=>{stream.getVideoTracks().forEach(a=>a.stop());if(!recording||rec!==current)return;recording=false;pause();if(!chunks.length)return fail(Error('저장된 영상이 없습니다.'));download(new Blob(chunks,{type:mime.split(';')[0]}),'졸업_엔딩.'+(mime.includes('mp4')?'mp4':'webm'),true);$('heading').textContent='영상 완성';$('detail').textContent='다운로드 폴더를 확인하세요. 파일이 없으면 아래 버튼을 눌러 주세요.';$('close').textContent='닫기';$('bar').value=1;refresh()}
rec.start(1000)}
if(source)source.start(0,(offset+t)%source.buffer.duration)
origin=performance.now()-1000*t;playing=true;icons();tick()}
function tick(){t=Math.min(duration,(performance.now()-origin)/1000);draw()
if(source)gain.gain.setTargetAtTime(val('vol')/100*clamp((duration-t)/1.7),ac.currentTime,.04)
if(recording)$('bar').value=t/duration
if(t>=duration){pause();if(recording&&rec.state==='recording')rec.stop();return}raf=requestAnimationFrame(tick)}
function fail(e){recording=false;pause();if(rec?.state==='recording')rec.stop();$('dlg').close();alert(e.message)}
$('play').onclick=()=>{if(playing)return pause();if(t>=duration||!$('seek').dataset.moved)t=0;$('seek').dataset.moved='1';start().catch(fail)}
$('seek').oninput=()=>{pause();t=+val('seek');$('seek').dataset.moved='1';draw()}
$('music').onchange=()=>{let go=playing;pause();setupMusic();if(go)start().catch(fail)}
let previous=0
$('mute').onclick=()=>{if(idx('music')===1){$('music').selectedIndex=previous;if(!+val('vol'))$('vol').value=65}else{previous=idx('music');$('music').selectedIndex=1}$('music').onchange()}
$('vol').oninput=()=>{icons();$('audition').volume=val('vol')/100}
function download(blob,name,show=false){let a=show?$('link'):document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.hidden=false;if(show)a.textContent=name.split('.').pop().toUpperCase()+' 다운로드 · '+(blob.size/1048576).toFixed(1)+' MB';a.click();if(!show)setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
$('save').onclick=()=>{pause();t=0;draw();recording=true;$('heading').textContent='영상 만드는 중';$('detail').textContent='영상 길이만큼 걸려요. 완료될 때까지 이 탭을 열어 두세요.';$('close').textContent='취소';$('link').hidden=true;$('bar').value=0;$('dlg').showModal();start(true).catch(fail)}
$('close').onclick=()=>$('dlg').close()
$('dlg').onclose=()=>{if(recording){recording=false;pause();if(rec?.state==='recording')rec.stop();refresh()}if($('link').href)URL.revokeObjectURL($('link').href)}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&recording)fail(Error('화면이 가려져 녹화를 중단했습니다. 이 탭에서 다시 저장해 주세요.'))})
const sheet=new Image()
images.length=18
for(let i=0;i<4;i++){
let b=document.createElement('button'),thumb=document.createElement('i')
thumb.style.backgroundImage='url(extra.png)';thumb.style.backgroundSize='202% 202%';thumb.style.backgroundPosition=(i%2?'right':'left')+' '+(i<2?'top':'bottom')
b.append(thumb,['여름 운동장','오로라','졸업 칠판','노을 강변'][i]);b.onclick=()=>setTheme(i+4)
$('themes').insertBefore(b,$('themes').children[4+i])}
sheet.onload=()=>{for(let i=0;i<4;i++){let a=images[4+i]=document.createElement('canvas');a.width=830;a.height=464;a.getContext('2d').drawImage(sheet,3+i%2*836,i<2?2:474,830,464,0,0,830,464)}draw()}
sheet.src='extra.png'
const kidTitles=['우리 유치원','어린이집 놀이방','무지개 친구들','꼬마 졸업식','마지막 하원','벚꽃길 손잡고','작은 실내화','첫눈 오는 밤']
for(let n=0;n<2;n++){
let url=n?'memories.png':'kids.png',atlas=new Image()
for(let i=0;i<4;i++){
let id=10+n*4+i,b=document.createElement('button'),thumb=document.createElement('i')
thumb.style.backgroundImage='url('+url+')';thumb.style.backgroundSize='202% 202%';thumb.style.backgroundPosition=(i%2?'right':'left')+' '+(i<2?'top':'bottom')
b.append(thumb,kidTitles[id-10]);b.onclick=()=>setTheme(id);b.style.order=id-18;$('themes').append(b)}
atlas.onload=()=>{for(let i=0;i<4;i++){let a=images[10+n*4+i]=document.createElement('canvas');a.width=830;a.height=464;a.getContext('2d').drawImage(atlas,3+i%2*836,i<2?2:474,830,464,0,0,830,464)}draw()}
atlas.src=url}
all('#filters button').forEach((b,j)=>b.onclick=()=>{mark(all('#filters button'),j);all('#themes button').forEach((el,i)=>{el.hidden=![true,i>=10&&i<14,i>=14&&i<18,i<10,i>=18][j]})})

refresh()
;['spring.png','class.webp','night.png','hall.png'].forEach((url,i)=>{let im=images[i]=new Image();im.onload=draw;im.src=url})
$('rewind').onclick=()=>{pause();t=0;delete $('seek').dataset.moved;draw()}
$('sort').onclick=()=>{
let out=[],pool=[]
function flush(){if(pool.length)out.push(pool.sort((a,b)=>a.localeCompare(b,'ko')).join(' '));pool=[]}
for(let line of val('names').split('\n')){
let match=line.trim().match(/^(\[[^\]]+\])(.*)$/)
if(match){flush();out.push(match[1]);line=match[2]}
pool.push(...line.trim().split(/[\s,，、;]+/).filter(Boolean))}
flush();$('names').value=out.join('\n');$('names').oninput()}
$('project').onclick=()=>$('projectBox').showModal()
const fields=['introSec','rollSec','letter','seconds','school','sub','names','msg','effect','font','columns','ink','fx','scale','dim','speed','hold','ratio','vol']
function snapshot(){return {version:'ending-6',faces,includeLetter:$('includeLetter').checked,offset,solo,picks,music:idx('music'),fields:Object.fromEntries(fields.map(k=>[k,val(k)]))}
}
$('saveWork').onclick=()=>{let data=snapshot()
download(new Blob([JSON.stringify(data)],{type:'application/json'}),'우리들의_엔딩_작업.json')
$('projectBox').close()}
$('loadWork').onchange=async e=>{
let f=e.target.files[0];if(!f)return;e.target.value=''
try{
let data=JSON.parse(await f.text())
restore(data,false);remember()
}catch{alert('우리들의 엔딩에서 저장한 작업 파일을 선택해 주세요.')}}
function trackURL(n){return n===0?'piano.mp3':n===2?localSongURL:'audio/'+[5,6,7,0,1,2,8,9,10,11,12,13][n-3]+'.mp3'}
const preview=$('audition')
function showStart(){$('offsetLabel').textContent='영상에서 음악이 시작될 위치  '+clock(offset)}
function setupMusic(from=0){
let n=idx('music')
preview.pause();preview.removeAttribute('src');preview.load()

preview.hidden=$('startBox').hidden=n===1
$('songInfo').textContent=n===1?'음악 없이 저장합니다.':n===2?'미리 듣기':(n===0?1:n>8?n-4:n-1)+' / 10'
offset=from;showStart()
if(n===1)return
preview.volume=val('vol')/100
preview.onloadedmetadata=()=>{if(offset>=preview.duration)offset=0;preview.currentTime=offset;showStart()}
preview.preload='metadata';preview.src=trackURL(n)}
preview.onplay=()=>{if(recording)preview.pause();else pause()}
$('capture').onclick=()=>{offset=preview.ended?0:preview.currentTime;showStart();preview.pause()}
$('zero').onclick=()=>{offset=0;preview.currentTime=0;showStart()}
setupMusic()
const letters=[$('letter').defaultValue,
`일곱 살의 너희가 내 손을 잡고
“선생님, 이것 좀 보세요!” 하던 날들.

너희 덕분에 선생님도
작은 꽃 한 송이 앞에 오래 머물렀어.

언젠가 일곱 살을 떠올릴 때
참 많이 웃고 사랑받았던 기억이 남기를.`,
`처음 내 손가락을 꼭 잡았던 작은 손이
이제는 친구의 손을 잡아 주네.

그렇게 다정하게 자라 줘서 고마워.
선생님은 우리 반 친구들이 참 자랑스러워.`,
`처음엔 고개를 숙이던 네가
어느 날 조용히 손을 들었지.

그날 네가 낸 용기를 선생님은 기억해.
앞으로도 네 속도로 한 걸음씩 가면 돼.`]
function previewLetter(first=false){
pause();prepare()
if(!noteTime){refresh();return}
let editor=$('letter'),before=editor.value.slice(0,editor.selectionStart).replace(/\s/g,'').length
let page=0,n=0
if(!first)for(let i=0;i<notes.length;i++){n+=notes[i].join('').replace(/\s/g,'').length;page=i;if(n>=before)break}
t=intro+roll+(page+.5)*val('seconds');draw()}
$('letter').oninput=()=>previewLetter()
function adjustTime(k){
let el=$(k)
if(k!=='rollSec'||el.value!=='')el.value=Math.min(+el.max,Math.max(1,Math.round(+el.value||+el.defaultValue||1)))
if(k==='seconds')return previewLetter(true)
refresh()
if(k==='rollSec'&&roll)t=intro+(idx('effect')?roll/pages.length/2:roll/2)
if(k==='hold'&&messages.length)t=endAt+val('hold')/2
draw()
}
for(let k of ['introSec','rollSec','seconds','hold']){
 $(k).oninput=()=>{if($(k).value&&$(k).validity.valid)adjustTime(k)}
 $(k).onchange=()=>adjustTime(k)
 $(k).onblur=()=>adjustTime(k)
}
$('autoRoll').onclick=()=>{$('rollSec').value='';$('speed').value='1';adjustTime('rollSec')}
$('includeLetter').onchange=()=>previewLetter(true)
$('showLetter').onclick=()=>{pause();t=intro+roll;$('seek').dataset.moved='1';$('screen').scrollIntoView({block:'center'});start().catch(fail)}
$('examples').onchange=()=>{
let i=idx('examples')-1;$('examples').selectedIndex=0
if(i<0||(!letters.includes(val('letter'))&&val('letter').trim()&&!confirm('작성한 편지를 선택한 예시로 바꿀까요?')))return
$('letter').value=letters[i];previewLetter(true)}

function browseMusic(delta){
const order=[0,3,4,5,9,10,11,12,13,14]
let current=order.indexOf(idx('music'))
let next=current<0?(delta===1?0:9):(current+delta+10)%10
pause();$('music').selectedIndex=order[next];setupMusic();icons()
preview.play().catch(err=>{if(err.name!=='AbortError')$('songInfo').textContent='재생을 눌러 주세요'})}
$('prevTrack').onclick=()=>browseMusic(-1)
$('nextTrack').onclick=()=>browseMusic(1)

function restore(data,auto){
if(data.version==='ending-2')data.picks=Array(3).fill(data.theme===4?10:data.theme)
if(['ending-2','ending-3','ending-4'].includes(data.version)){data.picks.splice(2,0,0);data.includeLetter=false;data.fields.letter=$('letter').defaultValue;data.fields.seconds='7'}
if(data.fields.introSec===undefined){data.fields.introSec=String(Math.round(4*data.fields.speed));data.fields.rollSec=''}
if(!['1','1.35','.75'].includes(data.fields.speed)||['introSec','rollSec','seconds','hold'].some(k=>!(k==='rollSec'&&data.fields[k]==='')&&(!Number.isInteger(+data.fields[k])||+data.fields[k]<1||+data.fields[k]>+$(k).max)))throw Error()
if(!['ending-2','ending-3','ending-4','ending-5','ending-6'].includes(data.version)||!Array.isArray(data.picks)||data.picks.length!==4||!data.picks.every(i=>Number.isInteger(i)&&i>=0)||!fields.every(k=>typeof data.fields[k]==='string'&&($(k).tagName!=='SELECT'||[...$(k).options].some(o=>o.value===data.fields[k]))))throw Error()
if(!auto&&!confirm('현재 편집 내용을 작업 파일로 교체할까요?'))return
pause();for(let k of fields)$(k).value=data.fields[k];faces=Array.isArray(data.faces)&&data.faces.length===4&&data.faces.every(i=>Number.isInteger(i)&&i>=0&&i<typeNames.length)?data.faces:Array(4).fill(idx('font'))
$('music').selectedIndex=Number.isInteger(data.music)&&data.music>=0&&data.music<=(data.version==='ending-6'?14:8)&&![2,6,7,8].includes(data.music)?data.music:1;previous=0;setupMusic(idx('music')!==1&&Number.isFinite(data.offset)&&data.offset>=0?data.offset:0)
$('includeLetter').checked=!!data.includeLetter;let limit=['ending-4','ending-5','ending-6'].includes(data.version)?18:10;all('#filters button')[0].click()
picks=data.picks.map(i=>i>=limit?2:i);all('#mode button')[data.solo?1:0].click()
if(!auto)$('projectBox').close();$('status').textContent='작업을 불러왔습니다.'+(data.picks.some(i=>i>=limit)?' 배경 사진이나 영상을 다시 선택해 주세요.':'')+([2,6,7,8].includes(data.music)?' 음악을 다시 선택해 주세요.':data.version!=='ending-6'&&data.music>=9?' 이전 곡이 목록에서 빠져 무음으로 열었습니다.':'')

}
const draftKey='ending:9:'+location.pathname
let resetting=false,prior=JSON.stringify(snapshot())
function remember(){
 if(resetting)return
 let packed=JSON.stringify(snapshot())
 if(packed===prior)return
 try{sessionStorage.setItem(draftKey,packed);prior=packed;$('draftHint').textContent='이 탭에 임시 저장됨'}
 catch{$('draftHint').textContent='작업 파일로 저장해 주세요'}
}
try{
 let raw=sessionStorage.getItem(draftKey)
 if(raw){restore(JSON.parse(raw),true);prior=JSON.stringify(snapshot());$('draftHint').textContent='이전 작업 복구됨'}
}catch{}
for(let event of ['input','change','click'])document.addEventListener(event,()=>queueMicrotask(remember))
window.addEventListener('pagehide',remember)

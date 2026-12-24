'use strict';
const voices = [
  ['Sean','原声'], ['Heart','美式女声'], ['George','英式男声'], ['Emma','英式女声']
];
const courses = [
  {id:'Airplanes', title:'飞机', time:'00:59', count:15, voices},
  {id:'Coffee', title:'咖啡', time:'00:58', count:15, voices},
  {id:'Pensions', title:'养老金', time:'00:59', count:16, voices},
  {id:'Dreams', title:'梦境', time:'00:57', count:16, voices},
  {id:'Calories', title:'卡路里', time:'00:58', count:13, voices},
  {id:'Advice', title:'建议', time:'00:59', count:17, voices},
  {id:'Accidents', title:'意外事故', time:'01:02', count:14,
    voices:[['ChatGPT','英式女声'],['Sean','原声']],
    credits:'英式女声由 ChatGPT 生成<br>原文与原声 · <a href="https://listenaminute.com/a/accidents.html">Sean Banville · Listen A Minute</a>'}
];
const page = document.documentElement.dataset.page;
const $ = selector => document.querySelector(selector);
const pad = n => String(n).padStart(2,'0');
const clock = t => pad(Math.floor(t/60)) + ':' + pad(Math.floor(t%60));
const stamp = t => clock(t) + '.' + String(Math.round(t*1000)%1000).padStart(3,'0');
const paths = {
  sun:'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4L19 5',
  moon:'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z',
  auto:'M4 4h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V6q0-2 2-2Zm8 14v3m-4 0h8',
  back:'M20 12H4m7-7-7 7 7 7',
  arrow:'M4 12h16m-7-7 7 7-7 7',
  search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5',
  clear:'M6 6l12 12M18 6 6 18',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
  text:'M4 5h16M4 12h16M4 19h10',
  repeat:'M3 11V9a4 4 0 0 1 4-4h13l-3-3m3 3-3 3M21 13v2a4 4 0 0 1-4 4H4l3 3m-3-3 3-3',
  list:'M3 5h18M3 12h10M3 19h10M17 10l5 5-5 5Z',
  play:'M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z',
  pause:'M6 4h4v16H6zM14 4h4v16h-4z',
  prev:'M4 4h3v16H4zM20 4L8 12l12 8z',
  next:'M17 4h3v16h-3zM4 4l12 8-12 8z',
  headphones:'M3 16v-4a9 9 0 0 1 18 0v4M3 14q0-2 2-2h2v9H5q-2 0-2-2zM21 14q0-2-2-2h-2v9h2q2 0 2-2z',
  keyboard:'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM6 9h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M6 12h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M9 15h6',
  wave:'M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4'
};
function icon(name) {
  const solid = ['play','pause','prev','next'].includes(name);
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="${solid?'currentColor':'none'}"
    stroke="${solid?'none':'currentColor'}" stroke-width="1.9" stroke-linecap="round"
    stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
}
const main = $('main');
$('header').innerHTML = `<div class="wrap top">
  ${page==='index'
    ? '<a class="brand" href="index.html"><img src="assets/tingke.svg?v=black1" alt="" width="36" height="36">听刻<span>Listen A Minute</span></a>'
    : `<a class="back" href="index.html">${icon('back')}全部课程</a>`}
  <div class="themes" role="group" aria-label="外观"></div>
</div>`;
for(const [value,label,symbol] of [['light','浅色','sun'],['auto','跟随系统','auto'],['dark','深色','moon']]){
  const b = document.createElement('button');
  b.title = label;
  b.setAttribute('aria-label',label);
  b.setAttribute('aria-pressed',document.documentElement.dataset.theme===value);
  b.innerHTML = icon(symbol);
  b.onclick = () => {
    setTheme(value);
    storage.write('theme',value);
    for(const el of $('.themes').children) el.setAttribute('aria-pressed',el===b);
  };
  $('.themes').append(b);
}
function cover(c,i){
  return `<div class="cover"><img alt="" src="assets/${c.id}.svg"><span>LESSON ${pad(i+1)}</span></div>`;
}
function library(){
  main.className='wrap library';
  main.innerHTML = `
    <form class="courseSearch" role="search">
      <label for="query">${icon('search')}</label>
      <input id="query" type="search" aria-label="搜索课程" placeholder="搜索中文或英文课名" aria-controls="courses"
        autocapitalize="none" autocorrect="off" spellcheck="false">
      <button type="button" aria-label="清空搜索" hidden>${icon('clear')}</button>
    </form>
    <div class="sectionTitle">
      <h1>全部课程</h1>
      <button id="alphabetical" aria-controls="courses" aria-label="A-Z 按首字母分组" title="按首字母分组">A-Z</button>
      <span role="status"></span>
    </div>
    <div id="courses"></div>
    <p class="empty" hidden>没有找到相关课程，试试其他关键词。</p>
    <footer>原声与原文来自 Sean Banville · Listen A Minute</footer>`;

  const input = $('#query');
  const clear = $('.courseSearch button');
  const toggle = $('#alphabetical');
  const list = $('#courses');
  let alphabetical = storage.read('courseView','cards') === 'az';

  function renderAlphabetical(matches){
    const groups = new Map();
    for(const {id} of matches.sort((a,b)=>a.id.localeCompare(b.id,'en'))){
      const letter = id[0].toUpperCase();
      if(!groups.has(letter)) groups.set(letter,[]);
      groups.get(letter).push(id);
    }
    list.innerHTML = Array.from(groups,([letter,ids])=>`
      <section class="letterGroup" lang="en">
        <h2>${letter}</h2>
        <div>${ids.map(id=>`<a href="${id}.html">${id}</a>`).join('')}</div>
      </section>`).join('');
  }
  function renderCards(){
    list.innerHTML = courses.map((c,i)=>`
      <a class="card" href="${c.id}.html">
        ${cover(c,i)}
        <div class="summary"><div><h2 lang="en">${c.id} <small lang="zh-CN">${c.title}</small></h2>
        <div class="meta">${icon('clock')}${c.time}<span></span>${icon('text')}${c.count} 句${c.voices ? `<span></span>${c.voices.length} 种音色` : ''}</div></div>
        <i>${icon('arrow')}</i></div>
      </a>`).join('');
  }
  function filterCourses(){
    const query = input.value.trim().toLowerCase();
    const matches = courses.filter(({id,title})=>id.toLowerCase().includes(query) || title.includes(query));
    if(alphabetical){
      renderAlphabetical(matches);
    } else {
      const visible = new Set(matches);
      courses.forEach((course,i)=>list.children[i].hidden = !visible.has(course));
    }
    clear.hidden = !input.value;
    $('.sectionTitle h1').textContent = query ? '搜索结果' : '全部课程';
    $('.sectionTitle span').textContent = `共 ${matches.length} 课`;
    $('.empty').hidden = matches.length > 0;
  }
  function renderView(){
    toggle.setAttribute('aria-pressed',alphabetical);
    list.className = alphabetical ? 'alphabet' : 'grid';
    if(!alphabetical) renderCards();
    filterCourses();
  }
  toggle.onclick = ()=>{
    alphabetical = !alphabetical;
    storage.write('courseView',alphabetical ? 'az' : 'cards');
    renderView();
  };
  renderView();
  input.oninput = filterCourses;
  clear.onclick = ()=>{
    input.value = '';
    filterCourses();
    input.focus();
  };
  input.form.onsubmit = event=>{
    event.preventDefault();
    input.blur();
  };
  window.addEventListener('pageshow',filterCourses);
}
function practice(course, original){
  let {cues,full,clips}=original;
  main.className='wrap lesson'+(course.voices?' multi':'');
  main.innerHTML=`
   <div class="columns">
    <div class="panel">
      <section class="controls" aria-label="播放器">
       ${course.voices ? `<div class="voices" role="group" aria-label="朗读音色">
         ${course.voices.map(([name,label],i)=>`<button aria-pressed="${i===0}" title="${name} · ${name==='Sean'?'原声':'AI 合成'}">${name}<small>${label}</small></button>`).join('')}
       </div>` : ''}
       <div class="status">
         <button id="locate" title="定位当前句"></button>
         <div class="languages" role="group" aria-label="字幕语言">
           <button id="english" aria-label="英文原文" aria-controls="transcript" title="英文原文">英</button>
           <button id="chinese" aria-label="中文翻译" aria-controls="transcript" title="中文翻译">中</button>
         </div>
         <span id="position"></span>
       </div>
       <input id="seek" type="range" aria-label="播放进度" value="0" min="0" step=".001">
       <div class="buttons">
        <button id="mode"></button>
        <button id="prev" aria-label="上一句">${icon('prev')}</button>
        <button id="play"></button>
        <button id="next" aria-label="下一句">${icon('next')}</button>
        <label class="rate"><span></span><select id="speed" aria-label="播放速度">
        ${[0.5,0.75,1,1.25,1.5,2].map(v=>`<option value="${v}">${v}×</option>`).join('')}
        </select></label>
       </div>
       <div role="alert"></div>
      </section>
    </div>
    <section class="script">
      <div class="sectionTitle">
        <h1>逐句精听</h1>
        <button id="singleLoop" role="switch" aria-checked="false" aria-controls="transcript">单句循环<span aria-hidden="true"></span></button>
      </div>
      <article id="transcript"></article>
      ${course.voices ? `<footer>${course.credits || '原声 · Sean Banville<br>Heart、George 和 Emma 由 Kokoro AI 合成'}</footer>` : ''}
    </section>
   </div>`;
  const audio=new Audio(), bar=$('#seek'), play=$('#play'), mode=$('#mode'), speed=$('#speed');
  const singleLoop=$('#singleLoop');
  audio.loop=true;
  const rows=cues.map(([a,b,text],i)=>{
    const row=document.createElement('div');
    row.className='line';
    row.innerHTML=`<button class="play-from" title="播放第 ${i+1} 句"><span class="number">${pad(i+1)}</span>
       <span class="words"><time>${stamp(a)} – ${stamp(b)}</time><span lang="en"></span><span lang="zh-CN"></span></span></button>`;
    row.querySelector('[lang=en]').textContent=text;
    row.querySelector('[lang=zh-CN]').textContent=original.chinese?.[i] || '';
    row.querySelector('.play-from').onclick=()=>playFrom(i);
    $('article').append(row);
    return row;
  });
  let index=-1, single=false, version=0;
  speed.value=storage.read('rate','1');
  if(!speed.value) speed.value='1';
  function applyRate(){
    audio.defaultPlaybackRate=audio.playbackRate=Number(speed.value);
    $('.rate span').textContent=speed.value+'×';
  }
  speed.onchange=()=>{applyRate(); storage.write('rate',speed.value)};
  const mobile=matchMedia('(max-width: 760px)');
  function follow(force=false){
    const r=rows[index].getBoundingClientRect();
    const bottom=mobile.matches ? $('.controls').getBoundingClientRect().top : innerHeight;
    if(force || r.top<8 || r.bottom>bottom-8){
      const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollBy({top:r.top-Math.max(8,(bottom-r.height)*.4),behavior:reduced?'instant':'smooth'});
    }
  }
  const transcript=$('#transcript');
  function setupLanguage(key,defaultState){
    const button=$('#'+key);
    function setVisible(show){
      button.setAttribute('aria-pressed',show);
      transcript.classList.toggle('show-'+key,show);
    }
    setVisible(!button.disabled && storage.read(key,defaultState)==='show');
    button.onclick=()=>{
      const before=rows[index].getBoundingClientRect();
      const bottom=mobile.matches ? $('.controls').getBoundingClientRect().top : innerHeight;
      const show=button.getAttribute('aria-pressed')!=='true';
      setVisible(show);
      storage.write(key,show?'show':'hide');
      if(before.bottom>0 && before.top<bottom) follow();
    };
  }
  const translated=original.chinese?.length===rows.length;
  $('#chinese').disabled=!translated;
  if(!translated) $('#chinese').title='中文翻译未加载，请刷新重试';
  setupLanguage('english','show');
  setupLanguage('chinese','hide');
  $('#locate').onclick=()=>follow(true);
  function highlight(i,scroll){
    if(i===index) return;
    if(index>=0) rows[index].removeAttribute('aria-current');
    index=i;
    rows[i].setAttribute('aria-current','true');
    $('#locate').innerHTML=icon('wave')+pad(i+1)+' / '+rows.length;
    if(scroll) follow();
  }
  const display = seconds => single ? seconds.toFixed(1)+'s' : clock(seconds);
  function sync(){
    const t=audio.currentTime;
    const duration=Number(bar.max);
    bar.value=t;
    bar.style.setProperty('--fill',Math.min(100,100*t/duration)+'%');
    $('#position').textContent=display(t)+' / '+display(duration);
    if(!single){
      let i=0;
      while(i+1<rows.length && cues[i+1][0]<=t) i++;
      highlight(i,!audio.paused);
    }
  }
  function updatePlay(){
    const stopped=audio.paused;
    play.innerHTML=icon(stopped?'play':'pause');
    play.setAttribute('aria-label',stopped?'播放':'暂停');

  }
  function run(){
    const id=version;
    $('[role=alert]').textContent='';
    audio.play().catch(e=>{
      if(version===id && e.name!=='AbortError'){
        $('[role=alert]').textContent=e.name==='NotAllowedError'?'请点播放键开始试听。':'无法播放，请刷新页面重试。';
      }
    });
  }
  function start(i,go=true,position=0){
    version++;
    audio.pause();
    audio.src='data:audio/mpeg;base64,'+(single?clips[i]:full);
    applyRate();
    audio.currentTime=position;
    singleLoop.setAttribute('aria-checked',single);
    mode.innerHTML=icon('repeat')+(single?'单句循环':'全文循环');
    mode.title=single?'切换到全文循环':'切换到单句循环';
    mode.setAttribute('aria-label',mode.title);
    mode.setAttribute('aria-pressed',single);
    bar.max=single?cues[i][1]-cues[i][0]+.45:cues.at(-1)[1];
    highlight(i,go);
    sync();
    updatePlay();
    if(go) run();
  }
  function toggleRepeat(){
    // The full track uses absolute time, while each clip starts at zero.
    const [begin,end]=cues[index];
    const t=audio.currentTime;
    const position=single ? Math.min(begin+t,end) : (t>=end ? 0 : Math.max(0,t-begin));
    single=!single;
    start(index,!audio.paused,position);
  }
  singleLoop.onclick=mode.onclick=toggleRepeat;
  play.onclick=()=>{
    version++;
    if(audio.paused) run();
    else audio.pause();
    updatePlay();
  };
  function playFrom(i){
    if(single) return start(i);
    version++;
    audio.currentTime=cues[i][0];
    highlight(i,true);
    run();
  }
  function step(d){
    playFrom((index+d+rows.length)%rows.length);
  }
  $('#prev').onclick=()=>step(-1);
  $('#next').onclick=()=>step(1);
  bar.oninput=()=>{version++;audio.currentTime=Number(bar.value);sync()};
  audio.onplay=audio.onpause=audio.onended=updatePlay;
  audio.ontimeupdate=sync;
  audio.onloadedmetadata=()=>{bar.max=audio.duration;applyRate();sync()};
  document.addEventListener('keydown',e=>{
    if(!main.hidden && e.code==='Space' && !e.target.closest('button,input,select,a')){
      e.preventDefault();
      if(!e.repeat) play.click();
    }
  });
  // Load alternate recordings on demand. Reuse the transcript but update
  // every timestamp because each voice reads at a different pace.
  const buttons = [...document.querySelectorAll('.voices button')];
  const loads = new Map();
  function loadTrack(name){
    if(!loads.has(name)){
      const script = document.createElement('script');
      script.src = `lessons/${course.id}/${name}.js`;
      loads.set(name,new Promise((resolve,reject)=>{
        script.onload=()=>original[name] ? resolve(original[name]) : reject();
        script.onerror=reject;
        document.head.append(script);
      }));
    }
    return loads.get(name);
  }
  buttons.forEach((button,i)=>{
    const [name,label]=course.voices[i];
    button.onclick=async()=>{
      const request=++version;
      audio.pause();
      let track=original;
      if(i){
        button.querySelector('small').textContent='加载中…';
        try {
          track=await loadTrack(name);
        } catch {
          loads.delete(name);
          if(request===version) $('[role=alert]').textContent='音色加载失败，请重新点选。';
          return;
        } finally {
          button.querySelector('small').textContent=label;
        }
      }
      if(request!==version) return;
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
      cues=i ? track.timing : original.cues;
      full=track.full;
      clips=track.clips;
      rows.forEach((row,k)=>{
        const [a,b]=cues[k];
        row.querySelector('time').textContent=stamp(a)+' – '+stamp(b);
      });
      start(index,true,single?0:cues[index][0]);
    };
  });
  start(0,false);
  setupDictation(original, ()=>{
    // Cancel any pending voice change before starting a separate clip.
    version++;
    audio.pause();
    return {index, clips, rate:Number(speed.value)};
  });
}
if(page==='index') library();
else if(window.lesson) practice(courses.find(c=>c.id===page),window.lesson);
else main.textContent='课程未加载，请刷新重试。';

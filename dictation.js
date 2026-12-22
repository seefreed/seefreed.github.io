'use strict';

function setupDictation(lesson, pauseListening) {
  const desktop = matchMedia('(min-width: 761px) and (any-pointer: fine)');
  const modes = document.createElement('div');
  modes.className = 'practiceModes';
  modes.setAttribute('role','group');
  modes.setAttribute('aria-label','练习模式');
  modes.innerHTML = `
    <button aria-pressed="true">${icon('headphones')}精听</button>
    <button aria-pressed="false">${icon('keyboard')}听写</button>`;
  const [listen, dictate] = modes.children;
  $('.themes').before(modes);

  const view = document.createElement('main');
  view.className = 'wrap dictation';
  view.hidden = true;
  view.innerHTML = `
    <div class="dictNav">
      <button aria-label="上一句">${icon('back')}</button>
      <span aria-live="polite"></span>
      <button aria-label="下一句">${icon('arrow')}</button>
    </div>
    <section class="exercise">
      <h1></h1>
      <div class="blanks" role="group" aria-label="英文听写，按空格切换到下一个词" lang="en"></div>
      <p class="result" role="status"></p>
      <p class="solution" lang="en" hidden></p>
      <p role="alert"></p>
    </section>
    <div class="shortcuts">
      <button aria-keyshortcuts="Control+'"><kbd>Ctrl</kbd><kbd>'</kbd>播放发音</button>
      <button aria-keyshortcuts="Enter"><kbd>Enter</kbd><span>提交</span></button>
      <button aria-keyshortcuts="Control+;" aria-expanded="false"><kbd>Ctrl</kbd><kbd>;</kbd><span>显示答案</span></button>
    </div>`;
  main.after(view);
  const [prev, count, next] = view.querySelector('.dictNav').children;
  const [replay, submit, answer] = view.querySelector('.shortcuts').children;
  const blanks = view.querySelector('.blanks');
  const inputs = blanks.children;
  const result = view.querySelector('.result');
  const solution = view.querySelector('.solution');
  const alert = view.querySelector('[role=alert]');
  const drafts = lesson.cues.map(()=>[]);
  const last = drafts.length - 1;
  let clip, track, index, words, scrollTop, passed;
  const normalize = word => word.toLowerCase().replace(/[.,?!’'，。？！-]/g,'');

  function playClip() {
    alert.textContent = '';
    clip.currentTime = 0;
    clip.play().catch(error=>{
      if(error.name !== 'AbortError') alert.textContent = '未能播放，请点击播放发音重试。';
    });
  }
  function reveal(show) {
    solution.hidden = !show;
    answer.setAttribute('aria-expanded',show);
    answer.querySelector('span').textContent = show ? '隐藏答案' : '显示答案';
  }
  function resetCheck() {
    passed = false;
    result.textContent = '';
    submit.querySelector('span').textContent = '提交';
  }
  function showSentence(i) {
    index = i;
    const sentence = lesson.cues[i][2];
    words = sentence.split(/\s+/);
    count.textContent = pad(i+1)+' / '+drafts.length;
    prev.disabled = i === 0;
    next.disabled = i === last;
    view.querySelector('h1').textContent = lesson.chinese?.[i] || '请听写这句话';
    solution.textContent = sentence;
    reveal(false);
    resetCheck();
    blanks.replaceChildren(...words.map((word,k)=>{
      const input = document.createElement('input');
      input.setAttribute('aria-label',`第 ${k+1} 个词`);
      input.autocomplete = 'off';
      input.spellcheck = false;
      input.style.width = Math.max(3,word.replace(/[,.?!]/g,'').length+1)+'ch';
      input.value = drafts[i][k] || '';
      return input;
    }));
    (Array.from(inputs).find(input=>!input.value) || inputs[0]).focus();
    clip.src = 'data:audio/mpeg;base64,'+track.clips[i];
    clip.defaultPlaybackRate = clip.playbackRate = track.rate;
    playClip();
  }
  function check() {
    if(passed) {
      if(index === last) listen.click();
      else showSentence(index+1);
      return;
    }
    let firstError;
    words.forEach((word,k)=>{
      const input = inputs[k];
      const wrong = normalize(input.value) !== normalize(word);
      input.setAttribute('aria-invalid',wrong);
      if(wrong && !firstError) firstError = input;
    });
    if(firstError) {
      result.textContent = '请检查标红的单词';
      firstError.focus();
      firstError.select();
      return;
    }
    passed = true;
    result.textContent = index === last ? '回答正确，已到最后一句' : '回答正确';
    submit.querySelector('span').textContent = index === last ? '返回精听' : '下一句';
    inputs[words.length-1].focus();
  }
  blanks.oninput = e=>{
    if(e.isComposing) return;
    resetCheck();
    const start = Array.from(inputs).indexOf(e.target);
    // Distribute pasted phrases and keep the normal Space-to-advance flow.
    const parts = e.target.value.trim().split(/\s+/);
    const end = Math.min(words.length-1,start+parts.length-1);
    for(let k=start;k<=end;k++){
      const input = inputs[k];
      input.removeAttribute('aria-invalid');
      const value = parts[k-start];
      if(input.value !== value) input.value = value;
      drafts[index][k] = value;
    }
    if(end !== start) inputs[end].focus();
  };
  blanks.onkeydown = e=>{
    if(e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    const field = e.target;
    const left = field.selectionEnd === 0;
    const right = field.selectionStart === field.value.length;
    if(e.key === 'Enter') {
      e.preventDefault();
      if(!e.repeat) check();
    } else if(e.key === ' ' || (e.key === 'ArrowRight' && right)) {
      e.preventDefault();
      const nextField = field.nextElementSibling;
      if(nextField) {
        nextField.focus();
        nextField.select();
      }
    } else if((e.key === 'Backspace' && !field.value) || (e.key === 'ArrowLeft' && left)) {
      e.preventDefault();
      const previous = field.previousElementSibling;
      if(previous) {
        previous.focus();
        previous.setSelectionRange(previous.value.length,previous.value.length);
      }
    }
  };
  document.addEventListener('keydown',e=>{
    if(view.hidden || e.isComposing || !(e.ctrlKey || e.metaKey) || e.altKey) return;
    const key = e.code === 'Quote' ? replay : e.code === 'Semicolon' ? answer : null;
    if(key) {
      e.preventDefault();
      if(!e.repeat) key.click();
    }
  });
  prev.onclick = ()=>showSentence(index-1);
  next.onclick = ()=>showSentence(index+1);
  replay.onclick = playClip;
  answer.onclick = ()=>reveal(solution.hidden);
  submit.onclick = check;
  // Keep the caret in the current word when using the shortcut buttons.
  for(const button of [replay,answer]) button.onmousedown = e=>e.preventDefault();

  function switchMode(active) {
    if(active !== view.hidden) return;
    listen.setAttribute('aria-pressed',!active);
    dictate.setAttribute('aria-pressed',active);
    document.body.classList.toggle('writing',active);
    if(active) {
      scrollTop = window.scrollY;
      track = pauseListening();
      main.hidden = true;
      view.hidden = false;
      window.scrollTo(0,0);
      clip = new Audio();
      showSentence(track.index);
    } else {
      clip.pause();
      clip = null;
      view.hidden = true;
      main.hidden = false;
      window.scrollTo(0,scrollTop);
    }
  }
  listen.onclick = ()=>switchMode(false);
  dictate.onclick = ()=>switchMode(true);
  function updateAvailability() {
    modes.hidden = !desktop.matches;
    if(modes.hidden) switchMode(false);
  }
  desktop.addEventListener('change',updateAvailability);
  updateAvailability();
}

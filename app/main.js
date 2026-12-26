"use strict";

const $ = selector => document.querySelector(selector);
const range = $('#minute');
const dialog = $('dialog');
const channels = [...document.querySelectorAll('nav button')];
let channel = '全部', editionNow, previousFocus, scrollYBefore;
const fmt = n => String(n).padStart(2, '0');
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');

function storyCard(s, position) {
  const lead = position === 0;
  const photo = '<img src="inputs/' + s.art + '.svg" alt="">';
  const flags = (s.id === editionNow.pin ? '<em>置顶</em>' : '') + (s.v > 1 ? '<em>已更正</em>' : '');
  return `<button class="story" data-id="${s.id}" data-version="${s.v}">
    ${lead || position === 1 ? photo : ''}
    <span class="meta">${s.channel}<time>${s.time}</time>${flags}</span>
    <strong>${esc(s.title)}</strong>
    ${lead ? '<span class="summary">'+esc(s.summary)+'</span><span class="read">阅读全文　→</span>' : ''}
    </button>`;
}

function timeline() {
  const events = new Map([['09:00',['晨间版发布']]]);
  function add(t,label) {
    if (t < '09:00') return;
    if (!events.has(t)) events.set(t,[]);
    events.get(t).push(label);
  }
  const latestMinute = new Map(editionNow.stories.map(s => [s.time+s.id,s]));
  for (const s of latestMinute.values()) {
    if (s.withdrawn) add(s.time,'撤稿 · '+s.note);
    else if (s.v > 1) add(s.time,(editionNow.pins.some(p=>p.time===s.time && p.id===s.id) ? '更正并置顶' : '更正')+' · '+s.title);
    else add(s.time,s.title);
  }
  for (const p of editionNow.pins) {
    const story = editionNow.stories.findLast(s => s.id === p.id && s.time <= p.time);
    if (story && !story.withdrawn && !(story.time===p.time && story.v>1)) add(p.time,'置顶 · '+story.title);
  }
  const focused = document.activeElement?.dataset.stamp;
  $('#events').innerHTML = [...events].sort(([a],[b]) => b.localeCompare(a)).map(([t,labels]) =>
    `<li><button data-stamp="${t}"><time>${t}</time>${labels.map(v=>'<span>'+esc(v)+'</span>').join('')}</button></li>`).join('');
  if (focused) $('#events [data-stamp="'+focused+'"]')?.focus({preventScroll:true});
}

function render() {
  const n = Number(range.value);
  const cutoff = fmt(9+Math.floor(n/60)) + ':' + fmt(n%60);
  $('#clock').textContent = cutoff;
  range.setAttribute('aria-valuetext',cutoff);
  range.style.setProperty('--used', n/1.8+'%');
  for (const item of channels) item.setAttribute('aria-pressed',item.textContent === channel);
  editionNow = edition(window.NEWS,cutoff,channel);
  const {visible,total} = editionNow;
  $('#heading').textContent = channel === '全部' ? '今日头条' : channel+'频道';
  $('#total').textContent = channel === '全部' ? '本版 '+total+' 篇' : '本频道 '+visible.length+' 篇 · 全版 '+total+' 篇';
  $('#lead').innerHTML = visible.length ? storyCard(visible[0],0) :
    '<div class="empty"><h3>这个时刻暂无'+channel+'报道</h3><p>可查看其他频道，或把时间向后调。</p><button id="all">查看全部报道 →</button></div>';
  $('#others').innerHTML = visible.length > 1 ? visible.slice(1).map((s,i) => storyCard(s,i+1)).join('') :
    '<p class="tip">当前版面没有更多报道。</p>';
  timeline();
}

function openReader(html) {
  previousFocus = document.activeElement;
  scrollYBefore = window.scrollY;
  $('#reader').innerHTML = html;
  dialog.showModal();
  dialog.scrollTop = 0;
}
function openStory(id) {
  const versions = editionNow.stories.filter(s => s.id === id);
  const s = versions.at(-1);
  if (!s || s.withdrawn) return;
  openReader(`<p class="meta"></p>
    <h2 id="dialogTitle"></h2><p class="summary"></p>
    <section class="history"><h3>历史版本 <small>截至 ${$('#clock').textContent}</small></h3>
      <div id="versions">${versions.map(v=>`<button data-v="${v.v}">${v.time} · 第${v.v}版</button>`).join('')}</div>
      <div id="changes"></div>
    </section>
    <div id="copy" aria-live="polite"></div>`);
  function view(v) {
    const index = versions.indexOf(v);
    const before = versions[index-1];
    $('#dialogTitle').textContent = v.title;
    $('#reader .summary').textContent = v.summary;
    $('#reader .meta').textContent = v.channel+'　'+v.time+'　'+v.id+' · 第 '+v.v+' 版';
    if (v!==s || before) $('#reader .meta').insertAdjacentHTML('beforeend',v!==s ? '<em>历史稿</em>' : '<em>已更正</em>');
    for (const b of document.querySelectorAll('#versions button')) b.setAttribute('aria-pressed',Number(b.dataset.v)===v.v);
    const lines = x => [x.title,x.summary,...x.body];
    $('#changes').innerHTML = before ? `<details><summary>展开更正对照 · 第${before.v}版 → 第${v.v}版</summary>
      <p>${esc(v.note)}</p>${lines(v).map((line,i) => {
        const old = lines(before)[i];
        return old === line ? '' : '<p><del>原　'+esc(old || '')+'</del><ins>现　'+esc(line)+'</ins></p>';
      }).join('')}</details>` : '';
    $('#copy').innerHTML = `<h3>第 ${v.v} 版 · ${v.time}${v===s?'　当前版':'　历史稿'}</h3>
      <figure><img src="inputs/${v.art}.svg" alt="${esc(v.caption)}"><figcaption>${esc(v.caption)} · 模拟插画</figcaption></figure>
      ${v.body.map(p=>'<p>'+esc(p)+'</p>').join('')}`;
  }
  $('#versions').onclick = e => {
    const v = versions.find(row => row.v === Number(e.target.dataset.v));
    if (v) view(v);
  };
  view(s);
}
function setClock(t) {
  const [h,m] = t.split(':').map(Number);
  range.value = (h-9)*60 + m;
  render();
}
range.oninput = render;
for (const btn of channels) btn.onclick = () => {channel = btn.textContent;render();};
for (const tick of document.querySelectorAll('#ticks button')) tick.onclick = () => setClock(tick.textContent);
$('#reset').onclick = () => {channel='全部';setClock('12:00');};
$('#content').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.id) openStory(b.dataset.id);
  if (b.id === 'all') {channels[0].click();channels[0].focus();}
  if (b.dataset.stamp) {
    setClock(b.dataset.stamp);
    $('.clock').scrollIntoView({block:'nearest'});
  }
  if (b.id === 'openMap') {
    openReader(`<h2 id="dialogTitle">澜港港区示意图</h2><p class="tip">虚构地理 · 非导航用途</p>
      <div class="mapActions"><button id="mapToggle" aria-controls="mapView">查看全图</button>
        <span class="tip">左右滑动或用方向键</span></div>
      <div id="mapView" role="region" aria-label="港区地图" tabindex="0">
        <img src="inputs/map.svg" alt="北灯塔在海湾北侧，轮渡从西栈桥经南仓以北水域驶向东码头。">
      </div>`);
    const map = $('#mapView'), toggle = $('#mapToggle');
    function center() { map.scrollLeft = (map.scrollWidth - map.clientWidth) / 2; }
    center();
    // 仅拦截放大图到达边缘后继续向外的单指横划，避免触发浏览器后退。
    let start;
    map.ontouchstart = e => { start = e.touches[0]; };
    map.ontouchmove = e => {
      if (!e.cancelable || e.touches.length !== 1 || map.scrollWidth <= map.clientWidth) return;
      const dx = e.touches[0].clientX - start.clientX;
      if (Math.abs(dx) <= Math.abs(e.touches[0].clientY - start.clientY)) return;
      if (dx > 0 ? map.scrollLeft <= 0 : map.scrollLeft >= map.scrollWidth - map.clientWidth - 1) e.preventDefault();
    };
    toggle.onclick = () => {
      const overview = map.classList.toggle('overview');
      toggle.textContent = overview ? '放大地图' : '查看全图';
      $('.mapActions span').hidden = overview;
      center();
    };
  }
};
$('#close').onclick = () => dialog.close();
dialog.onclose = () => {
  if (dialog.open) return;
  $('#reader').replaceChildren();
  previousFocus?.focus({preventScroll:true});
  window.scrollTo(0,scrollYBefore);
};
if (window.NEWS?.stories?.length && window.NEWS?.pins) render();
else {
  $('#content').innerHTML='<p role="alert">稿库不可用，请完整解压题包，检查 inputs/newsroom.js 后重新打开。</p>';
  document.querySelectorAll('header button,header input').forEach(b=>b.disabled=true);
}

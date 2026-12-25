"use strict";

// 时间为同一天、零补齐的 HH:MM。先按事件时间，再按同分钟的序号消歧。
function edition(data, cutoff, channel) {
  const stories = data.stories.filter(s => s.time <= cutoff)
    .sort((a,b) => a.time.localeCompare(b.time) || a.v - b.v || a.id.localeCompare(b.id));
  const pins = data.pins.filter(p => p.time <= cutoff)
    .sort((a,b) => a.time.localeCompare(b.time) || a.seq - b.seq);
  const pin = pins.at(-1)?.id;
  const latest = new Map(stories.map(s => [s.id,s]));
  const active = [...latest.values()].filter(s => !s.withdrawn);
  const visible = active.filter(s => channel === '全部' || channel === s.channel)
    .sort((a,b) => Number(b.id === pin) - Number(a.id === pin)
      || b.time.localeCompare(a.time) || a.id.localeCompare(b.id));
  return {stories,pins,pin,visible,total:active.length};
}

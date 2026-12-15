/* EP.05 SPIN CYCLE — 9:16 Shorts scene (PureAnvil 2.0 CRT Lab, 1080x1920).
   Cut: 09 hook -> 10 A/B intro -> 6s split screening (3s Group A audio + 3s Group B audio) -> 11 CTA.
   Safe zone: content 170..1430, subtitles bottom 350, comms box top-right. */
(function () {
  const FPS = 30;
  const PUNCT = /[，。；：！？、『』《》「」（）()\s—…,.!?;:"'-]/;
  const strip = (s) => [...s].filter((c) => !PUNCT.test(c)).join('');

  const F = (t0, t1, sec, o = {}) => ({ t: t0, d: t1 - t0, seq: '/gp/f_%05d.jpg', seqFps: FPS * (o.speed || 1), seqStart: Math.round(sec * FPS) + 1, ...o });
  const A = (t0, t1, sec, box, o = {}) => ({ t: t0, d: t1 - t0, seq: '/gp/a_%04d.jpg', seqFps: FPS * (o.speed || 1), seqStart: Math.round(sec * FPS) + 1, box, ...o });
  const B = (t0, t1, sec, box, o = {}) => ({ t: t0, d: t1 - t0, seq: '/gp/b_%04d.jpg', seqFps: FPS * (o.speed || 1), seqStart: Math.round(sec * FPS) + 1, box, ...o });

  const TOP = { x: 0, y: 370, w: 1080, h: 520 };
  const BOT = { x: 0, y: 910, w: 1080, h: 520 };

  const BREAKS = [
    '有人串了九個付費工具|拍 AI 奇幻大片',
    '但這部凌晨三點的|洗衣店短片',
    '把炫技運鏡全關掉',
    '只用靜圖跟 FFmpeg 組裝',
    '上面硬叫 AI 讓人物|走動轉頭配抒情音樂',
    '下面改用靜態圖|百分之三緩推',
    '統一冷色濾鏡加上|純洗衣機滾筒聲',
    '完整五分鐘|減法對照拆解',
    '點下方關聯影片直接看！',
  ];

  window.buildShorts = function (tl, amp) {
    const S = {}, E = {}, byId = {};
    tl.segments.forEach((s) => { const k = s.id.slice(0, 2); S[k] = s.startSec; E[k] = s.sceneEndSec; byId[k] = s; });
    const cue = (k, phrase) => {
      const s = byId[k];
      const i = strip(window.SPOKEN[s.id] || s.text).indexOf(strip(phrase));
      if (i < 0) throw new Error(`shorts cue not found: ${k} ${phrase}`);
      return Number((s.startSec + window.CHARTIMES[s.id][i]).toFixed(3));
    };
    const span = (a, b) => ({ t: a, d: b - a });

    const ZA = tl.screenA, ZB = tl.screenB, END = tl.totalDurationSec;
    const frames = new Array(Math.ceil(END * FPS) + 2).fill(0);
    tl.segments.forEach((s) => {
      const off = Math.round(s.startSec * FPS);
      (amp.segments[s.id] || []).forEach((v, i) => { if (off + i < frames.length) frames[off + i] = v; });
    });

    const c = {
      nine: cue('09', '九個付費工具'), threeAm: cue('09', '凌晨三點'), indie: cue('09', '韓國獨立電影'),
      topA: cue('10', '上面硬叫'), botB: cue('10', '下面改用'), shut: cue('10', '閉嘴聽六秒'),
      push: cue('11', '靜態圖緩推'), link: cue('11', '關聯影片'),
    };

    return {
      fps: FPS, duration: END, tag: 'ANVIL_LAB', ep: 'EP.05 // SHORTS', amplitude: frames,
      media: [
        // 09 Hook
        F(0, c.threeAm, 3.0, { speed: 0.7, pos: '50% 50%' }),
        F(c.threeAm, c.indie, 22.0, { speed: 0.5, pos: '50% 50%' }),
        F(c.indie, S['10'], 182.0, { speed: 0.6, pos: '50% 50%' }),
        // 10 A/B Split + 6s Screening (3s A audio + 3s B audio)
        A(S['10'], ZB.endSec, 1.0, TOP, { speed: 0.45 }),
        B(S['10'], ZB.endSec, 0.2, BOT, { speed: 0.35 }),
        // 11 CTA
        F(S['11'], END, 142.0, { speed: 0.5, pos: '50% 50%' }),
      ].filter((m) => m.d > 0.01),

      glitches: [0, c.threeAm, S['10'], ZA.startSec, ZB.startSec, S['11']].map((t) => ({ t })),

      dataTags: [
        { ...span(c.threeAm, S['10']), x: 50, y: 1200, variant: 'cyan', lines: ['SPIN CYCLE // 3:26 (SEOUL)', 'STILLS + PYTHON / FFMPEG'] },
      ],

      stamps: [
        { ...span(c.indie, S['10']), text: 'SUBTRACTION ✅', variant: 'accept', x: 260, y: 880, runner: true },
        { ...span(ZA.startSec + 0.4, ZA.endSec), text: '硬塞動態 ❌', variant: 'warn', x: 640, y: 740 },
        { ...span(ZB.startSec + 0.4, ZB.endSec), text: '零生影減法 ✅', variant: 'accept', x: 600, y: 1280 },
      ],

      spells: [
        { ...span(c.push, c.link), kicker: 'FREE 3-STEP RECIPE', text: '靜態圖 3% 緩推<br>＋ 關配樂留環境音', sub: '免費工具也能拍出影展感' },
        { ...span(c.link, END), kicker: 'FULL 5-MIN REVIEW', text: '完整減法對照拆解<br>👉 點下方關聯影片', sub: 'EP.05 // SPIN CYCLE' },
      ],

      notes: [
        { ...span(0, S['10']), x: 36, y: 175, size: 20, text: '原片：SPIN CYCLE // Taehyun Yun' },
        { ...span(S['10'], ZB.endSec), x: 24, y: TOP.y + 14, size: 24, text: 'GROUP A // 硬塞動態＋抒情音樂', color: '#EF4444' },
        { ...span(S['10'], ZB.endSec), x: 24, y: BOT.y + 14, size: 24, text: 'GROUP B // 靜圖 3% 緩推＋純滾筒聲', color: '#22C55E' },
      ],

      screenings: [span(ZA.startSec, ZB.endSec)],
      screenBars: [
        { ...span(ZA.startSec, ZA.endSec), label: '🔊 聽 GROUP A（3 秒原音）', color: '#EF4444', x: 36, y: 270, bottom: 480, size: 26 },
        { ...span(ZB.startSec, ZB.endSec), label: '🔊 聽 GROUP B（3 秒純滾筒聲）', color: '#22C55E', x: 36, y: 270, bottom: 480, size: 26 },
      ],

      moods: [
        { t: c.threeAm, d: 3, mood: 'hype' },
        { t: c.topA, d: 3, mood: 'sus' },
        { t: c.botB, d: 3, mood: 'hype' },
        { t: S['11'], d: 4, mood: 'stamp' },
      ],

      subs: tl.segments.flatMap((s) => window.alignedSubs(s, { maxLen: 14, stepLen: 13, breaks: BREAKS })),

      sfx: [
        ['whoosh', 0.05], ['pop', c.threeAm], ['success', c.indie],
        ['whoosh', S['10']], ['buzz', c.topA], ['ding', c.botB],
        ['ding', S['11']], ['success', c.link],
      ].map(([name, t]) => ({ name, t })),
    };
  };
})();

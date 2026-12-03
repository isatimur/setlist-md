// Neon: a DJ booth at 2 a.m. Near-black page, magenta and cyan glow, mono tempo numbers.

export default {
  id: 'neon',
  label: 'DJ neon',
  mood: 'Near-black with magenta and cyan glow. A wide display face and mono tempo numbers.',
  fonts: ['Syne:wght@600;700;800', 'JetBrains+Mono:wght@400;700'],
  css: `
.theme-neon{--ink:#f2f0ff;--paper:#07060f;--accent:#19f0ff;--hair:rgba(130,120,255,.3);--pad:12mm;
  --ft:"Syne","Space Grotesk","Helvetica Neue",Arial,"Noto Sans JP","Noto Sans Arabic",sans-serif;--fm:"JetBrains Mono","SF Mono",Menlo,Consolas,monospace;--fb:"JetBrains Mono","SF Mono",Menlo,Consolas,monospace;
  background:radial-gradient(60% 38% at 100% 0,rgba(255,61,242,.32),transparent 72%),radial-gradient(70% 42% at 0 100%,rgba(25,240,255,.25),transparent 72%),#07060f;
  color:#f2f0ff;font-family:var(--fm)}
.theme-neon .ph{padding-bottom:4.5mm;margin-bottom:2mm;border-bottom:.3mm solid rgba(25,240,255,.7);box-shadow:0 .7mm 2.2mm -1mm rgba(25,240,255,.8);align-items:flex-end}
.theme-neon .ph-act{font-family:var(--ft);font-weight:800;font-size:3em;line-height:.98;text-transform:uppercase;letter-spacing:.01em;text-shadow:0 0 .4em rgba(255,61,242,.7)}
.theme-neon .ph-show{font-size:.82em;letter-spacing:.1em;text-transform:uppercase;color:#19f0ff;margin-top:.8em;text-shadow:0 0 .6em rgba(25,240,255,.6)}
.theme-neon .ph-name{display:inline-block;font-weight:700;font-size:1.5em;letter-spacing:.22em;text-transform:uppercase;color:#ff3df2;border:.4mm solid #ff3df2;padding:.2em .6em .2em .8em;box-shadow:0 0 .9em rgba(255,61,242,.6),inset 0 0 .7em rgba(255,61,242,.35);text-shadow:0 0 .5em #ff3df2}
.theme-neon .ph-of{display:block;font-size:.8em;opacity:.8;margin-top:.5em;letter-spacing:.2em}
.theme-neon .ph-time{margin-top:.6em;font-size:.85em;letter-spacing:.1em;text-transform:uppercase}
.theme-neon .ph-time b{color:#19f0ff;font-size:1.25em;text-shadow:0 0 .6em rgba(25,240,255,.7)}
.theme-neon .ph-time small{display:inline;opacity:.75}
.theme-neon .song{border-bottom:.25mm solid rgba(130,120,255,.35);padding-bottom:.08em;column-gap:.45em}
.theme-neon .song .n{font-size:.3em;font-weight:700;color:#ff3df2;text-shadow:0 0 .7em #ff3df2;min-width:1.5em}
.theme-neon .song .t{font-family:var(--ft);font-weight:700;color:#fff;letter-spacing:-.005em;text-shadow:0 0 .35em rgba(25,240,255,.4)}
.theme-neon .m{gap:.9em}
.theme-neon .m small{color:#9d97d8;opacity:1;font-size:.24em}
.theme-neon .m b{font-weight:700}
.theme-neon .mk b{color:#ff3df2;font-size:.52em;text-shadow:0 0 .55em rgba(255,61,242,.9)}
.theme-neon .mb b{color:#19f0ff;font-size:.8em;text-shadow:0 0 .5em rgba(25,240,255,.9);line-height:.95}
.theme-neon .sub{font-size:.23em;letter-spacing:.06em;color:#b9b4f0}
.theme-neon .sg{color:#19f0ff;filter:drop-shadow(0 0 .22em #19f0ff)}
.theme-neon .sg .ar path{stroke-width:2.6}
.theme-neon .dv{color:#ff3df2;font-size:.28em;font-weight:700;letter-spacing:.6em;text-transform:uppercase;gap:1.2em;text-shadow:0 0 .8em #ff3df2}
.theme-neon .dv::before,.theme-neon .dv::after{content:"";flex:1;height:.3mm;background:#ff3df2;box-shadow:0 0 1.6mm #ff3df2}
.theme-neon .dv em{letter-spacing:.14em;color:#19f0ff;text-shadow:0 0 .6em #19f0ff}
.theme-neon .pf{margin-top:3mm;padding-top:3mm;border-top:.3mm solid rgba(25,240,255,.6);color:#19f0ff;font-size:.9em;letter-spacing:.12em;text-transform:uppercase;gap:5mm}
.theme-neon .flow{color:#19f0ff}
.theme-neon .flow svg{max-height:17mm;filter:drop-shadow(0 0 .8mm #19f0ff)}
.theme-neon .flow svg circle{fill:#ff3df2}
.theme-neon .flow small{color:#ff3df2;letter-spacing:.1em}
.theme-neon .pf-t b{color:#fff;font-weight:700}
.theme-neon .ct td{color:#f2f0ff}
.theme-neon .ct .cb{color:#19f0ff}
.theme-neon .ct .ck{color:#ff3df2}
.theme-neon .ct tr.dv td{background:#ff3df2;color:#07060f}
.theme-neon .strip{border-color:#19f0ff}
.theme-neon .strip .m{color:#19f0ff}
`,
};

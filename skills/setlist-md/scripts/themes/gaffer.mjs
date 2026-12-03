// Gaffer: gaffer-tape punk. Photocopy paper, a torn strip of black cloth tape for the header,
// marker numbers, heavy condensed titles, a red marker arrow for each segue.

export default {
  id: 'gaffer',
  label: 'Gaffer tape punk',
  mood: 'Photocopied paper, black cloth tape, marker scrawl. Loud, fast, built for a dark club.',
  fonts: ['Anton', 'Special+Elite', 'Permanent+Marker'],
  css: `
.theme-gaffer{--ink:#141414;--paper:#ece8dc;--accent:#c8281e;--hair:rgba(20,20,20,.3);--pad:12mm;
  --ft:"Anton","Impact","Arial Narrow","Noto Sans JP","Noto Sans Arabic",sans-serif;--fm:"Special Elite","Courier New",monospace;--fb:"Special Elite","Courier New",monospace;
  background-color:#ece8dc;background-image:radial-gradient(rgba(20,20,20,.07) 1px,transparent 1.3px),linear-gradient(115deg,rgba(255,255,255,.35),rgba(0,0,0,.05));background-size:5px 5px,100% 100%;
  color:#141414;font-family:var(--fm)}
.theme-gaffer .ph{margin:-12mm -12mm 6mm;padding:12mm 12mm 12mm;color:#efeadb;
  background:repeating-linear-gradient(45deg,#1b1b1b 0,#1b1b1b 1px,#101010 1px,#101010 3px);
  clip-path:polygon(0 0,100% 0,100% 86%,96% 95%,93% 87%,88% 96%,82% 88%,76% 97%,70% 89%,63% 96%,56% 88%,49% 97%,42% 89%,35% 96%,28% 87%,21% 97%,14% 89%,8% 96%,3% 88%,0 94%)}
.theme-gaffer .ph-act{font-family:var(--ft);font-size:3.3em;line-height:.92;text-transform:uppercase;letter-spacing:.02em}
.theme-gaffer .ph-show{font-size:1.05em;margin-top:.55em;color:#f6d90f}
.theme-gaffer .ph-name{font-family:"Permanent Marker","Special Elite",cursive;font-size:2.7em;line-height:1;color:#f6d90f;transform:rotate(-3deg);transform-origin:100% 50%}
.theme-gaffer .ph-of{display:block;font-size:.9em;opacity:.8}
.theme-gaffer .ph-time{margin-top:.4em}
.theme-gaffer .ph-time b{font-family:"Permanent Marker",cursive;font-weight:400;font-size:1.4em;color:#efeadb}
.theme-gaffer .ph-time small{display:inline;font-size:.9em;opacity:.8}
.theme-gaffer .song{border-bottom:.5mm dashed rgba(20,20,20,.38);padding-bottom:.06em}
.theme-gaffer .song .n{font-family:"Permanent Marker",cursive;color:#c8281e;font-size:.36em;min-width:1.4em;text-align:center;transform:rotate(-6deg)}
.theme-gaffer .song .t{font-family:var(--ft);text-transform:uppercase;letter-spacing:.012em}
.theme-gaffer .m b{font-family:"Permanent Marker",cursive;font-weight:400;font-size:.46em}
.theme-gaffer .m small{font-family:var(--fm);opacity:.75}
.theme-gaffer .mk b{color:#c8281e}
.theme-gaffer .mb b{background:linear-gradient(transparent 52%,#f6d90f 52%,#f6d90f 92%,transparent 92%);padding:0 .15em}
.theme-gaffer .sub{font-size:.3em;opacity:.85;letter-spacing:.02em}
.theme-gaffer .sg{color:#c8281e}
.theme-gaffer .sg .ar{transform:rotate(-5deg)}
.theme-gaffer .dv{background:#161616;color:#efeadb;font-family:var(--ft);font-size:.4em;letter-spacing:.4em;text-transform:uppercase;padding:.5em 1.4em;clip-path:polygon(0 14%,100% 0,99% 100%,1% 86%);gap:1.5em}
.theme-gaffer .dv em{font-family:var(--fm);letter-spacing:.1em;color:#f6d90f;text-transform:none}
.theme-gaffer .pf{margin:5mm -12mm -12mm;padding:5mm 12mm;background:repeating-linear-gradient(45deg,#1b1b1b 0,#1b1b1b 1px,#101010 1px,#101010 3px);color:#efeadb;font-size:1.05em}
.theme-gaffer .flow{color:#f6d90f}
.theme-gaffer .brk,.theme-gaffer .end{font-family:"Permanent Marker",cursive;font-size:1.35em;color:#f6d90f}
.theme-gaffer .brk b,.theme-gaffer .end b{font-weight:400;color:#efeadb}
.theme-gaffer .strip{background:rgba(255,255,255,.35)}
.theme-gaffer .ct th{color:#c8281e}
`,
};

// Festival: pure black on white with one hazard yellow. Built for sunlight, rain and distance.

export default {
  id: 'festival',
  label: 'Festival high-contrast',
  mood: 'Black, white and one hazard yellow. Condensed heavy type, hard rules, readable in full sun.',
  fonts: ['Archivo:wdth,wght@62..125,500..900'],
  css: `
.theme-festival{--ink:#0a0a0a;--paper:#ffffff;--accent:#0a0a0a;--hair:#0a0a0a;--pad:11mm;
  --ft:"Archivo","Arial Narrow","Helvetica Neue",Arial,"Noto Sans JP","Noto Sans Arabic",sans-serif;--fm:"Archivo","Helvetica Neue",Arial,sans-serif;--fb:"Archivo","Helvetica Neue",Arial,sans-serif;
  background:#ffffff;color:#0a0a0a;font-family:var(--fm)}
.theme-festival .ph{margin:-11mm -11mm 5mm;padding:10mm 11mm 6mm;background:#0a0a0a;color:#fff;align-items:flex-end}
.theme-festival .ph-act{font-family:var(--ft);font-stretch:62%;font-weight:900;font-size:3.4em;line-height:.88;text-transform:uppercase}
.theme-festival .ph-show{font-weight:700;font-size:.95em;letter-spacing:.08em;text-transform:uppercase;color:#ffe600;margin-top:.6em}
.theme-festival .ph-name{display:inline-block;background:#ffe600;color:#0a0a0a;padding:.08em .4em .1em;font-family:var(--ft);font-stretch:62%;font-weight:900;font-size:2.5em;line-height:1;text-transform:uppercase}
.theme-festival .ph-of{display:block;font-weight:800;font-size:.9em;margin-top:.3em;letter-spacing:.1em}
.theme-festival .ph-time{margin-top:.3em;font-weight:700;text-transform:uppercase;letter-spacing:.06em}
.theme-festival .ph-time b{font-weight:900;font-size:1.3em;color:#ffe600}
.theme-festival .ph-time small{display:inline;font-size:.85em}
.theme-festival .song{border-bottom:1.1mm solid #0a0a0a;padding-bottom:.07em;column-gap:.3em}
.theme-festival .song .n{background:#0a0a0a;color:#fff;font-weight:900;font-size:.36em;min-width:1.7em;text-align:center;padding:.3em 0}
.theme-festival .song .t{font-family:var(--ft);font-stretch:62%;font-weight:900;text-transform:uppercase;letter-spacing:-.004em}
.theme-festival .m{gap:.35em}
.theme-festival .m small{color:#0a0a0a;opacity:1;font-weight:800;font-size:.26em}
.theme-festival .m b{background:#0a0a0a;color:#fff;font-weight:900;font-size:.46em;padding:.15em .4em;min-width:2.1em;text-align:center}
.theme-festival .mb b{background:#ffe600;color:#0a0a0a;box-shadow:inset 0 0 0 .5mm #0a0a0a}
.theme-festival .sub{font-weight:700;font-size:.24em;letter-spacing:.06em;text-transform:uppercase}
.theme-festival .sg{background:#ffe600;border-block:1.1mm solid #0a0a0a;height:.4em;color:#0a0a0a}
.theme-festival .sg .ar{height:78%;align-self:center}
.theme-festival .dv{background:#0a0a0a;color:#ffe600;font-weight:900;font-stretch:62%;font-size:.5em;letter-spacing:.34em;text-transform:uppercase;padding:.2em}
.theme-festival .dv em{color:#fff;letter-spacing:.1em;font-size:.6em}
.theme-festival .pf{margin:4mm -11mm -11mm;padding:4mm 11mm;background:#0a0a0a;color:#fff;font-weight:800;text-transform:uppercase;letter-spacing:.07em}
.theme-festival .flow{color:#ffe600}
.theme-festival .pf-t b{color:#ffe600}
.theme-festival .ct th{color:#0a0a0a}
.theme-festival .ct .ar{color:#0a0a0a}
.theme-festival .ct tr.dv td{margin:0;background:#ffe600;color:#0a0a0a;font-weight:900}
.theme-festival .strip{border-style:solid;border-width:.6mm}
.theme-festival .strip-h h2{font-stretch:62%;font-weight:900;font-size:1.3em}
`,
};

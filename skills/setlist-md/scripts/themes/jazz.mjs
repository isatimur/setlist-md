// Jazz: a jazz club in midnight blue. Brass double frame, italic serif titles, spaced small caps.

export default {
  id: 'jazz',
  label: 'Jazz club',
  mood: 'Midnight blue, brass rules, an italic serif. Elegant and calm, readable in a dim room.',
  fonts: ['Playfair+Display:ital,wght@0,600;0,800;1,600;1,800', 'Josefin+Sans:wght@300;400;600'],
  css: `
.theme-jazz{--ink:#efe3c4;--paper:#0d1322;--accent:#c9a45c;--hair:rgba(201,164,92,.3);--pad:17mm;
  --ft:"Playfair Display","Bodoni 72",Georgia,"Noto Serif JP","Noto Naskh Arabic",serif;--fm:"Josefin Sans","Gill Sans","Century Gothic",sans-serif;--fb:"Josefin Sans","Gill Sans","Century Gothic",sans-serif;
  background:radial-gradient(ellipse 80% 45% at 50% 0,#1d2a4d 0,#0d1322 70%);color:#efe3c4;font-family:var(--fm);
  box-shadow:inset 0 0 0 5mm #0d1322,inset 0 0 0 5.45mm #c9a45c,inset 0 0 0 6.7mm #0d1322,inset 0 0 0 7mm #c9a45c,0 1px 2px rgba(0,0,0,.1),0 18px 44px rgba(0,0,0,.25)}
.theme-jazz .ph{flex-direction:column;align-items:center;justify-content:flex-start;text-align:center;gap:1.6mm;padding-bottom:4mm}
.theme-jazz .ph-r{text-align:center}
.theme-jazz .ph-act{font-family:var(--ft);font-style:italic;font-weight:800;font-size:3em;line-height:1;color:#f6ecd0}
.theme-jazz .ph-show{font-size:.86em;font-weight:400;letter-spacing:.26em;text-transform:uppercase;color:#c9a45c;margin-top:.7em}
.theme-jazz .ph-name{font-size:1.1em;font-weight:600;letter-spacing:.55em;text-transform:uppercase;color:#c9a45c;margin-top:.5em;padding-inline-start:.55em}
.theme-jazz .ph-of{display:none}
.theme-jazz .ph-time{font-size:.9em;letter-spacing:.14em;text-transform:uppercase;opacity:.85}
.theme-jazz .ph-time small{display:inline;opacity:.8}
.theme-jazz .ph::after{content:"";display:block;width:100%;height:.3mm;margin-top:2mm;background:linear-gradient(90deg,transparent,#c9a45c 20%,#c9a45c 80%,transparent)}
.theme-jazz .song{grid-template-columns:1.6em minmax(0,1fr) 1.6em}
.theme-jazz .song .n{font-size:.26em;font-weight:600;color:#c9a45c;letter-spacing:.1em;align-self:center}
.theme-jazz .song .t{font-family:var(--ft);font-weight:600;line-height:1.08;text-align:center;color:#f6ecd0}
.theme-jazz .song .m{grid-column:2;grid-row:2;justify-content:center;gap:1.1em;margin-top:.12em}
.theme-jazz .m small{display:none}
.theme-jazz .m b{font-family:var(--fm);font-size:.27em;font-weight:400;letter-spacing:.24em;text-transform:uppercase;color:#c9a45c}
.theme-jazz .mk b{text-transform:none;letter-spacing:.12em;font-size:.31em;font-weight:600}
.theme-jazz .mk b::before{content:"KEY  ";opacity:.65;font-size:.85em;letter-spacing:.24em;font-weight:400}
.theme-jazz .mb b::after{content:"  BPM";opacity:.65}
.theme-jazz .song .sub{grid-column:2;grid-row:3;text-align:center;font-size:.25em;letter-spacing:.16em;text-transform:uppercase;opacity:.75;margin-top:.3em}
.theme-jazz .sg{color:#c9a45c;height:.34em}
.theme-jazz .sg .ar path{stroke-width:1.8}
.theme-jazz .dv{color:#c9a45c;font-family:var(--fm);font-size:.28em;font-weight:600;letter-spacing:.7em;text-transform:uppercase;gap:1.2em}
.theme-jazz .dv::before,.theme-jazz .dv::after{content:"";flex:1;height:.3mm;background:linear-gradient(90deg,transparent,#c9a45c)}
.theme-jazz .dv::after{transform:scaleX(-1)}
.theme-jazz .dv em{letter-spacing:.2em}
.theme-jazz .pf{margin-top:3mm;padding-top:3mm;border-top:.3mm solid #c9a45c;font-size:.88em;letter-spacing:.16em;text-transform:uppercase;color:#c9a45c}
.theme-jazz .flow{color:#c9a45c}
.theme-jazz .pf-t b{color:#efe3c4}
.theme-jazz .ct td{color:#efe3c4}
.theme-jazz .ct tr.dv td{background:#c9a45c;color:#0d1322}
.theme-jazz .strip-h{border-bottom-color:#c9a45c}
`,
};

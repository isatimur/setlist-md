// Folk: a hand-lettered tour poster. Wheat paper, pine ink, plum handwriting, a double frame.

export default {
  id: 'folk',
  label: 'Acoustic folk',
  mood: 'Wheat paper, pine ink, plum handwriting. A soft heavy serif and a hand-lettered margin.',
  fonts: ['Fraunces:ital,opsz,wght@0,9..144,600;0,9..144,800;1,9..144,600', 'Caveat:wght@500;700'],
  css: `
.theme-folk{--ink:#23382c;--paper:#efd9a0;--accent:#8a2f52;--hair:rgba(35,56,44,.32);--pad:15mm;
  --ft:"Fraunces","Iowan Old Style",Georgia,"Noto Serif JP","Noto Naskh Arabic",serif;--fm:"Caveat","Segoe Print","Bradley Hand",cursive;--fb:"Fraunces","Iowan Old Style",Georgia,serif;
  background-color:#f0dca4;background-image:radial-gradient(rgba(35,56,44,.07) 1px,transparent 1.3px),radial-gradient(120% 80% at 50% 0,#f8e8b8,#ecd18e 90%);background-size:6px 6px,100% 100%;
  color:#23382c;font-family:var(--fb)}
.theme-folk::before{content:"";position:absolute;inset:5mm;border:.7mm solid #23382c;border-radius:4mm;pointer-events:none}
.theme-folk::after{content:"";position:absolute;inset:6.8mm;border:.25mm dashed #23382c;border-radius:2.8mm;pointer-events:none}
.theme-folk .ph{padding-bottom:3.5mm;margin-bottom:1mm;border-bottom:1mm double #23382c;align-items:flex-end}
.theme-folk .ph-act{font-family:var(--ft);font-weight:800;font-size:2.9em;line-height:.98;letter-spacing:-.012em}
.theme-folk .ph-show{font-family:var(--fm);font-weight:700;font-size:1.7em;line-height:1;color:#8a2f52;margin-top:.3em}
.theme-folk .ph-name{font-family:var(--fm);font-weight:700;font-size:3.1em;line-height:.85;color:#8a2f52;transform:rotate(-3deg);transform-origin:100% 60%}
.theme-folk .ph-of{display:block;font-family:var(--fm);font-weight:700;font-size:1.5em;line-height:1}
.theme-folk .ph-time{font-family:var(--fm);font-weight:700;font-size:1.6em;line-height:1;margin-top:.15em}
.theme-folk .ph-time small{display:inline;font-size:.8em;opacity:.8}
.theme-folk .song{border-bottom:.45mm dotted #23382c;padding-bottom:.06em;column-gap:.35em}
.theme-folk .song .n{font-family:var(--fm);font-weight:700;color:#8a2f52;font-size:.5em;min-width:1.1em;text-align:center}
.theme-folk .song .t{font-family:var(--ft);font-weight:800;letter-spacing:-.012em;line-height:1.02}
.theme-folk .m{gap:.7em;padding-inline-end:.25em}
.theme-folk .m small{font-family:var(--fm);font-weight:700;font-size:.3em;letter-spacing:.04em;text-transform:none;opacity:.85}
.theme-folk .m b{font-family:var(--fm);font-weight:700;color:#8a2f52;font-size:.62em;line-height:.9}
.theme-folk .sub{font-family:var(--fm);font-weight:700;font-size:.36em;line-height:1;color:#8a2f52}
.theme-folk .sg{color:#8a2f52}
.theme-folk .sg .ar{transform:rotate(4deg)}
.theme-folk .sg .ar path{stroke-width:2.8}
.theme-folk .dv{font-family:var(--fm);font-weight:700;font-size:.56em;color:#8a2f52;gap:.5em}
.theme-folk .dv::before,.theme-folk .dv::after{content:"";flex:1;border-top:.6mm dotted #23382c}
.theme-folk .dv span::before{content:"~ "}
.theme-folk .dv span::after{content:" ~"}
.theme-folk .dv em{font-size:.7em;color:#23382c}
.theme-folk .pf{margin-top:3mm;padding-top:2.5mm;border-top:1mm double #23382c;font-family:var(--fm);font-weight:700;font-size:1.55em;line-height:1}
.theme-folk .flow{color:#8a2f52}
.theme-folk .flow small{font-family:var(--fm);font-size:1em;letter-spacing:0;text-transform:none}
.theme-folk .pf-t b{color:#8a2f52}
.theme-folk .ct .ck,.theme-folk .ct .cb,.theme-folk .ct .cl,.theme-folk .ct .cn{font-size:1.25em;line-height:1}
.theme-folk .ct td{padding-block:.25em}
.theme-folk .ct tr.dv td{background:#23382c;color:#f0dca4}
.theme-folk .strip{border-color:#23382c}
`,
};

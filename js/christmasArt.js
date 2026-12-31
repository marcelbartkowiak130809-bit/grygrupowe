// Small, flat illustrations built from paths so they stay sharp at any scale.
function sprig(x, y, angle, scale = 1) {
  const needles = Array.from({length:11}, (_, index) => {
    const stop = 5 + index * 4.5;
    const spread = 12 - index * .65;
    const bend = 5 + index * .2;
    return `M${stop} 0 q${bend} ${-spread * .35} ${bend + 6} ${-spread} M${stop} 0 q${bend} ${spread * .35} ${bend + 5} ${spread}`;
  }).join(" ");
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">
    <path d="${needles}" stroke="var(--pine-needle)" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <path d="M0 0 Q28 -2 57 0" stroke="var(--pine-stem)" stroke-width="1.4" fill="none"/>
  </g>`;
}

const ornamentShapes = {
  bauble: `<ellipse cy="31" rx="14" ry="13" fill="var(--ornament)"/><path d="M-12 26Q0 37 12 26M-12 34Q0 44 12 34" stroke="#fff1d2" stroke-width="1.1" fill="none" opacity=".8"/><path d="M-7 23q-4 3-4 6" stroke="#fff1d2" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  star: `<path d="M0 16l4.3 9 10 1.5-7.2 7 1.7 10L0 39l-8.8 4.5 1.7-10-7.2-7 10-1.5Z" fill="#efb962"/><path d="M0 22v13m-8-7 8 7 8-7" stroke="#fff2ca" fill="none" stroke-width="1.2"/>`,
  cane: `<path d="M-8 29v-3a8 8 0 0 1 16 0v17" fill="none" stroke="#fff0d4" stroke-width="7" stroke-linecap="round"/><path d="M-8 28v-2a8 8 0 0 1 16 0v17" fill="none" stroke="#d9536c" stroke-dasharray="3 5" stroke-width="7"/>`,
  bell: `<circle cy="40" r="3" fill="#fff1b7"/><path d="M-12 36q5-4 5-11a7 7 0 0 1 14 0q0 7 5 11v3h-24Z" fill="#dda14f"/><path d="M-5 30q0-7 4-8M-10 37h20" stroke="#ffe8ac" stroke-width="1.6" fill="none" stroke-linecap="round"/>`,
};

function ornament(shape, x, y, scale, color, index) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <g class="christmas-ornament" style="--swing-delay:-${index * .63}s;--swing-time:${4.8 + (index % 4) * .55}s;--ornament:${color}">
      <path d="M0 0v18" stroke="var(--festive-wire)" stroke-width="1.1"/>
      ${ornamentShapes[shape]}
      ${shape==="bauble"?'<rect x="-4" y="16" width="8" height="4" rx="1" fill="#f3ce8e"/>':""}
    </g>
  </g>`;
}

const palette = ["#d95d78","#67b9aa","#db985a"];
export function christmasCornerArt(side) {
  return `<svg class="christmas-swag christmas-swag-${side}" viewBox="0 0 240 104">
    <g${side==="bottom"?' transform="translate(240 0) scale(-1 1)"':""}>
      <path d="M1 22Q78 16 131 31t93 38" stroke="var(--pine-stem)" stroke-width="2.5" fill="none"/>
      ${[[3,22,10,1.35],[17,22,-18,1.28],[57,22,28,1.3],[81,24,-17,1.28],[114,29,30,1.1],[147,41,-10,1],[176,49,26,.85]]
        .map(([x,y,angle,scale])=>sprig(x,y,angle,scale)).join("")}
      ${ornament("bauble",53,26,1,palette[0],0)}
      ${ornament("star",100,29,.86,palette[1],1)}
      ${ornament("bell",163,46,.76,palette[2],2)}
      <g fill="#e25d78" stroke="#f59a9d" stroke-width=".8"><circle cx="73" cy="15" r="3.4"/><circle cx="79" cy="19" r="3.4"/><circle cx="70" cy="22" r="3.4"/></g>
      <g class="christmas-ribbon" stroke="#87304c" stroke-width="1.2" stroke-linejoin="round">
        <path d="M37 24q-6 15-12 23l8-2 2 6q6-10 8-24m0-4q8 11 14 16l-7-1-2 6q-8-10-10-18" fill="#c24c68"/>
        <path d="M39 24C31 23 19 20 21 13c2-7 12 1 19 7 6-7 16-10 18-5 2 7-11 11-18 10Z" fill="#e16a7d"/>
        <path d="M25 14q4 1 11 7m9-1 9-5" fill="none" stroke="#ffb1b8"/>
        <rect x="36" y="19" width="8" height="8" rx="3" fill="#f28590"/>
      </g>
    </g>
  </svg>`;
}

const snowdrifts = [
  ["M0 24C21 22 17 16 39 15Q52 15 65 7C82-5 101 4 111 13Q124 16 140 24Z",
   "M13 24Q35 18 58 20T101 18Q118 16 132 24Z"],
  ["M0 24C22 23 30 18 53 17S78 9 95 8Q111 8 123 17L140 24Z",
   "M21 24Q47 20 73 21T114 17L134 24Z"],
  ["M0 24Q17 21 24 13T52 4C69 1 68 13 88 16S115 16 140 24Z",
   "M11 24Q31 14 56 19T103 20L131 24Z"],
  ["M0 24C18 22 23 7 42 8Q57 8 66 13C88 14 95 4 110 11Q122 13 140 24Z",
   "M13 24Q35 14 55 18T98 17Q117 15 132 24Z"],
];
export const christmasSnowdriftsArt = `<div class="christmas-snowdrifts">${snowdrifts.map(([shape, shadow]) =>
  `<svg class="christmas-snowdrift" viewBox="0 0 140 24" preserveAspectRatio="none">
    <path d="${shape}" fill="currentColor"/>
    <path d="${shadow}" fill="#92bdd7" opacity=".48"/>
  </svg>`).join("")}</div>`;

export const christmasSnowmanArt = `<svg class="christmas-snowman" viewBox="0 0 114 111">
  <g class="winter-puddle">
    <path d="M3 104Q6 98 27 99Q43 95 69 99Q106 97 111 103Q110 109 78 108Q30 113 3 104" fill="#70bbde" opacity=".58"/>
    <path d="M13 103q9 3 24 2m42 0 16-2" stroke="#dcf7ff" stroke-width="2" stroke-linecap="round"/>
  </g>
  <g class="winter-body">
  <ellipse cx="57" cy="103" rx="44" ry="5" fill="#6c96bd" opacity=".24"/>
  <g class="winter-left-stick" stroke="#96664b" stroke-width="3.8" stroke-linecap="round" fill="none">
    <path d="M38 71 20 62 12 53m8 9-9 1"/>
  </g>
  <g class="winter-right-stick" stroke="#96664b" stroke-width="3.8" stroke-linecap="round" fill="none">
    <path class="christmas-arm" d="M74 71 93 58 99 45m-6 13 10-2m-10 2-1-8"/>
  </g>
  <path d="M26 87c0-17 13-27 31-27s32 11 32 27c0 12-10 17-31 17S26 99 26 87Z" fill="#e2f1ff" stroke="#73a0ca" stroke-width="1.5"/>
  <path d="M27 89q14 14 44 5 10-4 16-11c3 15-7 21-29 21-17 0-28-3-31-15Z" fill="#bedcf3"/>
  <circle class="winter-button-top winter-coal" fill="#4a5876" cx="55" cy="80" r="2.6"/>
  <circle class="winter-button-bottom winter-coal" fill="#4a5876" cx="56" cy="90" r="2.4"/>
  </g>
  <g class="winter-upper">
  <g class="christmas-snowman-head">
    <path d="M34 42c0-13 9-22 23-22s24 9 24 22c0 14-10 23-24 23S34 56 34 42Z" fill="#f3faff" stroke="#73a0ca" stroke-width="1.5"/>
    <path d="M37 48q8 11 22 9 14-2 21-11-2 18-23 19-17 0-20-17Z" fill="#bad8ef"/>
    <g class="christmas-eyes" fill="#334668"><ellipse class="winter-eye-left winter-coal" cx="48" cy="40" rx="2.2" ry="3"/><ellipse class="winter-eye-right winter-coal" cx="64" cy="40" rx="2.2" ry="3"/></g>
    <path d="M49 49q6 6 13 2" stroke="#52617b" stroke-width="1.7" fill="none" stroke-linecap="round"/>
    <path class="winter-carrot" d="M57 44q6-2 16 1l-14 3Z" fill="#ff985a" stroke="#c06c43" stroke-width=".8"/>
    <ellipse cx="43" cy="47" rx="4" ry="2.6" fill="#ffafba" opacity=".72"/>
    <g class="winter-hat" transform="rotate(-12 56 21)">
      <path d="M39 22 41 11q2-9 14-9 12 0 15 9l2 11Z" fill="#324564" stroke="#182d46" stroke-width="1.5"/>
      <path d="M41 16h29l1 6H40Z" fill="#d35b76"/>
      <rect x="34" y="21" width="44" height="5" rx="2.5" fill="#243751"/>
      <path d="M42 8q6-5 15-4" stroke="#7996b6" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    </g>
  </g>
  <g class="winter-scarf">
  <path class="christmas-scarf-tail" d="M69 62q12 4 20 1l3 9q-12 6-24-1Z" fill="#d75775" stroke="#a34364" stroke-width="1.3"/>
  <path d="M35 59q24 8 44-1l-2 10q-24 9-41-1Z" fill="#d95575" stroke="#a34364" stroke-width="1.3"/>
  <path d="M42 62l1 7m7-5 1 7m8-6 1 7m8-8 1 6" stroke="#f49bac" stroke-width="1.7"/>
  </g>
  </g>
</svg>`;
function flyingReindeer(x, y, delay, lead = false) {
  const leg = (hipX, hipY, kind, distant) => `<g transform="translate(${hipX} ${hipY})" color="${distant?"#6e413c":"#a96243"}">
    <g class="christmas-deer-leg ${kind}${distant?" is-far":""}">
      <path d="M0-2 2 9" fill="none" stroke="currentColor" stroke-width="4.3" stroke-linecap="round"/>
      <g transform="translate(2 9)"><g class="christmas-deer-shin">
        <path d="M0 0-3 9" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
        <path d="M-5 9h4" stroke="#483031" stroke-width="2.4" stroke-linecap="round"/>
      </g></g>
    </g>
  </g>`;
  return `<g transform="translate(${x} ${y})" style="--stride-delay:${delay}s">
    <g class="christmas-flying-deer">
      ${leg(14,32,"hind",true)}${leg(40,32,"fore",true)}
      <path d="M8 28 1 21q-2 4 2 9l5 3Z" fill="#c9895f" stroke="#6c4038" stroke-width="1.2"/>
      <path d="M8 28Q13 22 24 26Q33 28 39 22L46 12 54 16 48 30Q44 39 33 37L15 37Q8 37 8 28Z" fill="#aa6246" stroke="#6c4038" stroke-width="1.25"/>
      <path d="M39 31q7-5 9-14l4 2-4 11q-3 6-7 6Z" fill="#efc7a2"/>
      ${leg(16,34,"hind",false)}${leg(42,32,"fore",false)}
      <path d="m49 13-4-7q-6-2-4 2l6 8M50 14q-1-6-3-10m1 5 5-6m-2 4 5-1m-9-1 1-4" fill="none" stroke="#c89d76" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M47 13q4-3 8 1l8 3-1 4-9 1q-5 0-8-4Z" fill="#ca855c" stroke="#6c4038" stroke-width="1.1"/>
      <path d="m57 19 5-1v3l-5 1Z" fill="#f3ceac"/>
      <circle cx="53" cy="16.5" r="1.15" fill="#3c2729"/>
      <circle cx="63" cy="18.5" r="${lead?2.45:1.75}" fill="${lead?"#f4726d":"#513638"}"/>
      <path d="m42 21 7 6" stroke="#bd414b" stroke-width="2.6"/>
      <circle cx="45" cy="26" r="1.45" fill="#f3c477"/>
    </g>
  </g>`;
}

export function christmasSleighArt() {
  return `<svg class="christmas-sleigh-art" viewBox="0 0 412 103" aria-hidden="true">
    <g fill="#e1ae76" opacity=".58">
      <path d="M19 75l2 5 5 2-5 2-2 5-2-5-5-2 5-2ZM34 59l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z"/>
      <circle cx="9" cy="66" r="1.4"/><circle cx="38" cy="86" r="1.5"/>
    </g>
    <g fill="none" stroke="#ae845e" stroke-width="1.15" stroke-linecap="round">
      <path d="M112 48Q134 48 172 49Q212 53 255 40Q299 42 345 29"/>
      <path d="M113 50Q145 55 172 50M187 49Q222 48 255 40M270 42Q304 38 345 29" opacity=".7"/>
    </g>
    ${flyingReindeer(132,24,-.1)}
    ${flyingReindeer(216,15,-.37)}
    ${flyingReindeer(306,4,-.23,true)}
    <g class="christmas-sleigh-carriage" stroke-linecap="round" stroke-linejoin="round">
      <path d="M46 69q-6-14 3-22l13-4-3-7 11 2-2 6q14 6 14 25Z" fill="#8f7750" stroke="#5d4838" stroke-width="1.6"/>
      <path d="m51 47 17-3" stroke="#d7a674" stroke-width="2"/>
      <path d="M73 68 77 51q1-9 10-10 12-1 16 8l-1 6 12 7-5 5-12-5-4 10Z" fill="#bd414d" stroke="#7b2f3e" stroke-width="1.5"/>
      <path d="m96 51 9 2 6-5" fill="none" stroke="#d75a5e" stroke-width="6"/>
      <circle cx="111" cy="48" r="3" fill="#f0dcc2"/>
      <path d="M82 34q-3 7 2 12 5 4 11 0l6-6-5-4-1-5Z" fill="#edb28f"/>
      <path d="M94 41q5 1 6-2 1 13-9 13-7-2-8-10 4 4 11-1Z" fill="#f4e3cd"/>
      <path d="M79 35q2-9 9-12 9-2 13 7l-6-2 3 6Z" fill="#c74a53" stroke="#932f43" stroke-width="1.2"/>
      <path d="m79 35 18-2" stroke="#f8e9d8" stroke-width="3.6"/>
      <circle cx="102" cy="30" r="2.8" fill="#f8e9d8"/>
      <path d="M63 74 59 84m38-11-3 11m-49 2h60q19 0 24-9" fill="none" stroke="#e1b273" stroke-width="3"/>
      <path d="M44 60q13 10 51 9 14 0 22-10 4-4 10-2-5 2-7 8-7 13-25 13H63q-18-1-23-15-1-4 4-3Z" fill="#aa3948" stroke="#e2aa73" stroke-width="1.6"/>
      <path d="M54 69q19 8 47 4" fill="none" stroke="#db6666" stroke-width="1.25"/>
    </g>
  </svg>`;
}

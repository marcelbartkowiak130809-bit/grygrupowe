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
const bulbColors = ["#ffda91","#a3f0d7","#ffb5c3","#ffe8ad"];
export function christmasHeaderArt() {
  const branches = [[9,11,8],[42,8,7],[78,11,-9],[111,9,10],[147,10,-10],[181,8,10],[217,10,-5],[255,8,13]];
  const needles = branches.map(([x,y,a],i)=>sprig(x,y,a,.83)+sprig(x+23,y,i%2?175:189,.68)).join("");
  const bulbs = Array.from({length:13},(_,i) => {
    const x = 10 + i * 22;
    const y = 8 + Math.sin(i * 1.1) * 2.8;
    return `<g class="christmas-lamp" style="--light-delay:-${i * .71}s;--lamp:${bulbColors[i%4]}" transform="translate(${x} ${y})">
      <rect x="-1.2" y="-2.6" width="2.4" height="2.7" rx=".7" fill="#b5895b"/>
      <circle r="5.6" fill="var(--lamp)" opacity=".15"/><ellipse rx="2.55" ry="3.1" fill="var(--lamp)"/><circle cx="-.7" cy="-.6" r=".72" fill="#fff8d8"/>
    </g>`;
  }).join("");
  const shapes = ["bauble","bell","cane","star","bauble"];
  return `<svg class="christmas-header-art" width="286" height="33" viewBox="0 0 286 33">
    <path d="M0 8C36 1 48 11 77 9S126 4 149 8 190 11 214 8 256 4 286 8" fill="none" stroke="var(--festive-wire)" stroke-width="1.2"/>
    <g class="christmas-header-pine">${needles}</g>
    ${shapes.map((shape,i)=>ornament(shape,24+i*60,7+(i%2)*2,.49,palette[i%3],i)).join("")}
    ${bulbs}
  </svg>`;
}

export function christmasCornerArt(side) {
  return `<svg class="christmas-swag christmas-swag-${side}" viewBox="0 0 240 104">
    <path d="M1 22Q78 16 131 31t93 38" stroke="var(--pine-stem)" stroke-width="2.5" fill="none"/>
    <g class="christmas-corner-pine">
      ${[[3,22,10,1.35],[17,22,-18,1.28],[57,22,28,1.3],[81,24,-17,1.28],[114,29,30,1.1],[147,41,-10,1],[176,49,26,.85]]
        .map(([x,y,angle,scale])=>sprig(x,y,angle,scale)).join("")}
    </g>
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
  </svg>`;
}

export const christmasSnowmanArt = `<svg class="christmas-snowman" viewBox="0 0 114 111">
  <ellipse cx="57" cy="103" rx="44" ry="5" fill="#6c96bd" opacity=".24"/>
  <g stroke="#96664b" stroke-width="3.8" stroke-linecap="round" fill="none">
    <path d="M38 71 20 62 12 53m8 9-9 1"/>
    <path class="christmas-arm" d="M74 71 93 58 99 45m-6 13 10-2m-10 2-1-8"/>
  </g>
  <path d="M26 87c0-17 13-27 31-27s32 11 32 27c0 12-10 17-31 17S26 99 26 87Z" fill="#e2f1ff" stroke="#73a0ca" stroke-width="1.5"/>
  <path d="M27 89q14 14 44 5 10-4 16-11c3 15-7 21-29 21-17 0-28-3-31-15Z" fill="#bedcf3"/>
  <g fill="#4a5876"><circle cx="55" cy="80" r="2.6"/><circle cx="56" cy="90" r="2.4"/></g>
  <g class="christmas-snowman-head">
    <path d="M34 42c0-13 9-22 23-22s24 9 24 22c0 14-10 23-24 23S34 56 34 42Z" fill="#f3faff" stroke="#73a0ca" stroke-width="1.5"/>
    <path d="M37 48q8 11 22 9 14-2 21-11-2 18-23 19-17 0-20-17Z" fill="#bad8ef"/>
    <g class="christmas-eyes" fill="#334668"><ellipse cx="48" cy="40" rx="2.2" ry="3"/><ellipse cx="64" cy="40" rx="2.2" ry="3"/></g>
    <path d="M49 49q6 6 13 2" stroke="#52617b" stroke-width="1.7" fill="none" stroke-linecap="round"/>
    <path d="M57 44q6-2 16 1l-14 3Z" fill="#ff985a" stroke="#c06c43" stroke-width=".8"/>
    <ellipse cx="43" cy="47" rx="4" ry="2.6" fill="#ffafba" opacity=".72"/>
    <g transform="rotate(-12 56 21)">
      <path d="M39 22 41 11q2-9 14-9 12 0 15 9l2 11Z" fill="#324564" stroke="#182d46" stroke-width="1.5"/>
      <path d="M41 16h29l1 6H40Z" fill="#d35b76"/>
      <rect x="34" y="21" width="44" height="5" rx="2.5" fill="#243751"/>
      <path d="M42 8q6-5 15-4" stroke="#7996b6" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    </g>
  </g>
  <path class="christmas-scarf-tail" d="M69 62q12 4 20 1l3 9q-12 6-24-1Z" fill="#d75775" stroke="#a34364" stroke-width="1.3"/>
  <path d="M35 59q24 8 44-1l-2 10q-24 9-41-1Z" fill="#d95575" stroke="#a34364" stroke-width="1.3"/>
  <path d="M42 62l1 7m7-5 1 7m8-6 1 7m8-8 1 6" stroke="#f49bac" stroke-width="1.7"/>
</svg>`;

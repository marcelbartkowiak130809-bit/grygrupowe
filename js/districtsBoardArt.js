// A miniature waterfront. Everything is static scenery, so the room patcher can
// preserve the same SVG (including its running animations) between turns.
const repeat = (count, draw) => Array.from({length:count}, (_,i)=>draw(i)).join("");
const tree = (x,y,size=1) => `<use href="#fm-tree" transform="translate(${x} ${y}) scale(${size})"/>`;

// All towers share a 36 × 18 footprint, with their base placed at x,y.
function tower(x,y,rows,color,scale=1) {
  const h=10+rows*8;
  const windows=repeat(rows,row=>repeat(3,col=>{
    const lit=(row*5+col*3+x+y)%7<2;
    return `<path fill="${lit?"#fff0ab":"#325979"}" d="M${3+5*col} ${7+row*8}h3v4h-3z"/>`;
  }));
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <path d="M-18 -9 0 -18 36 -6 18 4 0 0Z" fill="#192d49" opacity=".38"/>
    <g transform="translate(0 ${-h})" fill="${color}">
      <path d="M-18 -9 0 0 18 -9V${h-9}L0 ${h} -18 ${h-9}Z"/>
      <path d="M0 0 18 -9V${h-9}L0 ${h}Z" fill="#182747" opacity=".42"/>
      <path d="M-18 -9 0 -18 18 -9 0 0Z" fill="#fff" opacity=".82"/>
      <path d="M-13 -9 0 -15 13 -9 0 -3Z" opacity=".95"/>
      <path d="M-6 -9v-4l6 -3 6 3v4l-6 3z" fill="#2f526e"/>
      <path d="M-6 -13l6 -3 6 3 -6 3Z" fill="#e1faff"/>
      <g transform="skewY(-26.565)">${windows}</g>
      <g transform="scale(-1 1) skewY(-26.565)">${windows}</g>
    </g>
  </g>`;
}

const river="M-30 334 C55 304 65 235 162 226 S295 267 348 172 Q390 98 516 110";
const ring="M64 52H400Q428 52 428 80V394Q428 428 394 428H85Q52 428 52 395V85Q52 52 85 52Z";
const road = (d,width) => `<path d="${d}" stroke="#bcd4ca" stroke-width="${width+7}"/>
  <path d="${d}" stroke="#344960" stroke-width="${width}"/>
  <path d="${d}" stroke="#fee8b3" stroke-width="2" stroke-dasharray="7 7"/>`;
const bridge = (x,y,angle) => `<g transform="translate(${x} ${y}) rotate(${angle})">
  <path d="M-14 -54V54M14 -54V54" stroke="#fdba77" stroke-width="4"/>
  ${[-14,14].map(dx=>`<path d="M${dx} -27v-19m0 73V7" stroke="#df7359" stroke-width="6"/>
    <path d="M${dx} -48v5m0 48v5" stroke="#ffe8b6" stroke-width="6"/>`).join("")}
  </g>`;

export const districtParkArt = `<svg viewBox="0 0 480 480" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="fm-grass" x2=".7" y2="1"><stop stop-color="#529783"/><stop offset="1" stop-color="#327469"/></linearGradient>
    <linearGradient id="fm-water" x2=".3" y2="1"><stop stop-color="#45c9ce"/><stop offset=".65" stop-color="#208db1"/><stop offset="1" stop-color="#126589"/></linearGradient>
    <g id="fm-tree">
      <ellipse cx="6" rx="12" ry="5" fill="#173955" opacity=".4"/>
      <path d="M0 1v-14" stroke="#563929" stroke-width="4"/>
      <ellipse cy="-19" rx="11" ry="15" fill="#185951"/>
      <ellipse cx="-2" cy="-22" rx="10" ry="13" fill="#63bc76"/>
      <ellipse cx="-5" cy="-26" rx="6" ry="8" fill="#b0dc76"/>
    </g>
  </defs>
  <rect width="480" height="480" fill="url(#fm-grass)"/>
  <g fill="none">
    <path d="M0 172H217V0 M294 480V298H480 M0 397 150 315H211V480 M295 0V119H135L0 33" stroke="#add392" stroke-width="9"/>
    <path d="${river}" stroke="#dbd6a5" stroke-width="112"/>
    <path d="${river}" stroke="#36536a" stroke-width="99"/>
    <path d="${river}" stroke="url(#fm-water)" stroke-width="90"/>
    <path d="${river}" stroke="#b2ffff" stroke-width="83" stroke-dasharray="11 24 6 40" opacity=".12" class="district-current"/>
    ${road(ring,21)}
    ${road("M163 0V480 M0 364H480 M0 118H291L420 -11",16)}
    ${bridge(52,275,0)}${bridge(163,226,0)}${bridge(428,117,0)}
  </g>
  <g fill="#fffce1">
    <path d="M106 219h27l-8 6h-13Zm310 -128h-12l6 -6Z"/>
    <path d="M119 196v20h-13Z"/><path fill="#f88555" d="M121 201v15h10Z"/>
    <path d="M331 229l12 -7 12 -23 -25 20Z"/><path fill="#ffb468" d="m337 213 12 -10 -6 12Z"/>
  </g>
  <g fill="#ffb24c" stroke="#283a50" stroke-width="1.5">
    <rect x="248" y="46" width="17" height="8" rx="3" class="district-car"/>
    <rect x="104" y="360" width="14" height="8" rx="2"/>
    <rect x="313" y="422" width="17" height="8" rx="3" fill="#ef8379"/>
    <rect x="420" y="231" width="8" height="16" rx="3" fill="#efe9e6"/>
  </g>
  ${[[28,44],[83,39],[105,42],[247,40],[393,48],[464,40],[23,132],[85,109],[140,115],[441,204],[458,211],[197,158],[351,121],[118,189],[137,176],[384,197],[384,217],[38,381],[21,402],[111,413],[195,355],[305,341],[328,332],[453,326],[452,356],[266,411],[324,405],[459,457],[29,460],[139,471],[166,464],[290,470],[349,473],[372,467]].map(([x,y],i)=>tree(x,y,.6+i%4*.11)).join("")}
  ${tower(215,106,5,"#f1af83",.86)}${tower(250,109,8,"#89cfe7")}${tower(287,98,4,"#ffe4a6",.78)}
  ${tower(78,180,4,"#a4bddf")}${tower(111,160,1,"#eab15d",.86)}
  ${tower(388,299,7,"#ffb998")}${tower(353,325,5,"#b594f0")}${tower(392,337,2,"#b4e8d2")}
  ${tower(97,338,3,"#e79881",.9)}${tower(133,336,5,"#88c7ce",.9)}
  ${tree(74,346)}${tree(156,349,.6)}${tree(380,347,.7)}${tree(407,351,.81)}
  <ellipse cx="240" cy="251" rx="103" ry="94" fill="#193049" opacity=".4"/>
  <circle cx="240" cy="240" r="96" fill="#22485b" stroke="#efcb86" stroke-width="4"/>
  <circle cx="240" cy="240" r="87" fill="#173a50" stroke="#699697" stroke-width="2"/>
  <circle cx="240" cy="240" r="80" fill="none" stroke="#87c7ca" stroke-width="6" stroke-dasharray="1 9"/>
  <path d="M230 179l10 -12 10 12 -10 -4ZM230 301l10 12 10 -12 -10 4Z" fill="#ffd491"/>
</svg>`;

const icons={
  market:`<path d="M8 35h34v6H8zM13 18h5v16h-5zM23 18h5v16h-5zM33 18h5v16h-5z" fill="#fff3cd"/><path d="M4 17 25 4 46 17v2H4Z" fill="#ffb251"/><circle cx="25" cy="13" r="3" fill="#fff4cc"/>`,
  tram:`<path d="M12 46 20 34h10l8 12M25 14 17 7 25 2 33 7Z" stroke="#fef4d4" stroke-width="2.5" fill="none"/><rect x="9" y="11" width="32" height="28" rx="6" fill="#f98a6e"/><path d="M13 16h10v10H13zm14 0h10v10H27z" fill="#18384d"/><circle cx="17" cy="33" r="3" fill="#ffefb9"/><circle cx="33" cy="33" r="3" fill="#ffefb9"/>`,
  grant:`<circle cx="25" cy="25" r="18" fill="#cb7837"/><circle cx="25" cy="22" r="17" fill="#f4b241" stroke="#ffdf84" stroke-width="3"/><path d="M22 12h6v7h7v6h-7v7h-6v-7h-7v-6h7z" fill="#fff1bc"/>`,
  fee:`<path d="M9 4h26v37l-4 -3 -5 3 -5 -3 -5 3 -7 -3Z" fill="#fff3d6"/><path d="M14 12h16M14 18h12M14 24h7" stroke="#5d648a" stroke-width="3"/><circle cx="34" cy="32" r="12" fill="#ef6578"/><path d="M27 32h14" stroke="#fff" stroke-width="4"/>`,
  rest:`<path d="M9 42h32M15 42V31M35 42V31M11 25h28M11 18h28M8 33h34" stroke="#ffc783" stroke-width="4" fill="none"/><path d="M17 7h16" stroke="#a8eac8" stroke-width="3" stroke-linecap="round"/>`,
};

export function districtTileArt(tile,index,lot) {
  if(lot) {
    const level=lot.level+1;
    return `<span aria-hidden="true" class="district-building district-level-${level}"><svg viewBox="0 0 48 78">
      ${tower(23,75,level*2,"var(--owner)")}</svg></span>`;
  }
  if(tile.type==="lot") return `<span aria-hidden="true" class="district-price">${tile.price} ₵</span>`;
  return `<svg class="district-tile-icon" aria-hidden="true" viewBox="0 0 50 48">${icons[tile.type] || ""}</svg>`;
}

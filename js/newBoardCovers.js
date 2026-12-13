const scene = (theme,content) => `<div class="other-cover board-cover board-mini-scene board-mini-${theme}" aria-hidden="true">
  <svg class="board-mini-art" viewBox="0 0 320 128">${content}</svg></div>`;
const emoji = (x,y,value,size=26) => `<text class="board-mini-emoji" x="${x}" y="${y}" font-size="${size}">${value}</text>`;
const label = (x,y,value) => `<text class="board-mini-label" x="${x}" y="${y}">${value}</text>`;
const motion = (name,content) => `<g class="board-mini-${name}" data-cover-motion>${content}</g>`;
const paper = (x,y,w,h) => `<rect class="board-mini-paper" x="${x}" y="${y}" width="${w}" height="${h}" rx="9"/>`;
const dots = (xs,ys) => ys.flatMap(y=>xs.map(x=>`<circle cx="${x}" cy="${y}" r="2.8"/>`)).join("");
const cup = (x,y,color) => `<g transform="translate(${x} ${y})" style="--cup:${color}"><path class="board-mini-cup" d="M-19 0 -12 32Q0 38 12 32L19 0Z"/><ellipse class="board-mini-rim" rx="19" ry="6"/><path d="M-12 9l4 17" stroke="#fff8" stroke-linecap="round" stroke-width="2"/></g>`;
const disc = (x,y,color) => `<g transform="translate(${x} ${y})"><circle r="13" fill="${color}" stroke="#f8efda" stroke-width="4" stroke-dasharray="2 2"/><circle r="7" fill="none" stroke="#fff8" stroke-width="1.5"/></g>`;

export const newBoardCovers = {
  "board-mgla-nad-brzegiem":'<div class="other-cover harbor-cover" aria-hidden="true"><i></i><span data-cover-motion>🔎</span></div>',
  "board-studio-hasel":`<div class="other-cover studio-cover" aria-hidden="true">
    <div class="studio-cover-set">
      <div class="studio-cover-board">
        <i>H</i><i class="studio-cover-hidden" data-cover-motion>A</i><i>S</i><i class="studio-cover-hidden" data-cover-motion>Ł</i><i>O</i>
      </div>
      <div class="studio-cover-wheel"><i class="studio-cover-motion" data-cover-motion></i></div>
    </div>
  </div>`,
  "board-dzielnice-3d":`<div class="other-cover fortuna-cover" aria-hidden="true">
    <div class="fortuna-board"><i></i><i></i><i></i><i></i><span class="fortuna-river"></span></div>
    <div class="fortuna-skyline">
      <i class="fortuna-building fortuna-green" data-cover-motion></i>
      <i class="fortuna-building fortuna-blue" data-cover-motion></i>
      <i class="fortuna-building fortuna-gold" data-cover-motion></i>
      <i class="fortuna-building fortuna-pink" data-cover-motion></i>
    </div>
    <div class="fortuna-cover-die"><i data-cover-motion></i></div>
  </div>`,
  "board-szkice-na-czas":scene("flash",`
    <g transform="rotate(-8 153 64)">${paper(92,16,131,96)}<path class="board-mini-grid" d="M104 45h108m-108 18h108m-108 18h108m-108 18h108"/>
      ${motion("flash-ink",'<path class="board-mini-chalk" stroke="#483456" pathLength="1" d="M122 89q14-21 25-35l10 15 13-16q15 19 24 36m-65-7q33 12 59 0"/>')}
    </g>${motion("flash-pencil",emoji(184,75,"✏️",31))}
    ${emoji(245,73,"⏱️",32)}${motion("point",label(63,59,"?"))}
  `),
  "board-pudelko-blefu":scene("bluff",`
    <path d="M75 100H246" stroke="#ffce9155" stroke-width="2" stroke-linecap="round"/>
    <path d="M117 56H208V97Q208 103 202 103H123Q117 103 117 97Z" fill="#c48258" stroke="#fdd095" stroke-width="2"/>
    <path d="M143 58H154V101H143Z" fill="#f3bd82" opacity=".8"/>
    ${motion("bluff-guest",emoji(163,58,"🦖",42))}
    ${motion("bluff-lid",'<path d="M107 48Q107 44 112 44H214Q219 44 219 48V63H107Z" fill="#efae76" stroke="#ffda99" stroke-width="2"/>')}
    ${emoji(74,76,"🔎",29)}${motion("point",label(250,61,"?!"))}
  `),
  "board-kwadraty":scene("squares",`
    <g transform="rotate(-6 158 64)">
      ${paper(73,14,174,100)}
      <path d="M95 38H225M95 64H225M95 90H225M95 38V90M121 38V90M147 38V90M173 38V90M199 38V90M225 38V90" class="board-mini-grid"/>
      <path d="M121 38h26v26h-26z" fill="#68b5ad66"/><path d="M121 38h26v26h-26zM147 64h26v26h-26" class="board-mini-chalk" stroke="#377d87"/>
      ${motion("square-fill",'<rect x="148" y="65" width="24" height="24" rx="3" fill="#f3ad7d"/>')}
      ${motion("square-line",'<path d="M147 90V64" pathLength="1" class="board-mini-chalk" stroke="#bb613d"/>')}
      <g fill="#4a5368">${dots([95,121,147,173,199,225],[38,64,90])}</g>
      ${motion("pencil",emoji(184,92,"✏️",29))}
    </g>${motion("point",label(257,45,"+1"))}
  `),
  "board-kropki":scene("dots",`
    <g transform="rotate(5 160 64)">${paper(77,14,166,100)}
      <path class="board-mini-grid" d="M94 30H226M94 47H226M94 64H226M94 81H226M94 98H226M111 30V98M135 30V98M159 30V98M183 30V98M207 30V98"/>
      ${motion("dot-area",'<path d="M135 47 159 30 183 47 183 81 159 98 135 81Z" fill="#50bda060"/>')}
      <path class="board-mini-chalk" stroke="#25786f" d="M135 47V81L159 98 183 81V47"/>
      ${motion("dot-link",'<path d="M135 47 159 30 183 47" class="board-mini-chalk" stroke="#25786f" pathLength="1"/>')}
      <g fill="#247c70">${dots([135,183],[47,81])}<circle cx="159" cy="98" r="3.6"/></g>
      ${motion("dot-stone",'<circle cx="159" cy="30" r="4.3" fill="#247c70"/>')}
      <g fill="#b94875">${dots([159],[47,81])}${dots([111,207],[64])}</g>
    </g>${motion("point",label(260,42,"+2"))}
  `),
  "board-kolko-krzyzyk":scene("tic",`
    <g transform="rotate(-7 158 63)">${paper(100,9,119,111)}
      <path class="board-mini-grid" d="M114 34H204M114 54H204M114 74H204M114 94H204M114 34V94M132 34V94M150 34V94M168 34V94M186 34V94M204 34V94"/>
      <path class="board-mini-chalk" stroke="#326aa0" d="m118 39 10 10m0-10-10 10m18-10 10 10m0-10-10 10m18-10 10 10m0-10-10 10m18-10 10 10m0-10-10 10"/>
      <g fill="none" stroke="#c05f79" stroke-width="2.8"><circle cx="123" cy="64" r="5"/><circle cx="159" cy="64" r="5"/><circle cx="177" cy="84" r="5"/></g>
      ${motion("tic-mark",'<path class="board-mini-chalk" stroke="#326aa0" d="m190 39 10 10m0-10-10 10"/>')}
      ${motion("tic-win",'<path class="board-mini-chalk" stroke="#df9138" d="M115 44H203" pathLength="1"/>')}
    </g>${motion("point",label(250,61,"×5"))}
  `),
  "board-kapsle":scene("caps",`
    <path d="M42 96H125L177 39H273" class="board-mini-track" stroke="#fff0ca" stroke-width="36"/>
    <path d="M42 96H125L177 39H273" class="board-mini-track" stroke="#354655" stroke-width="31"/>
    <path d="M42 96H125L177 39H273" class="board-mini-track" stroke="#fff8" stroke-width="1.5" stroke-dasharray="7 7"/>
    ${emoji(264,47,"🏁",25)}${disc(195,40,"#db8063")}
    ${motion("caps-disc",disc(63,96,"#54b9c9"))}
    ${motion("caps-dust",'<path class="board-mini-chalk" d="M52 93h27m-13-7h14m-21 15h15" stroke="#ffe8ac"/>')}
  `),
  "board-kubki":scene("cups",`
    <path d="M29 109H291v7H29Z" fill="#633e35"/>
    <path d="M88 46H232L291 109H29Z" class="board-mini-table"/>
    <path d="M70 66H250M50 88H270" stroke="#e9b8884a" stroke-width="2"/>
    ${cup(160,33,"#a089e1")}${cup(115,45,"#4fa5bc")}${cup(205,45,"#509dad")}
    ${cup(145,62,"#e2696e")}${motion("cup-hit",cup(192,67,"#eca458"))}
    ${motion("ball",'<g transform="translate(82 91)"><circle r="10" fill="#dce973" stroke="#6b8c5c" stroke-width="2"/><path d="M-9-5Q0-3-4 9m9-18Q1-4 10 3" fill="none" stroke="#fffadf" stroke-width="1.8"/></g>')}
    ${motion("point",label(228,47,"+2"))}
  `),
  "board-bez-tak-nie":scene("speech",`
    <path d="M53 29Q53 19 64 19H138Q149 19 149 29V51Q149 61 138 61H85L68 73 72 61H64Q53 61 53 51Z" fill="#a9d8e6"/>
    <path d="M169 57Q169 46 180 46H252Q263 46 263 57V79Q263 90 252 90H241L245 104 226 90H180Q169 90 169 79Z" fill="#f0bdcc"/>
    ${label(101,45,"TAK")}${label(216,72,"NIE")}
    ${motion("speech-first",'<path d="m72 48 58-19" class="board-mini-chalk" stroke="#a6355d" pathLength="1"/>')}
    ${motion("speech-second",'<path d="m188 75 55-17" class="board-mini-chalk" stroke="#a6355d" pathLength="1"/>')}
    ${motion("point",emoji(273,40,"😶",25))}
  `),
  "board-skladana-historyjka":scene("story",`
    <g transform="rotate(-12 105 60)">${paper(63,25,84,66)}<path class="board-mini-grid" d="M74 43h57m-57 12h51m-51 12h56"/></g>
    ${motion("story-page",`<g transform="rotate(9 181 62)">${paper(119,24,112,78)}
      <path class="board-mini-grid" d="M131 42h78m-78 12h61m-61 12h84m-84 12h54"/>
      ${motion("story-fold",'<path d="M119 62H231L175 97Z" fill="#dbb88d" stroke="#a68974"/>')}
    </g>`)}
    ${motion("point",emoji(260,69,"✉️",29))}
  `),
  "board-znikajace-biurko":scene("desk",`
    <path d="M69 27H251L279 107H41Z" class="board-mini-table"/>
    <path d="M77 46H242M65 70H254M55 92H265" stroke="#e9b8884a" stroke-width="2"/>
    ${emoji(104,52,"📒")}${emoji(159,52,"🎧")}${emoji(217,51,"🔑")}
    ${emoji(103,91,"🎲")}${emoji(215,92,"🍎")}
    <ellipse cx="157" cy="83" rx="19" ry="14" fill="none" stroke="#ffedb3" stroke-width="2" stroke-dasharray="3 4"/>
    ${motion("desk-missing",emoji(158,90,"✏️"))}
    ${motion("desk-curtain",'<path d="M40 11H280V111H40Z" fill="#5c345a" stroke="#ddb7bc" stroke-width="3"/><path d="M70 11v100m38-100v100m42-100v100m42-100v100m38-100v100" stroke="#ad7c995e" stroke-width="4"/>')}
    ${motion("point",label(276,58,"?"))}
  `),
  "board-weze-drabiny":scene("snakes",`
    <g transform="rotate(-5 157 63)">
      <rect x="94" y="13" width="133" height="103" rx="9" fill="#c6dca5" stroke="#ecf1cd" stroke-width="2"/>
      <path d="M94 39H227M94 64H227M94 90H227M127 13v103m33-103v103m34-103v103" stroke="#89a771" fill="none"/>
      <path class="board-mini-track" d="M195 31C234 47 175 66 212 98" stroke="#aa445f" stroke-width="10"/>
      <path d="m107 96 53-61m-43 68 53-61m-56 46 11 8m-3-17 11 8m-3-17 11 8m-3-17 11 8m-3-17 11 8m-3-17 11 8" class="board-mini-chalk" stroke="#4b7953"/>
      ${motion("snake-token",'<circle cx="110" cy="99" r="8" fill="#50c5d6" stroke="#28546b" stroke-width="2"/>')}
    </g>${motion("dice",emoji(260,90,"🎲",29))}
  `),
};

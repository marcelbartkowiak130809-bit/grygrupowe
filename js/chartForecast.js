import { chartForecastData } from "./chartForecastData.js?v=20261210-8";

export const chartForecastMode = "dorysuj-wykres";
export const chartForecastDefaults = { rounds:5, chartTime:45 };
export const chartRoundOptions = [3,5,7];
export const chartTimeOptions = [30,45,60];
const charts = new Map(chartForecastData.map(chart => [chart.id,chart]));
const drawableCharts = chartForecastData.filter(chart=>!chart.retired);
const monthLabels = /^(sty|lut|mar|kwi|maj|cze|lip|sie|wrz|paź|lis|gru)\b/u;
const paceOf = chart => chart.pace || (monthLabels.test(chart.labels[0]) ? "month" : "year");

export function chartForecastSettings(raw = {}) {
  const rounds = Number(raw.rounds), chartTime = Number(raw.chartTime);
  return {
    rounds:chartRoundOptions.includes(rounds) ? rounds : chartForecastDefaults.rounds,
    chartTime:chartTimeOptions.includes(chartTime) ? chartTime : chartForecastDefaults.chartTime,
  };
}

export const currentForecastChart = game => charts.get(game.chartIds?.[game.round-1]);
export const forecastPlayers = (game, roomPlayers) => game.players.filter(uid => roomPlayers.includes(uid));

export function chartForecastSeen(game, previous) {
  const history=Array.isArray(previous) ? previous : [];
  const shown=Array.isArray(game?.chartIds) ? game.chartIds.slice(0,game.round).reverse() : [];
  return [...new Set([...shown,...history].filter(id=>charts.has(id)))];
}

export function createChartForecastGame(players, settings, now) {
  const {rounds,chartTime}=chartForecastSettings(settings);
  const history=chartForecastSeen(null,settings?.chartSeen);
  const seen=new Set(history);
  const recent=new Set(history.slice(0,14));
  const available=[...drawableCharts];
  const chartIds=[];
  let lastPace=charts.has(history[0]) ? paceOf(charts.get(history[0])) : "";
  const topics=new Set(history.slice(0,3).map(id=>charts.get(id).topic).filter(Boolean));
  while (chartIds.length<rounds && available.length) {
    const fresh=available.filter(chart=>!seen.has(chart.id));
    const older=available.filter(chart=>!recent.has(chart.id));
    const pool=fresh.length ? fresh : older.length ? older : available;
    const variedTopics=pool.filter(chart=>!topics.has(chart.topic));
    const choices=variedTopics.length ? variedTopics : pool;
    const availablePaces=[...new Set(choices.map(paceOf))];
    const alternative=availablePaces.filter(pace=>pace!==lastPace);
    const paces=alternative.length ? alternative : availablePaces;
    const paceIndex=Math.floor(Math.random()*paces.length);
    const group=choices.filter(chart=>paceOf(chart)===paces[paceIndex]);
    const chart=group[Math.floor(Math.random()*group.length)];
    chartIds.push(chart.id);
    if (chart.topic) topics.add(chart.topic);
    lastPace=paceOf(chart);
    available.splice(available.indexOf(chart),1);
  }
  return {
    mode:chartForecastMode, phase:"chart-draw", players:[...new Set(players)], round:1, chartTime,
    chartIds, phaseEndsAt:now+chartTime*1000, forecasts:{},
    chartRounds:[], scores:Object.fromEntries(players.map(uid=>[uid,0])),
  };
}

const clamp = (value,min,max) => Math.max(min,Math.min(max,value));
const rounded = (value,places) => Math.round(value*10**places)/10**places;
const validForecast = (forecast, count, [min,max]) =>
  Array.isArray(forecast) && forecast.length===count &&
  Array.from(forecast).every(value=>Number.isFinite(value) && value>=min && value<=max);

export function chartForecastRanking(game, players = game.players) {
  return players.filter(uid=>game.chartRounds?.some(round=>Array.isArray(round.rows?.[uid]?.forecast)))
    .sort((a,b)=>(game.scores[b]||0)-(game.scores[a]||0));
}

export function scoreChartForecast(chart, forecast) {
  const actual=chart.values.slice(chart.cut+1);
  if (!validForecast(forecast,actual.length,chart.scale)) {
    return { accuracy:0, miss:null };
  }
  const miss=actual.reduce((sum,value,index)=>sum+Math.abs(value-forecast[index]),0)/actual.length;
  const accuracy=100*clamp(1-miss/((chart.scale[1]-chart.scale[0])*.4),0,1);
  return { accuracy:rounded(accuracy,1), miss:rounded(miss,3) };
}

function revealForecasts(game, now) {
  const chart=currentForecastChart(game);
  const rows=Object.fromEntries(game.players.map(uid=>{
    const forecast=game.forecasts?.[uid], score=scoreChartForecast(chart,forecast);
    return [uid,{...score, ...(score.miss!==null?{forecast}:{})}];
  }));
  const previous=Array.isArray(game.chartRounds)?game.chartRounds:[];
  game.chartRounds=[...previous,{chartId:chart.id,rows}];
  game.scores=Object.fromEntries(game.players.map(uid=>[
    uid,rounded(game.chartRounds.reduce((sum,round)=>sum+(round.rows?.[uid]?.accuracy||0),0)/game.chartRounds.length,1),
  ]));
  game.phase="chart-reveal";
  game.phaseEndsAt=now+18_000;
}

export function applyChartForecastAction(game, uid, action, payload, roomPlayers, now) {
  const active=forecastPlayers(game,roomPlayers);
  if (!active.includes(uid)) return "Nie bierzesz udziału w tej partii.";
  if (action==="submit") {
    if(game.phase!=="chart-draw" || now>=game.phaseEndsAt) return "Czas na prognozę już minął.";
    game.forecasts ||= {};
    if(Object.hasOwn(game.forecasts,uid)) return "Twoja prognoza jest już zapisana.";
    const chart=currentForecastChart(game);
    const count=chart.values.length-chart.cut-1;
    if (!validForecast(payload,count,chart.scale)) {
      return "Dorysuj wykres do końca osi.";
    }
    game.forecasts[uid]=payload.map(value=>rounded(value,4));
    if(active.every(player=>Object.hasOwn(game.forecasts,player))) revealForecasts(game,now);
    return;
  }
  if (action==="timeout") {
    if(game.phase==="chart-draw" && (now>=game.phaseEndsAt || active.every(player=>Object.hasOwn(game.forecasts||{},player)))) {
      revealForecasts(game,now);
    }
    return;
  }
  if (action!=="next" || game.phase!=="chart-reveal") return "Ta runda już się zmieniła.";
  if(game.round>=game.chartIds.length) {
    game.chartRanking=chartForecastRanking(game,active);
    const best=game.scores[game.chartRanking[0]];
    game.winners=game.chartRanking.filter(id=>game.scores[id]===best);
    game.finished=true;
    game.phase="result";
    game.phaseEndsAt=0;
    return;
  }
  game.round+=1;
  game.forecasts={};
  game.phase="chart-draw";
  game.phaseEndsAt=now+game.chartTime*1000;
}

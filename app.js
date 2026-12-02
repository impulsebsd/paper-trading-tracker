(function(){
"use strict";
var TZ="America/Phoenix",DATA=null,UID=0;
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]});}
function n(x,d){if(x==null||isNaN(x))return "\u2013";return Number(x).toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d});}
function px(x){if(x==null||isNaN(x))return "\u2013";var a=Math.abs(x);var d=a>=100?2:a>=10?3:a>=1?4:a>=0.01?5:8;return Number(x).toLocaleString("en-US",{maximumFractionDigits:d});}
function q(x){if(x==null||isNaN(x))return "\u2013";return Number(x).toLocaleString("en-US",{maximumFractionDigits:4});}
function usd(x,d){if(x==null||isNaN(x))return "\u2013";d=d==null?2:d;return (x<0?"-":"")+"$"+n(Math.abs(x),d);}
function sgn(x,d){if(x==null||isNaN(x))return "\u2013";d=d==null?2:d;return (x>0?"+":x<0?"-":"")+"$"+n(Math.abs(x),d);}
function cls(x){return x>0?"up":x<0?"dn":"flat";}
function pct(x){if(x==null||isNaN(x))return "\u2013";return (x>0?"+":"")+n(x,2)+"%";}
var F=new Intl.DateTimeFormat("en-US",{timeZone:TZ,month:"short",day:"numeric",hour:"numeric",minute:"2-digit"});
var FD=new Intl.DateTimeFormat("en-US",{timeZone:TZ,month:"short",day:"numeric",year:"numeric"});
var FT=new Intl.DateTimeFormat("en-US",{timeZone:TZ,hour:"numeric",minute:"2-digit"});
function when(s){if(!s)return "\u2013";var d=new Date(s);return isNaN(d)?"\u2013":F.format(d);}
function day(s){if(!s)return "\u2013";var d=new Date(String(s).length<=10?s+"T12:00:00-07:00":s);return isNaN(d)?"\u2013":FD.format(d);}
function whenFull(s){var d=new Date(s);return isNaN(d)?"\u2013":FD.format(d)+", "+FT.format(d);}
function ago(s){var d=new Date(s);if(isNaN(d))return "";var m=Math.round((Date.now()-d)/60000);if(m<1)return "just now";if(m<60)return m+" min ago";var h=Math.floor(m/60);if(h<48)return h+" h "+(m%60)+" min ago";return Math.floor(h/24)+" days ago";}
function reason(r){return r?String(r).replace(/_/g," "):"\u2013";}
function statusLabel(t){return t.status==="running"?"Running":t.status==="finished"?"Finished":"Not started yet";}
function metric(l,v,c){return '<div class="metric"><div class="l">'+l+'</div><div class="v '+(c||"")+'">'+v+'</div></div>';}
function chart(h){
  if(!h||h.length<2)return '<div class="empty">The equity chart appears once there is more than one data point.</div>';
  var id="g"+(++UID),W=600,H=150,p=6,xs=h.map(function(r){return new Date(r[0]).getTime()}),ys=h.map(function(r){return r[1]});
  var x0=Math.min.apply(null,xs),x1=Math.max.apply(null,xs),y0=Math.min.apply(null,ys),y1=Math.max.apply(null,ys);
  if(y1-y0<1e-9){y0-=1;y1+=1;} if(x1===x0)x1=x0+1;
  var P=h.map(function(r,i){return [p+(xs[i]-x0)/(x1-x0)*(W-2*p),H-p-(ys[i]-y0)/(y1-y0)*(H-2*p)];});
  var pts=P.map(function(a){return a[0].toFixed(1)+","+a[1].toFixed(1)}).join(" ");var last=P[P.length-1];
  return '<svg class="chart" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" role="img" aria-label="Equity over time"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34f5ff" stop-opacity=".35"/><stop offset="1" stop-color="#34f5ff" stop-opacity="0"/></linearGradient></defs><polygon points="'+P[0][0].toFixed(1)+','+H+' '+pts+' '+last[0].toFixed(1)+','+H+'" fill="url(#'+id+')"/><polyline fill="none" stroke="#34f5ff" stroke-width="2.4" vector-effect="non-scaling-stroke" stroke-linejoin="round" points="'+pts+'"/><circle cx="'+last[0].toFixed(1)+'" cy="'+last[1].toFixed(1)+'" r="4" fill="#34f5ff"/></svg>'+
   '<div class="axis"><span>'+esc(when(h[0][0]))+'</span><span>low '+usd(y0,0)+' &middot; high '+usd(y1,0)+'</span><span>'+esc(when(h[h.length-1][0]))+'</span></div>';
}
function posTable(ps,showTest){
  if(!ps.length)return '<div class="empty">No open positions.</div>';
  var rows=ps.map(function(p){
    var stop=p.stop!=null?px(p.stop)+(p.trail_atr?' <span class="mut">('+n(p.trail_atr,0)+'x ATR trail)</span>':''):'\u2013';
    var size=p.contracts!=null?n(p.contracts,0)+' ct <span class="mut">('+q(p.size_units)+' '+esc(p.coin)+')</span>':q(p.size_units)+' '+esc(p.coin);
    return '<tr>'+(showTest?'<td>'+esc(p._test)+'</td>':'')+'<td><b>'+esc(p.coin)+'</b></td><td class="side '+esc(p.side)+'">'+esc((p.side||"").toUpperCase())+'</td><td>'+px(p.entry)+'</td><td>'+px(p.last)+'</td><td>'+stop+'</td><td>'+(p.target!=null?px(p.target):(p.trail_atr?'trail':'none'))+'</td><td>'+size+'</td><td>'+usd(p.notional,0)+'</td><td class="'+cls(p.unrealized)+'">'+sgn(p.unrealized)+'</td><td>'+esc(when(p.entry_time))+'</td></tr>';
  }).join("");
  return '<div class="tw"><table><thead><tr>'+(showTest?'<th>Test</th>':'')+'<th>Coin</th><th>Side</th><th>Entry</th><th>Last</th><th>Stop</th><th>Target</th><th>Size</th><th>Value</th><th>Unrealized</th><th>Opened</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
}
function closedTable(cs,note){
  if(!cs||!cs.length)return '<div class="empty">'+(note||"No closed trades yet.")+'</div>';
  var rows=cs.map(function(c){
    return '<tr><td><b>'+esc(c.coin)+'</b></td><td class="side '+esc(c.side)+'">'+esc((c.side||"").toUpperCase())+'</td><td>'+px(c.entry)+'</td><td>'+px(c.exit)+'</td><td class="'+cls(c.pnl)+'">'+sgn(c.pnl)+'</td><td>'+esc(reason(c.reason))+'</td><td>'+esc(when(c.exit_time))+'</td></tr>';
  }).join("");
  return '<div class="tw"><table><thead><tr><th>Coin</th><th>Side</th><th>Entry</th><th>Exit</th><th>Net P&amp;L</th><th>Why closed</th><th>Closed</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
}
function accTable(as){
  if(!as||!as.length)return "";
  return '<div class="tw"><table style="min-width:420px"><thead><tr><th>Account</th><th>Start</th><th>Equity</th><th>P&amp;L</th><th>Note</th></tr></thead><tbody>'+as.map(function(a){return '<tr><td><b>'+esc(a.coin)+'</b></td><td>'+usd(a.start,0)+'</td><td>'+usd(a.equity)+'</td><td class="'+cls(a.pnl)+'">'+sgn(a.pnl)+'</td><td>'+esc(a.note||"")+'</td></tr>';}).join("")+'</tbody></table></div>';
}
function watchTable(ws){
  if(!ws||!ws.length)return "";
  var rows=ws.map(function(w){return '<tr><td><b>'+esc(w.coin)+'</b></td><td>'+px(w.price)+'</td><td>'+(w.daily_ema50!=null?px(w.daily_ema50):(w.sma200!=null?px(w.sma200)+' <span class="mut">(200d)</span>':'\u2013'))+'</td><td class="'+(w.above_daily_ema50?'up':'dn')+'">'+(w.above_daily_ema50?'above':'below')+'</td><td>'+esc(w.regime||"\u2013")+'</td></tr>';}).join("");
  return '<div class="minisec">Market read (why it is or is not trading)</div><div class="tw"><table style="min-width:420px"><thead><tr><th>Coin</th><th>Price</th><th>Trend line</th><th>vs line</th><th>Regime</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
}
function rulesBlock(r){return '<details><summary>Strategy rules in plain English</summary><ul>'+(r||[]).map(function(x){return '<li>'+esc(x)+'</li>'}).join("")+'</ul></details>';}

/* ---------- Crypto ---------- */
function tcardSmall(t){
  var p=t.pnl||0,badge=t.status==="running"?"LIVE":t.status==="finished"?"DONE":"SOON";
  return '<a class="tcard" href="#crypto/'+esc(t.id)+'"><div class="tc-top"><span class="tc-name">'+esc(t.name)+'</span><span class="pill '+esc(t.status)+'">'+badge+'</span></div><div class="tc-eq">'+(t.equity!=null?usd(t.equity,0):"\u2013")+'</div><div class="tc-sub '+cls(p)+'">'+(t.status==="not_started"?"not started":sgn(p)+" ("+pct(t.pnl_pct)+")")+'</div><div class="tc-meta">'+(t.positions||[]).length+' open &middot; '+(t.closed_trades||0)+' closed</div></a>';
}
function testCard(t){
  var h='<article class="test" id="t-'+esc(t.id)+'"><div class="test-head"><div><h3>'+esc(t.name)+'</h3><div class="short">'+esc(t.short)+'</div></div><span class="pill '+esc(t.status)+'">'+statusLabel(t)+'</span></div>';
  if(t.status==="not_started"){h+='<p class="empty">This test has not started yet. It will appear here automatically once it begins.</p>';}
  else{
    h+='<div class="metrics">'+metric("Start",usd(t.start_balance,0))+metric("Equity",usd(t.equity))+metric("P&amp;L",sgn(t.pnl)+" ("+pct(t.pnl_pct)+")",cls(t.pnl))+metric("Realized",sgn(t.realized),cls(t.realized))+metric("Unrealized",sgn(t.unrealized),cls(t.unrealized))+metric("Closed trades",t.closed_trades+(t.win_rate!=null?" ("+n(t.win_rate,0)+"% won)":""))+metric("Fees",usd(t.fees))+metric(t.status==="finished"?"Ended":"Ends",esc(when(t.end_time)))+'</div>';
    h+='<div class="mut sm">Started '+esc(whenFull(t.start_time))+'</div>'+chart(t.history);
    if(t.portfolio_note)h+='<div class="note">'+esc(t.portfolio_note)+'</div>';
    h+='<div class="minisec">Open positions ('+t.positions.length+')</div>'+posTable(t.positions,false)+accTable(t.accounts)+watchTable(t.watch)+'<div class="minisec">Recent closed trades</div>'+closedTable(t.closed);
  }
  return h+rulesBlock(t.rules)+'</article>';
}
function viewCrypto(d){
  var s=d.summary,all=[];
  d.tests.forEach(function(t){t.positions.forEach(function(p){var o=Object.assign({},p);o._test=t.name;all.push(o);});});
  var groups={},order=[];d.tests.forEach(function(t){if(!groups[t.group]){groups[t.group]=[];order.push(t.group);}groups[t.group].push(t);});
  return '<div class="kpis"><div class="kpi"><label>Paper tests</label><b>'+s.tests_running+' running'+(s.tests_finished?' <span class="mut" style="font-size:14px;font-weight:600">+ '+s.tests_finished+' done</span>':'')+'</b></div><div class="kpi"><label>Open positions</label><b>'+s.open_positions+'</b></div><div class="kpi"><label>Paper equity</label><b>'+usd(s.paper_equity,0)+'</b></div><div class="kpi"><label>Paper P&amp;L</label><b class="'+cls(s.paper_pnl)+'">'+sgn(s.paper_pnl)+'</b></div></div>'+
   '<div class="card"><div class="ch"><h2>All open crypto positions</h2></div>'+posTable(all,true)+'</div>'+
   '<div class="sect">All crypto paper tests</div><div class="tcards">'+d.tests.map(tcardSmall).join("")+'</div>'+
   order.map(function(g){return '<div class="sect">'+esc(g)+'</div>'+groups[g].map(testCard).join("");}).join("");
}

/* ---------- Stonks ---------- */
function stonksTrack(t){
  var h='<article class="test" id="t-stonks-'+esc(t.id)+'"><div class="test-head"><div><h3>'+esc(t.name)+'</h3><div class="short">'+esc(t.short||"5-minute breakout day trading, 10 liquid US stocks and ETFs")+'</div></div><span class="pill running">Running</span></div>';
  h+='<div class="metrics">'+metric("Start",usd(t.start,0))+metric("Equity",usd(t.equity))+metric("P&amp;L",sgn(t.pnl)+" ("+pct(t.pnl_pct)+")",cls(t.pnl))+metric("Closed trades",t.trades+(t.win_rate!=null?" ("+n(t.win_rate,0)+"% won)":""))+metric("Profit factor",t.profit_factor==null?"\u2013":n(t.profit_factor,2))+metric("Max drawdown",pct(t.max_dd_pct),cls(t.max_dd_pct))+'</div>'+chart(t.history);
  h+='<div class="minisec">Open positions (0)</div><div class="empty">Flat. Day-trading positions are always closed by the bell, so nothing is held overnight. Results post after the close (about 2:15 PM Arizona time).</div>';
  h+='<div class="minisec">Recent closed trades</div>';
  if(!t.closed.length)h+='<div class="empty">No closed trades yet.</div>';
  else h+='<div class="tw"><table><thead><tr><th>Ticker</th><th>Side</th><th>Entry</th><th>Exit</th><th>Shares</th><th>Net P&amp;L</th><th>R</th><th>Why</th><th>Closed</th></tr></thead><tbody>'+t.closed.map(function(c){return '<tr><td><b>'+esc(c.coin)+'</b></td><td class="side '+esc(c.side)+'">'+esc((c.side||"").toUpperCase())+'</td><td>'+px(c.entry)+'</td><td>'+px(c.exit)+'</td><td>'+n(c.shares,0)+'</td><td class="'+cls(c.pnl)+'">'+sgn(c.pnl)+'</td><td>'+n(c.r,2)+'</td><td>'+esc(reason(c.reason))+'</td><td>'+esc(when(c.exit_time))+'</td></tr>';}).join("")+'</tbody></table></div>';
  return h+rulesBlock(t.rules)+'</article>';
}
function viewStonks(d){
  var s=d.stonks;if(!s)return '<div class="card"><p class="empty">Stonks data is not available right now.</p></div>';
  var eq=0,st=0,tr=0;s.tracks.forEach(function(t){eq+=t.equity;st+=t.start;tr+=t.trades;});
  return '<div class="kpis"><div class="kpi"><label>Paper tracks</label><b>'+s.tracks.length+' running</b></div><div class="kpi"><label>Total paper equity</label><b>'+usd(eq,0)+'</b></div><div class="kpi"><label>Total P&amp;L</label><b class="'+cls(eq-st)+'">'+sgn(eq-st)+'</b></div><div class="kpi"><label>Closed trades</label><b>'+tr+'</b></div></div>'+
   '<div class="card"><div class="ch"><h2>Stock day-trading paper test</h2><span class="mut sm">'+esc(day(s.start))+' &rarr; '+esc(day(s.end))+'</span></div><p class="mut sm">' + s.tracks.length + ' parallel $25,000 paper tracks. Fills use modeled slippage and fees. Universe:</p><div class="chips">'+s.universe.map(function(u){return '<span class="chip">'+esc(u)+'</span>';}).join("")+'</div></div>'+
   s.tracks.map(stonksTrack).join("");
}

/* ---------- Options ---------- */
function viewOptions(d){
  var o=d.options;if(!o)return '<div class="card"><p class="empty">Options data is not available right now.</p></div>';
  var live=o.status==="running";
  var h='<div class="card"><div class="ch"><h2>Options paper test: long calls with capped risk</h2><span class="pill '+(live?"running":"setup")+'">'+(live?"Running":"Setting up")+'</span></div><p class="mut sm">Long calls and call debit spreads only, so the most you can lose is the premium paid. $10,000 paper account, 2% risk per trade. Setups: discount calls (quality names 25%+ off their 52-week high), RSI(2) oversold calls, and SPY/QQQ bull call spreads. '+(live?"":"Waiting for the first paper trades; this page fills in automatically.")+'</p></div>';
  if(o.rules&&o.rules.length)h+=rulesBlock(o.rules);
  if(live){
    h+='<div class="kpis"><div class="kpi"><label>Paper equity</label><b>'+usd(o.equity,0)+'</b></div><div class="kpi"><label>P&amp;L</label><b class="'+cls(o.pnl)+'">'+sgn(o.pnl)+'</b></div><div class="kpi"><label>Open positions</label><b>'+o.positions.length+'</b></div><div class="kpi"><label>Closed trades</label><b>'+o.closed.length+'</b></div></div>';
    h+='<div class="card"><div class="ch"><h2>Open positions</h2><span class="mut sm">marked to the bid after each close</span></div>';
    h+=o.positions.length?'<div class="tw"><table><thead><tr><th>Ticker</th><th>Strategy</th><th>Contract</th><th>Qty</th><th>Paid / contract</th><th>Max loss</th><th>Value now</th><th>P&amp;L</th><th>Days</th><th>Opened</th></tr></thead><tbody>'+o.positions.map(function(p){return '<tr><td><b>'+esc(p.ticker)+'</b></td><td>'+esc(p.scenario)+'</td><td>'+esc(p.contract)+'</td><td>'+n(p.qty,0)+'</td><td>'+usd(p.entry_debit,2)+'</td><td>'+usd(p.max_loss)+'</td><td>'+usd(p.mark_value)+'</td><td class="'+cls(p.pnl)+'">'+sgn(p.pnl)+'</td><td>'+n(p.days_held,0)+'</td><td>'+esc(day(p.entry_date))+'</td></tr>';}).join("")+'</tbody></table></div>':'<div class="empty">No open positions.</div>';
    h+='</div>'+(o.history&&o.history.length>1?'<div class="card"><div class="ch"><h2>Equity</h2></div>'+chart(o.history)+'</div>':'');
    h+='<div class="card"><div class="ch"><h2>Recent closed trades</h2></div>';
    h+=o.closed.length?'<div class="tw"><table><thead><tr><th>Ticker</th><th>Strategy</th><th>Contract</th><th>Qty</th><th>Net P&amp;L</th><th>Return</th><th>Why</th><th>Closed</th></tr></thead><tbody>'+o.closed.map(function(c){return '<tr><td><b>'+esc(c.ticker)+'</b></td><td>'+esc(c.scenario)+'</td><td>'+esc(c.contract)+'</td><td>'+n(c.qty,0)+'</td><td class="'+cls(c.pnl)+'">'+sgn(c.pnl)+'</td><td class="'+cls(c.ret_pct)+'">'+pct(c.ret_pct)+'</td><td>'+esc(reason(c.reason))+'</td><td>'+esc(day(c.exit_date))+'</td></tr>';}).join("")+'</tbody></table></div>':'<div class="empty">No closed trades yet.</div>';
    h+='</div>';
  }
  h+='<div class="card"><div class="ch"><h2>Strategies being tested</h2><span class="mut sm">PAPER opens paper trades; SHADOW is only logged</span></div><div class="tw"><table style="min-width:640px"><thead><tr><th>Strategy</th><th>Mode</th><th>Days to expiry</th><th>Delta</th><th>Take profit</th><th>Stop</th><th>Backtest trades</th><th>Win rate</th><th>Profit factor</th><th>Return</th><th>Worst drop</th></tr></thead><tbody>'+(o.scenarios||[]).map(function(s){return '<tr><td>'+esc(s.name)+'</td><td><span class="pill '+esc(s.mode)+'">'+esc(s.mode.toUpperCase())+'</span></td><td>'+n(s.dte,0)+'</td><td>'+n(s.delta,2)+'</td><td>'+(s.tp!=null?"+"+n(s.tp*100,0)+"%":"\u2013")+'</td><td>'+(s.sl!=null?"-"+n(s.sl*100,0)+"%":"\u2013")+'</td><td>'+n(s.oos_trades,0)+'</td><td>'+(s.oos_win_rate!=null?n(s.oos_win_rate,0)+"%":"\u2013")+'</td><td>'+n(s.oos_pf,2)+'</td><td class="'+cls(s.oos_ret_pct)+'">'+(s.oos_ret_pct!=null?pct(s.oos_ret_pct).replace(".00",""):"\u2013")+'</td><td class="dn">'+(s.oos_dd_pct!=null?n(s.oos_dd_pct,0)+"%":"\u2013")+'</td></tr>';}).join("")+'</tbody></table></div><p class="mut sm" style="margin-top:8px">Backtest columns are the out-of-sample years (2022 onward). '+esc(o.note||"")+'</p></div>';
  if(o.candidates&&o.candidates.length){
    h+='<div class="card"><div class="ch"><h2>Cheap-call watchlist (latest scan)</h2></div><div class="tw"><table><thead><tr><th>Ticker</th><th>Stock price</th><th>Strike</th><th>Expiry</th><th>Ask</th><th>Break-even</th><th>Max loss / contract</th></tr></thead><tbody>'+o.candidates.map(function(c){return '<tr><td><b>'+esc(c.ticker)+'</b></td><td>'+px(c.price)+'</td><td>'+px(c.strike)+'</td><td>'+esc(day(c.expiry))+'</td><td>'+usd(c.ask,2)+'</td><td>'+px(c.breakeven)+'</td><td>'+usd(c.max_loss,0)+'</td></tr>';}).join("")+'</tbody></table></div></div>';
  }
  return h;
}

/* ---------- shell ---------- */
var TABS=["crypto","stonks","options"];
function route(){
  var parts=(location.hash||"#crypto").slice(1).split("/"),tab=TABS.indexOf(parts[0])>=0?parts[0]:"crypto";
  TABS.forEach(function(t){
    document.getElementById("view-"+t).hidden=t!==tab;
    var a=document.getElementById("tab-"+t);a.classList.toggle("on",t===tab);a.setAttribute("aria-selected",t===tab?"true":"false");
  });
  if(parts[1]){var el=document.getElementById("t-"+parts[1]);if(el)setTimeout(function(){el.scrollIntoView({behavior:"smooth",block:"start"});},50);}
  else if(window.__tabChanged){window.scrollTo(0,0);}
  window.__tabChanged=true;
}
function render(d){
  DATA=d;var mins=(Date.now()-new Date(d.generated_at))/60000;
  document.getElementById("stamp").innerHTML='Last updated <b>'+esc(whenFull(d.generated_at))+' Arizona time</b> ('+esc(ago(d.generated_at))+')'+(mins>240?' <span class="stale">&middot; no new changes lately</span>':'');
  document.getElementById("n-crypto").textContent=d.tests.length;
  document.getElementById("n-stonks").textContent=d.stonks?d.stonks.tracks.length:"";
  document.getElementById("n-options").textContent=d.options?(d.options.status==="running"?d.options.positions.length+" open":"soon"):"";
  document.getElementById("view-crypto").innerHTML=viewCrypto(d);
  document.getElementById("view-stonks").innerHTML=viewStonks(d);
  document.getElementById("view-options").innerHTML=viewOptions(d);
  route();
}
function load(){
  fetch("data.json?_="+Date.now(),{cache:"no-store"}).then(function(r){if(!r.ok)throw new Error("HTTP "+r.status);return r.json();}).then(render).catch(function(e){
    document.getElementById("stamp").textContent="Could not load data right now ("+e.message+"). Retrying\u2026";});
}
window.addEventListener("hashchange",route);
load();setInterval(load,180000);
})();

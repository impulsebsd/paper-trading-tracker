(function(){
"use strict";
var TZ="America/Phoenix";
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]});}
function n(x,d){if(x==null||isNaN(x))return "\u2013";return Number(x).toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d});}
function px(x){if(x==null||isNaN(x))return "\u2013";var a=Math.abs(x);var d=a>=1000?2:a>=100?2:a>=10?3:a>=1?4:a>=0.01?5:8;return Number(x).toLocaleString("en-US",{minimumFractionDigits:0,maximumFractionDigits:d});}
function usd(x,d){if(x==null||isNaN(x))return "\u2013";d=d==null?2:d;return (x<0?"-":"")+"$"+n(Math.abs(x),d);}
function sgn(x,d){if(x==null||isNaN(x))return "\u2013";d=d==null?2:d;return (x>0?"+":x<0?"-":"")+"$"+n(Math.abs(x),d);}
function cls(x){return x>0?"pos":x<0?"neg":"mut";}
function pct(x){if(x==null||isNaN(x))return "\u2013";return (x>0?"+":"")+n(x,2)+"%";}
var F=new Intl.DateTimeFormat("en-US",{timeZone:TZ,month:"short",day:"numeric",hour:"numeric",minute:"2-digit"});
var FD=new Intl.DateTimeFormat("en-US",{timeZone:TZ,month:"short",day:"numeric",year:"numeric"});
function when(s){if(!s)return "\u2013";var d=new Date(s);return isNaN(d)?"\u2013":F.format(d);}
function whenFull(s){if(!s)return "\u2013";var d=new Date(s);return isNaN(d)?"\u2013":FD.format(d)+", "+new Intl.DateTimeFormat("en-US",{timeZone:TZ,hour:"numeric",minute:"2-digit"}).format(d);}
function ago(s){var d=new Date(s);if(isNaN(d))return "";var m=Math.round((Date.now()-d)/60000);if(m<1)return "just now";if(m<60)return m+" min ago";var h=Math.floor(m/60);if(h<48)return h+" h "+(m%60)+" min ago";return Math.floor(h/24)+" days ago";}
function q(x){if(x==null||isNaN(x))return "\u2013";return Number(x).toLocaleString("en-US",{maximumFractionDigits:4});}
function reason(r){if(!r)return "\u2013";return String(r).replace(/_/g," ");}
function statusLabel(t){return t.status==="running"?"Running":t.status==="finished"?"Finished":"Not started yet";}

function chart(h){
  if(!h||h.length<2)return '<div class="empty">Equity chart appears once there is more than one data point.</div>';
  var W=600,H=90,p=4,xs=h.map(function(r){return new Date(r[0]).getTime()}),ys=h.map(function(r){return r[1]});
  var x0=Math.min.apply(null,xs),x1=Math.max.apply(null,xs),y0=Math.min.apply(null,ys),y1=Math.max.apply(null,ys);
  if(y1-y0<1e-9){y0-=1;y1+=1;} if(x1===x0)x1=x0+1;
  var pts=h.map(function(r,i){return (p+(xs[i]-x0)/(x1-x0)*(W-2*p)).toFixed(1)+","+(H-p-(ys[i]-y0)/(y1-y0)*(H-2*p)).toFixed(1)}).join(" ");
  var up=ys[ys.length-1]>=ys[0];var col=up?"#3fb950":"#f85149";
  var base=h[0][1];var by=(H-p-(base-y0)/(y1-y0)*(H-2*p)).toFixed(1);
  return '<svg class="chart" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" role="img" aria-label="Equity over time"><line x1="0" x2="'+W+'" y1="'+by+'" y2="'+by+'" stroke="#2a323d" stroke-dasharray="4 4"/><polyline fill="none" stroke="'+col+'" stroke-width="2" vector-effect="non-scaling-stroke" points="'+pts+'"/></svg>'+
   '<div class="mut" style="font-size:11px;display:flex;justify-content:space-between"><span>'+esc(when(h[0][0]))+'</span><span>low '+usd(y0,0)+' &middot; high '+usd(y1,0)+'</span><span>'+esc(when(h[h.length-1][0]))+'</span></div>';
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
function closedTable(cs){
  if(!cs.length)return '<div class="empty">No closed trades yet.</div>';
  var rows=cs.map(function(c){
    return '<tr><td><b>'+esc(c.coin)+'</b></td><td class="side '+esc(c.side)+'">'+esc((c.side||"").toUpperCase())+'</td><td>'+px(c.entry)+'</td><td>'+px(c.exit)+'</td><td class="'+cls(c.pnl)+'">'+sgn(c.pnl)+'</td><td>'+esc(reason(c.reason))+'</td><td>'+esc(when(c.exit_time))+'</td></tr>';
  }).join("");
  return '<div class="tw"><table><thead><tr><th>Coin</th><th>Side</th><th>Entry</th><th>Exit</th><th>Net P&amp;L</th><th>Why closed</th><th>Closed</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
}
function accTable(as){
  if(!as.length)return "";
  var rows=as.map(function(a){return '<tr><td><b>'+esc(a.coin)+'</b></td><td>'+usd(a.start,0)+'</td><td>'+usd(a.equity)+'</td><td class="'+cls(a.pnl)+'">'+sgn(a.pnl)+'</td><td>'+esc(a.note||"")+'</td></tr>';}).join("");
  return '<div class="tw"><table style="min-width:420px"><thead><tr><th>Account</th><th>Start</th><th>Equity</th><th>P&amp;L</th><th>Note</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
}
function watchTable(ws){
  if(!ws||!ws.length)return "";
  var rows=ws.map(function(w){return '<tr><td><b>'+esc(w.coin)+'</b></td><td>'+px(w.price)+'</td><td>'+(w.daily_ema50!=null?px(w.daily_ema50):(w.sma200!=null?px(w.sma200)+' <span class="mut">(200d)</span>':'\u2013'))+'</td><td class="'+(w.above_daily_ema50?'pos':'neg')+'">'+(w.above_daily_ema50?'above':'below')+'</td><td>'+esc(w.regime||"\u2013")+'</td></tr>';}).join("");
  return '<div class="sec">Market read (why it is or is not trading)</div><div class="tw"><table style="min-width:420px"><thead><tr><th>Coin</th><th>Price</th><th>Trend line</th><th>vs line</th><th>Regime</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
}
function metric(l,v,c){return '<div class="metric"><div class="l">'+l+'</div><div class="v '+(c||"")+'">'+v+'</div></div>';}
function testCard(t){
  var h='<article class="test" id="'+esc(t.id)+'"><div class="test-head"><div><h3>'+esc(t.name)+'</h3><div class="short">'+esc(t.short)+'</div></div><span class="badge '+esc(t.status)+'">'+statusLabel(t)+'</span></div>';
  if(t.status==="not_started"){
    h+='<p class="empty">This test has not started yet. It will appear here automatically once it begins.</p>';
  }else{
    h+='<div class="metrics">'+metric("Start",usd(t.start_balance,0))+metric("Equity",usd(t.equity))+metric("P&amp;L",sgn(t.pnl)+" ("+pct(t.pnl_pct)+")",cls(t.pnl))+metric("Realized",sgn(t.realized),cls(t.realized))+metric("Unrealized",sgn(t.unrealized),cls(t.unrealized))+metric("Closed trades",t.closed_trades+(t.win_rate!=null?" ("+n(t.win_rate,0)+"% won)":""))+metric("Fees",usd(t.fees))+metric(t.status==="finished"?"Ended":"Ends",esc(when(t.end_time)))+'</div>';
    h+='<div class="mut" style="font-size:12px">Started '+esc(whenFull(t.start_time))+'</div>';
    h+=chart(t.history);
    if(t.portfolio_note)h+='<div class="note">'+esc(t.portfolio_note)+'</div>';
    h+='<div class="sec">Open positions ('+t.positions.length+')</div>'+posTable(t.positions,false);
    h+=accTable(t.accounts);
    h+=watchTable(t.watch);
    h+='<div class="sec">Recent closed trades</div>'+closedTable(t.closed);
  }
  h+='<details><summary>Strategy rules in plain English</summary><ul>'+(t.rules||[]).map(function(r){return '<li>'+esc(r)+'</li>'}).join("")+'</ul></details></article>';
  return h;
}
function render(d){
  var s=d.summary,gen=new Date(d.generated_at),mins=(Date.now()-gen)/60000;
  var st=document.getElementById("stamp");
  st.innerHTML='Last updated <b>'+esc(whenFull(d.generated_at))+' Arizona time</b> ('+esc(ago(d.generated_at))+')'+(mins>240?' <span class="stale">&middot; data not refreshed recently</span>':'')+'. The page checks for new data every few minutes.';
  document.getElementById("summary").innerHTML=
   '<div class="card"><div class="l">Paper tests</div><div class="v">'+s.tests_running+' running'+(s.tests_finished?' <span class="mut" style="font-size:14px">+ '+s.tests_finished+' done</span>':'')+'</div></div>'+
   '<div class="card"><div class="l">Open positions</div><div class="v">'+s.open_positions+'</div></div>'+
   '<div class="card"><div class="l">Paper equity (all tests)</div><div class="v">'+usd(s.paper_equity,0)+'</div></div>'+
   '<div class="card"><div class="l">Paper P&amp;L (all tests)</div><div class="v '+cls(s.paper_pnl)+'">'+sgn(s.paper_pnl)+'</div></div>';
  var all=[];d.tests.forEach(function(t){t.positions.forEach(function(p){var q=Object.assign({},p);q._test=t.name;all.push(q);});});
  document.getElementById("open-all").innerHTML='<h2>All open positions</h2>'+posTable(all,true);
  var groups={},order=[];d.tests.forEach(function(t){if(!groups[t.group]){groups[t.group]=[];order.push(t.group);}groups[t.group].push(t);});
  document.getElementById("tests").innerHTML=order.map(function(g){return '<div class="group-title">'+esc(g)+'</div>'+groups[g].map(testCard).join("");}).join("");
}
function load(){
  fetch("data.json?_="+Date.now(),{cache:"no-store"}).then(function(r){if(!r.ok)throw new Error("HTTP "+r.status);return r.json();}).then(render).catch(function(e){
    document.getElementById("stamp").textContent="Could not load data right now ("+e.message+"). Retrying\u2026";});
}
load();setInterval(load,180000);
})();

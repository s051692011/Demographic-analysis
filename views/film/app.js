(function(){'use strict';var U=window.VizUtils,t=0,playing=false,speed=1,raf=null,lastTime=null,mode='population',limit=10,county='臺北市',chartKey=null;U.fillSelect('#county',county);
function metric(d){return mode==='population'?d.p2024+d.change*t:mode==='change'?d.change*t:d.rate*t;}
function shown(){var a=U.data.slice();if(mode==='population')a.sort(function(a,b){return b.p2025-a.p2025;});else a.sort(function(a,b){return a.change-b.change;});if(limit===10)return a.slice(0,10);return a;}
function renderChart(){
var data=shown(),W=1080,left=104,right=144,top=23,row=34,bottom=53,H=top+row*data.length+bottom;
var svg=d3.select('#filmChart').attr('viewBox','0 0 '+W+' '+H),key=mode+'|'+limit,min,max;
if(mode==='population'){min=0;max=d3.max(U.data,function(d){return Math.max(d.p2024,d.p2025);})*1.1;}
else if(mode==='change'){min=d3.min(U.data,function(d){return d.change;})*1.17;max=d3.max(U.data,function(d){return d.change;})*1.4;}
else{min=-3.35;max=1.15;}
var x=d3.scale.linear().domain([min,max]).range([left,W-right]),x0=x(0);
// Keep the chart DOM stable during animation so even rapid clicks reach the same target.
if(chartKey!==key){
chartKey=key;svg.selectAll('*').remove();
var ticks=x.ticks(6);
svg.selectAll('.gridline').data(ticks).enter().append('line').attr('class','gridline').attr('x1',x).attr('x2',x).attr('y1',top-3).attr('y2',H-bottom);
svg.append('line').attr('class','zero').attr('x1',x0).attr('x2',x0).attr('y1',top-3).attr('y2',H-bottom);
svg.append('g').attr('class','axis').attr('transform','translate(0,'+(H-bottom+5)+')').call(d3.svg.axis().scale(x).orient('bottom').ticks(6).tickFormat(mode==='rate'?function(v){return v.toFixed(1)+'%';}:d3.format('s')));
var g=svg.selectAll('.film-row').data(data,function(d){return d.county;}).enter().append('g').attr('class','film-row').attr('transform',function(d,i){return 'translate(0,'+(top+i*row)+')';}).on('click',function(d){county=d.county;d3.select('#county').property('value',county);renderMetrics();});
g.append('text').attr('class','county-label').attr('x',left-11).attr('y',21).attr('text-anchor','end').attr('fill','#172b34').attr('font-size',13).text(function(d){return d.county;});
g.append('rect').attr('class','bar').attr('y',3).attr('height',25).attr('rx',4).on('mouseover',U.showTip).on('mousemove',function(){U.moveTip(d3.event);}).on('mouseout',U.hideTip);
g.append('text').attr('class','value').attr('y',21).attr('fill','#172b34').attr('font-size',12);
svg.append('text').attr('x',W-20).attr('y',H-8).attr('text-anchor','end').attr('fill','#586b73').attr('font-size',12).text(mode==='population'?'人口數（人） · 以 2025 年底人口排序':mode==='change'?'相對 2024 年增減人數（人） · 以最終增減排序':'相對 2024 年增減率（%） · 以最終增減排序');
}
var g=svg.selectAll('.film-row');
g.select('.county-label').attr('font-weight',function(d){return d.county===county?800:500;});
g.select('rect.bar').attr('x',function(d){return Math.min(x0,x(metric(d)));}).attr('width',function(d){return Math.max(1,Math.abs(x(metric(d))-x0));}).attr('fill',function(d){return d.county===county?(d.change>=0?U.colors.selectedPos:U.colors.selectedNeg):(d.change>=0?U.colors.pos:U.colors.neg);});
g.select('.value').attr('x',function(d){return metric(d)<0?Math.min(x0,x(metric(d)))-9:Math.max(x0,x(metric(d)))+9;}).attr('text-anchor',function(d){return metric(d)<0?'end':'start';}).text(function(d){var v=metric(d);return mode==='population'?U.num(v):mode==='change'?U.signed(v):U.pct(v);});
}
function renderMetrics(){var d=U.find(county),arr=[['2024 年底',U.num(d.p2024)+' 人'],['2025 年底',U.num(d.p2025)+' 人'],['實際增減',U.signed(d.change)+' 人'],['年增減率',U.pct(d.rate)]];var el=d3.select('#countyMetrics');el.selectAll('*').remove();var cards=el.selectAll('.detail-item').data(arr).enter().append('div').attr('class','detail-item');cards.append('div').attr('class','label').text(function(d){return d[0];});cards.append('div').attr('class','number').style('font-size','18px').style('color',function(v,i){return i>=2?(d.change>=0?U.colors.pos:U.colors.neg):'#172b34';}).text(function(d){return d[1];});}
function renderStatus(){var isStart=t<=0.000001,isEnd=t>=0.999999;var label=isStart?'2024 年底 · 實際觀測':isEnd?'2025 年底 · 實際觀測':'2024 → 2025 · 視覺補間 '+Math.round(t*100)+'%';d3.select('#stageLabel').text(label);d3.select('#valueType').text(isStart||isEnd?'實際觀測值':'視覺補間值（非觀測）');d3.select('#liveTotal').text(U.num(U.total2024+U.totalChange*t)+' 人');d3.select('#seek').property('value',Math.round(t*100));d3.select('#status').text(label+'　|　進度 '+Math.round(t*100)+'%');d3.select('#storyNote').text(isStart?'2024 年底：全國 23,400,220 人。點選圖表或按播放，觀察 2025 年底的變化。':isEnd?'2025 年底：全國 23,299,132 人，全年減少 101,088 人；4 縣市增加、18 縣市減少。人口規模排名未改變。':'過場 '+Math.round(t*100)+'%：此時的長條長度與數值是兩個觀測點之間的視覺補間，不代表存在此時點的官方人口資料。');}
function render(){renderStatus();renderChart();}
function stop(){playing=false;lastTime=null;if(raf!==null){cancelAnimationFrame(raf);raf=null;}d3.select('#play').text('▶ 播放');}
function tick(ts){if(!playing)return;if(lastTime===null)lastTime=ts;var delta=Math.min(100,ts-lastTime);lastTime=ts;t=Math.min(1,t+delta/3300*speed);render();if(t>=1){stop();return;}raf=requestAnimationFrame(tick);}
function play(){if(playing){stop();return;}if(t>=1)t=0;playing=true;lastTime=null;d3.select('#play').text('❚❚ 暫停');raf=requestAnimationFrame(tick);}
function restart(){stop();t=0;render();play();}
function seek(v){stop();t=Math.max(0,Math.min(1,v));render();}
d3.select('#play').on('click',play);d3.select('#replay').on('click',restart);d3.select('.screen-chart').on('click',restart);d3.select('#toStart').on('click',function(){seek(0);});d3.select('#toEnd').on('click',function(){seek(1);});d3.select('#seek').on('input',function(){seek(+this.value/100);});d3.select('#speed').on('change',function(){speed=+this.value;});d3.select('#mode').on('change',function(){mode=this.value;renderChart();});d3.select('#limit').on('change',function(){limit=+this.value;renderChart();});d3.select('#county').on('change',function(){county=this.value;var arr=U.data.slice().sort(function(a,b){return mode==='population'?b.p2025-a.p2025:a.change-b.change;});if(limit===10&&!arr.slice(0,10).some(function(d){return d.county===county;})){limit=22;d3.select('#limit').property('value','22');}renderMetrics();renderChart();});d3.select(window).on('keydown',function(){var e=d3.event;if(e.target&&/SELECT|INPUT|BUTTON/.test(e.target.tagName))return;if(e.keyCode===32){e.preventDefault();play();}});renderMetrics();render();})();

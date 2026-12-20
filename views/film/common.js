/* Shared local data / chart utilities. D3 v3.5.6, no CDN or fetch. */
(function(){'use strict';
var data=window.POPULATION_DATA.map(function(d){var a=+d.population_2024,b=+d.population_2025;return {county:d.county,p2024:a,p2025:b,change:b-a,rate:(b-a)/a*100};});
var sum=function(key){return d3.sum(data,function(d){return d[key];});};
var nfmt=d3.format(',d'),p2=d3.format('.2f');
var U={data:data,total2024:sum('p2024'),total2025:sum('p2025'),totalChange:sum('change'),positive:data.filter(function(d){return d.change>0;}).length,negative:data.filter(function(d){return d.change<0;}).length,colors:{pos:'#dc2626',neg:'#2563eb',selectedPos:'#ee9393',selectedNeg:'#93b4f5',blue:'#17666b'},
num:function(n){return nfmt(Math.round(n));},signed:function(n){return (n>0?'+':n<0?'−':'')+nfmt(Math.abs(Math.round(n)));},pct:function(n){return (n>0?'+':n<0?'−':'')+p2(Math.abs(n))+'%';},
find:function(name){return data.filter(function(d){return d.county===name;})[0]||data[0];},
fillSelect:function(selector,selected){var s=d3.select(selector);s.selectAll('option').data(data).enter().append('option').attr('value',function(d){return d.county;}).text(function(d){return d.county;});s.property('value',selected||'臺北市');},
showTip:function(d){var e=d3.event||window.event;var el=document.getElementById('tooltip');if(!el)return;el.innerHTML='<strong>'+d.county+'</strong><div>2024：'+U.num(d.p2024)+' 人</div><div>2025：'+U.num(d.p2025)+' 人</div><div>增減：'+U.signed(d.change)+' 人</div><div>增減率：'+U.pct(d.rate)+'</div>';el.style.display='block';U.moveTip(e);},
moveTip:function(e){var el=document.getElementById('tooltip');if(!el||!e)return;var x=e.clientX+18,y=e.clientY+18;el.style.left=Math.min(x,window.innerWidth-275)+'px';el.style.top=Math.min(y,window.innerHeight-150)+'px';},
hideTip:function(){var el=document.getElementById('tooltip');if(el)el.style.display='none';},
barChart:function(selector,items,key,opt){opt=opt||{};var all=items.slice();if(opt.filter==='positive')all=all.filter(function(d){return d.change>0;});if(opt.filter==='negative')all=all.filter(function(d){return d.change<0;});all.sort(function(a,b){return (opt.sort==='asc'?1:-1)*(a[key]-b[key]);});if(opt.limit)all=all.slice(0,opt.limit);var W=opt.width||760, row=opt.row||27,H=opt.height||Math.max(160,all.length*row+74),left=opt.left||86,right=opt.right||95,top=16,bottom=40;
var svg=d3.select(selector).attr('viewBox','0 0 '+W+' '+H).attr('role','img').attr('aria-label',opt.aria||'縣市人口比較圖');svg.selectAll('*').remove();
if(!all.length){svg.append('text').attr('x',W/2).attr('y',H/2).attr('text-anchor','middle').attr('fill','#586b73').text('沒有符合條件的縣市');return;}
var vmin=d3.min(all,function(d){return d[key];}),vmax=d3.max(all,function(d){return d[key];});var domainMin=Math.min(0,vmin),domainMax=Math.max(0,vmax);var span=domainMax-domainMin||1;domainMin-=span*.08;domainMax+=span*.08;
var x=d3.scale.linear().domain([domainMin,domainMax]).range([left,W-right]);var y=d3.scale.ordinal().domain(all.map(function(d){return d.county;})).rangeBands([top,H-bottom],.25);var x0=x(0);
var ticks=x.ticks(6);svg.selectAll('.gridline').data(ticks).enter().append('line').attr('class','gridline').attr('x1',x).attr('x2',x).attr('y1',top).attr('y2',H-bottom);
svg.append('line').attr('class','zero').attr('x1',x0).attr('x2',x0).attr('y1',top).attr('y2',H-bottom);
var axis=d3.svg.axis().scale(x).orient('bottom').ticks(6).tickFormat(key==='rate'?function(d){return d.toFixed(1)+'%';}:d3.format('s'));
svg.append('g').attr('class','axis').attr('transform','translate(0,'+(H-bottom+6)+')').call(axis);
var g=svg.selectAll('.item').data(all,function(d){return d.county;}).enter().append('g').attr('class','item').attr('transform',function(d){return 'translate(0,'+y(d.county)+')';});
g.append('text').attr('x',left-10).attr('y',y.rangeBand()/2+4).attr('text-anchor','end').attr('fill',function(d){return '#172b34';}).attr('font-size',12).text(function(d){return d.county;});
g.append('rect').attr('class','bar').attr('x',function(d){return Math.min(x0,x(d[key]));}).attr('y',1).attr('width',function(d){return Math.max(1,Math.abs(x(d[key])-x0));}).attr('height',Math.max(5,y.rangeBand()-2)).attr('rx',3).attr('fill',function(d){return d.county===opt.highlight?(d.change>=0?U.colors.selectedPos:U.colors.selectedNeg):d.change>=0?U.colors.pos:U.colors.neg;}).on('mouseover',U.showTip).on('mousemove',function(){U.moveTip(d3.event);}).on('mouseout',U.hideTip).on('click',function(d){if(opt.onClick)opt.onClick(d);});
g.append('text').attr('x',function(d){return d[key]<0?Math.min(x0,x(d[key]))-7:Math.max(x0,x(d[key]))+7;}).attr('y',y.rangeBand()/2+4).attr('text-anchor',function(d){return d[key]<0?'end':'start';}).attr('font-size',11).attr('fill','#172b34').text(function(d){return key==='rate'?U.pct(d.rate):U.signed(d.change);});
return all;}
};window.VizUtils=U;})();

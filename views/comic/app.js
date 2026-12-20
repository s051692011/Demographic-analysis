(function(){'use strict';var U=window.VizUtils,step=0,revealed=0;var titles=['全國概況','實際人數','年增減率','結論與探索'];U.fillSelect('#county','臺北市');
function snap(){var svg=d3.select('#comic1');var x=[10,273],w=237;[2024,2025].forEach(function(year,i){var v=year===2024?U.total2024:U.total2025;var g=svg.append('g').attr('transform','translate('+x[i]+',4)');g.append('rect').attr('width',w).attr('height',135).attr('rx',13).attr('fill',i===0?'#edf5f3':'#f3f6f5').attr('stroke',i===0?'#8fb4b4':'#a8bdbc');g.append('text').attr('x',16).attr('y',30).attr('fill','#586b73').attr('font-size',14).text(year+' 年底');g.append('text').attr('x',16).attr('y',72).attr('fill','#172b34').attr('font-size',29).attr('font-weight',800).text(U.num(v));g.append('text').attr('x',16).attr('y',100).attr('fill','#586b73').attr('font-size',13).text('人口數／人');});svg.append('text').attr('x',260).attr('y',155).attr('text-anchor','middle').attr('fill','#2563eb').attr('font-weight',800).attr('font-size',15).text('2024 → 2025　'+U.signed(U.totalChange)+' 人');}
function compare(selector,key){var svg=d3.select(selector);var counties=['臺北市','金門縣'].map(U.find),max=key==='change'?56000:3.25;var x=d3.scale.linear().domain([0,max]).range([0,340]);var g=svg.selectAll('.line').data(counties).enter().append('g').attr('transform',function(d,i){return 'translate(0,'+(17+i*69)+')';});g.append('text').attr('x',0).attr('y',21).attr('fill','#172b34').attr('font-size',15).attr('font-weight',700).text(function(d){return d.county;});g.append('rect').attr('x',92).attr('y',2).attr('width',350).attr('height',29).attr('rx',5).attr('fill','#edf1f0');g.append('rect').attr('class','bar').attr('x',92).attr('y',2).attr('width',function(d){return x(Math.abs(d[key]));}).attr('height',29).attr('rx',5).attr('fill',function(d){return key==='change'?(d.county==='臺北市'?'#2563eb':'#b96a63'):(d.county==='金門縣'?'#b7791f':'#2563eb');}).on('mouseover',U.showTip).on('mousemove',function(){U.moveTip(d3.event);}).on('mouseout',U.hideTip).on('click',function(d){d3.event.stopPropagation();d3.select('#county').property('value',d.county);renderFinal();go(3);});g.append('text').attr('x',function(d){return 101+x(Math.abs(d[key]));}).attr('y',22).attr('fill','#172b34').attr('font-weight',850).attr('font-size',14).text(function(d){return key==='change'?U.signed(d.change)+' 人':U.pct(d.rate);});svg.append('text').attr('x',92).attr('y',160).attr('fill','#586b73').attr('font-size',11).text(key==='change'?'從 0 人起算的實際減少量':'從 0% 起算的相對減幅');}
function renderFinal(){var d=U.find(document.getElementById('county').value),vals=[['2024 年底',U.num(d.p2024)+' 人'],['2025 年底',U.num(d.p2025)+' 人'],['增減人數',U.signed(d.change)+' 人'],['年增減率',U.pct(d.rate)]];var root=d3.select('#finalMetrics');root.selectAll('*').remove();var el=root.selectAll('.detail-item').data(vals).enter().append('div').attr('class','detail-item');el.append('div').attr('class','label').text(function(d){return d[0];});el.append('div').attr('class','number').style('font-size','18px').style('color',function(x,i){return i>1?(d.change>=0?U.colors.pos:U.colors.neg):'#172b34';}).text(function(d){return d[1];});}
function go(n){var oldStep=step;step=Math.max(0,Math.min(3,n));revealed=Math.max(revealed,step);d3.selectAll('.story-frame').classed('locked',function(){return +this.getAttribute('data-frame')>revealed;}).classed('active',function(){return +this.getAttribute('data-frame')===step;});d3.select('#progress').style('width',((revealed+1)/4*100)+'%');d3.select('#currentNo').text(('0'+(step+1)).slice(-2));d3.select('#chapterName').text(('0'+(step+1)).slice(-2)+' / '+titles[step]);d3.select('#prev').property('disabled',step===0);d3.select('#next').property('disabled',step===3);d3.selectAll('.story-frame').classed('just-revealed',function(){return +this.getAttribute('data-frame')===step&&step!==oldStep;});}
d3.select('#prev').on('click',function(){go(step-1);});d3.select('#next').on('click',function(){go(step+1);});d3.select('#all').on('click',function(){revealed=3;go(3);});d3.select('#restart').on('click',function(){revealed=0;go(0);});d3.select('#county').on('change',renderFinal);d3.selectAll('.story-frame').on('click',function(){var n=+this.getAttribute('data-frame');if(n<=revealed)go(n);}).on('keydown',function(){if(d3.event.keyCode===13){var n=+this.getAttribute('data-frame');if(n<=revealed)go(n);}});d3.select(window).on('keydown',function(){var t=d3.event.target;if(t&&/SELECT|INPUT|BUTTON/.test(t.tagName))return;if(d3.event.keyCode===39)go(step+1);if(d3.event.keyCode===37)go(step-1);});
/* Four panels are a continuous visual story about the same source report.
   Wide shot -> count close-up -> rate close-up -> split-screen conclusion. */
function drawScenes(){
  [1,2,3,4].forEach(function(n){
    var svg=d3.select('#scene'+n),paper=svg.append('g').attr('class','scene-paper');
    var px=n===1?172:n===4?58:54,py=n===1?10:8,pw=n===1?176:n===4?166:186;
    paper.append('rect').attr('class','report-paper').attr('x',px).attr('y',py).attr('rx',8).attr('width',pw).attr('height',100);
    paper.append('text').attr('x',px+13).attr('y',py+22).attr('font-size',13).attr('font-weight',900).attr('fill','#17666b').text('人口報表 2024 / 2025');
    for(var j=0;j<3;j++){paper.append('rect').attr('class','ink').attr('x',px+14).attr('y',py+36+j*17).attr('width',pw-31-j*14).attr('height',5).attr('rx',2).attr('opacity',.36);}
    if(n===1){
      svg.append('text').attr('class','scene-callout').attr('x',28).attr('y',43).text('同一份');
      svg.append('text').attr('class','scene-callout').attr('x',29).attr('y',69).text('人口資料');
      svg.append('path').attr('d','M112,62 Q139,44 161,53').attr('fill','none').attr('stroke','#b7791f').attr('stroke-width',3);
      svg.append('text').attr('class','scene-callout').attr('x',365).attr('y',65).text('先看全國！');
    } else if(n===2||n===3){
      var lens=svg.append('g').attr('class','scene-lens');
      lens.append('circle').attr('class','lens').attr('cx',324).attr('cy',51).attr('r',43);
      lens.append('line').attr('x1',353).attr('y1',82).attr('x2',391).attr('y2',108).attr('stroke','#b7791f').attr('stroke-width',12).attr('stroke-linecap','round');
      lens.append('text').attr('x',324).attr('y',45).attr('text-anchor','middle').attr('font-size',12).attr('fill','#172b34').attr('font-weight',800).text(n===2?'臺北市':'金門縣');
      lens.append('text').attr('x',324).attr('y',67).attr('text-anchor','middle').attr('font-size',19).attr('fill','#b7791f').attr('font-weight',900).text(n===2?'−51,362':'−2.99%');
      svg.append('text').attr('class','scene-callout').attr('x',413).attr('y',46).text(n===2?'看人數':'換比例');
      svg.append('text').attr('class','scene-callout').attr('x',416).attr('y',73).text(n===2?'放大！':'再看！');
    } else {
      svg.append('line').attr('x1',260).attr('y1',6).attr('x2',260).attr('y2',111).attr('stroke','#b7791f').attr('stroke-width',3).attr('stroke-dasharray','6 5');
      svg.append('text').attr('class','scene-callout').attr('x',284).attr('y',43).text('兩個答案');
      svg.append('text').attr('class','scene-callout').attr('x',284).attr('y',74).text('都成立！');
    }
  });
}
drawScenes();snap();compare('#comic2','change');compare('#comic3','rate');renderFinal();go(0);})();

(function(){'use strict';var U=window.VizUtils;var selected='臺北市',metric='rate',filter='all',node='input';
d3.select('#national').text(U.num(U.total2025)+' 人');d3.select('#delta').text(U.signed(U.totalChange)+' 人');U.fillSelect('#county',selected);
var nodes=[{id:'input',x:24,y:187,w:180,h:115,small:'01 · INPUT',title:'原始人口數',sub:'2024 / 2025 年底'}, {id:'calc',x:264,y:187,w:180,h:115,small:'02 · CALCULATE',title:'計算兩種指標',sub:'人數差／年增減率'}, {id:'class',x:502,y:187,w:184,h:115,small:'03 · CLASSIFY',title:'增減分類',sub:'增加 4 ／減少 18'}, {id:'rate',x:768,y:52,w:207,h:126,small:'04A · RATE RANK',title:'比例降幅排行',sub:'金門縣 −2.99%'}, {id:'absolute',x:768,y:323,w:207,h:126,small:'04B · COUNT RANK',title:'人數減少排行',sub:'臺北市 −51,362 人'}];
var svg=d3.select('#flow');svg.append('defs').append('marker').attr('id','arrow').attr('viewBox','0 0 10 10').attr('refX',9).attr('refY',5).attr('markerWidth',7).attr('markerHeight',7).attr('orient','auto').append('path').attr('d','M 0 0 L 10 5 L 0 10 z').attr('fill','#668d90');
var edges=['M204,244 L264,244','M444,244 L502,244','M686,244 C729,244 715,115 768,115','M686,244 C729,244 715,386 768,386'];svg.selectAll('.flow-link').data(edges).enter().append('path').attr('class','flow-link').attr('d',function(d){return d;}).attr('marker-end','url(#arrow)');
var groups=svg.selectAll('.flow-node').data(nodes).enter().append('g').attr('class','flow-node').attr('tabindex',0).attr('role','button').attr('aria-label',function(d){return d.title;}).attr('transform',function(d){return 'translate('+d.x+','+d.y+')';}).on('click',function(d){if(isNodeAvailable(d.id))selectFromFlow(d.id);}).on('keydown',function(d){if(d3.event.keyCode===13||d3.event.keyCode===32){d3.event.preventDefault();if(isNodeAvailable(d.id))selectFromFlow(d.id);}});
groups.append('rect').attr('rx',15).attr('width',function(d){return d.w;}).attr('height',function(d){return d.h;});groups.append('text').attr('class','small').attr('x',16).attr('y',24).text(function(d){return d.small;});groups.append('text').attr('class','main').attr('x',16).attr('y',58).text(function(d){return d.title;});groups.append('text').attr('class','result').attr('x',16).attr('y',85).text(function(d){return d.sub;});
var details={input:{step:'STEP 01 · 資料輸入',title:'先確定比較基準',desc:'固定使用 22 縣市的 2024 與 2025 年 12 月底戶籍人口數。兩個時點是實際觀測值，沒有其他年份或推估。',formula:'輸入欄位：縣市、2024 年底人口、2025 年底人口'},calc:{step:'STEP 02 · 數值計算',title:'同一資料，兩種尺度',desc:'實際增減人數回答「少了／多了多少人」；增減率回答「相對原本人口，變動多少比例」。所有縣市均以 2024 年底人口為分母。',formula:'Δ 人數 = 2025 人口 − 2024 人口\n增減率 = Δ 人數 ÷ 2024 人口 × 100%'},class:{step:'STEP 03 · 資料分類',title:'依正負值區分增減',desc:'將年增減人數大於 0 歸類為增加，小於 0 歸類為減少。2025 年相較 2024 年，增加縣市 4 個，減少縣市 18 個。',formula:'Δ > 0：增加｜Δ < 0：減少｜Δ = 0：持平'},rate:{step:'STEP 04A · 比例比較',title:'比例降幅最大：金門縣',desc:'金門縣人口由 143,601 人降至 139,313 人，減少 4,288 人；以 2024 年人口為分母，年減幅約 2.99%，是 22 縣市中比例降幅最大者。',formula:'金門縣：−4,288 ÷ 143,601 × 100% ≈ −2.99%'},absolute:{step:'STEP 04B · 人數比較',title:'實際減少最多：臺北市',desc:'臺北市由 2,490,869 人降至 2,439,507 人，實際減少 51,362 人；其年減率約 2.06%，並非比例降幅最大的縣市。',formula:'臺北市：2,439,507 − 2,490,869 = −51,362 人'}};
function renderDetails(){var d=U.find(selected);d3.select('#countyDetails').html('');var vals=[['2024 年底',U.num(d.p2024)+' 人'],['2025 年底',U.num(d.p2025)+' 人'],['增減人數',U.signed(d.change)+' 人'],['年增減率',U.pct(d.rate)]];var cards=d3.select('#countyDetails').selectAll('.detail-item').data(vals).enter().append('div').attr('class','detail-item');cards.append('div').attr('class','label').text(function(d){return d[0];});cards.append('div').attr('class','number').attr('style',function(d,i){return i>=2?'color:'+(U.find(selected).change>=0?U.colors.pos:U.colors.neg):'';}).text(function(d){return d[1];});}
function chooseNode(id){node=id;groups.classed('selected',function(d){return d.id===id;});var d=details[id];d3.select('#step').text(d.step);d3.select('#nodeTitle').text(d.title);d3.select('#nodeDesc').text(d.desc);d3.select('#formula').text(d.formula).style('white-space','pre-line');if(id==='rate'||id==='absolute'){metric=id==='rate'?'rate':'change';updateControls();renderRanking();}}
function updateControls(){d3.selectAll('[data-metric]').classed('active',function(){return this.getAttribute('data-metric')===metric;});d3.selectAll('[data-filter]').classed('active',function(){return this.getAttribute('data-filter')===filter;});}
function renderRanking(){U.barChart('#ranking',U.data,metric,{filter:filter,sort:document.getElementById('order').value,highlight:selected,onClick:function(d){selected=d.county;d3.select('#county').property('value',selected);renderDetails();renderRanking();},aria:'臺灣縣市'+(metric==='rate'?'人口增減率':'實際增減人數')+'比較'});}
d3.select('#county').on('change',function(){selected=this.value;renderDetails();renderRanking();});d3.selectAll('[data-metric]').on('click',function(){metric=this.getAttribute('data-metric');updateControls();renderRanking();});d3.selectAll('[data-filter]').on('click',function(){filter=this.getAttribute('data-filter');updateControls();renderRanking();});d3.select('#order').on('change',renderRanking);chooseNode('input');renderDetails();renderRanking();

/* A single prescribed reading path, followed by reader-directed exploration. */
var guidedPath=['input','calc','class','absolute','rate'];
var guideIndex=0,maxSeen=0;
var guideCopy=[
  ['01 / 06 · 資料輸入','先看兩個實際觀測年份：2024、2025 年底人口。請按「下一步」繼續。'],
  ['02 / 06 · 計算','同一份人口資料可計算「增減人數」與「年增減率」；分母是 2024 年底人口。'],
  ['03 / 06 · 分類','依變動正負值分類：4 個縣市增加，18 個縣市減少。接著比較「少了多少人」。'],
  ['04 / 06 · 人數排名','第一個答案：臺北市實際減少 51,362 人最多。再換成「減少比例」看看。'],
  ['05 / 06 · 比例排名','第二個答案：金門縣年減率 −2.99%，比例降幅最大。下一步整理結論。'],
  ['06 / 06 · 結論與探索','結論：人數最多不等於比例最大。現在可以自由點擊所有節點並探索 22 縣市。']
];
function isNodeAvailable(id){return guideIndex===5||guidedPath.indexOf(id)<=maxSeen;}
function selectFromFlow(id){if(guideIndex===5)chooseNode(id);else goGuide(guidedPath.indexOf(id));}
function goGuide(next){
  guideIndex=Math.max(0,Math.min(5,next));maxSeen=Math.max(maxSeen,Math.min(4,guideIndex));
  var selectedId=guidedPath[Math.min(4,guideIndex)];chooseNode(selectedId);
  groups.classed('locked',function(d){return !isNodeAvailable(d.id);})
    .classed('current',function(d){return d.id===selectedId&&guideIndex!==5;})
    .classed('compared',function(d){return guideIndex===5&&(d.id==='absolute'||d.id==='rate');})
    .attr('aria-disabled',function(d){return !isNodeAvailable(d.id)?'true':null;});
  svg.selectAll('.flow-link').classed('locked',function(d,i){return guideIndex!==5&&guideIndex<[1,2,4,3][i];});
  d3.select('#guideLabel').text(guideCopy[guideIndex][0]);
  d3.select('#guideMessage').text(guideCopy[guideIndex][1]);
  d3.select('#guideProgress').style('width',((guideIndex+1)/6*100)+'%');
  d3.select('#guidePrev').property('disabled',guideIndex===0);
  d3.select('#guideNext').property('disabled',guideIndex===5);
  d3.select('#guideSummary').property('hidden',guideIndex!==5);
}
d3.select('#guidePrev').on('click',function(){goGuide(guideIndex-1);});
d3.select('#guideNext').on('click',function(){goGuide(guideIndex+1);});
d3.select('#guideRestart').on('click',function(){maxSeen=0;goGuide(0);});
svg.selectAll('.flow-link').each(function(){var path=d3.select(this),length=this.getTotalLength();path.attr('stroke-dasharray',length+' '+length).attr('stroke-dashoffset',length);});
function animateGuideEdge(){svg.selectAll('.flow-link').each(function(d,i){var el=d3.select(this),len=this.getTotalLength();el.transition().duration(460).attr('stroke-dashoffset',guideIndex>=[1,2,4,3][i]?0:len);});}
var oldGoGuide=goGuide;
goGuide=function(n){oldGoGuide(n);animateGuideEdge();};
goGuide(0);
})();

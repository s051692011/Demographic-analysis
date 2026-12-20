(() => {
  const data = window.populationData.map(d => ({...d}));
  const tooltip = d3.select('#tooltip');
  let focusedCounty = '';

  const fmtInt = d3.format(',d');
  const fmtPct = d3.format('+.2f');
  const fmtPctPlain = d3.format('.2f');

  const countySelect = d3.select('#countySelect');
  data.slice().sort((a,b)=>d3.ascending(a.county,b.county)).forEach(d => {
    countySelect.append('option').attr('value', d.county).text(d.county);
  });
  countySelect.on('change', function(){ setFocus(this.value); });
  d3.select('#resetBtn').on('click', () => { countySelect.property('value',''); setFocus(''); });

  function showTooltip(event,d){
    tooltip.html(`<strong>${d.county}</strong><br>2024：${fmtInt(d.population_2024)} 人<br>2025：${fmtInt(d.population_2025)} 人<br>增減：${d.change>0?'+':''}${fmtInt(d.change)} 人<br>年增減率：${fmtPct(d.rate)}%`)
      .style('left', `${event.clientX}px`).style('top', `${event.clientY}px`).classed('show',true);
  }
  function hideTooltip(){ tooltip.classed('show',false); }

  function transientFocus(county){
    if (focusedCounty) return;
    applyHighlight(county);
    updateSummary(county);
  }
  function clearTransient(){
    if (focusedCounty) return;
    applyHighlight('');
    updateSummary('');
  }
  function setFocus(county){
    focusedCounty = county;
    // 圖 03 原本只顯示代表性的極端值；選定縣市時，強制把它加入圖中。
    renderChange();
    applyHighlight(county);
    updateSummary(county);
  }
  function applyHighlight(county){
    d3.selectAll('[data-county]')
      .classed('muted-mark', d => county && d && d.county !== county)
      .classed('focused-mark', d => county && d && d.county === county);
  }
  function updateSummary(county){
    const box = d3.select('#focusSummary');
    if(!county){
      box.html('將滑鼠移到任一圖表的縣市，或從右上角選擇縣市，可在此查看摘要。');
      return;
    }
    const d = data.find(x => x.county === county);
    if(!d) return;
    const dir = d.change >= 0 ? '增加' : '減少';
    box.html(`<strong>${d.county}</strong>：2025 年底 ${fmtInt(d.population_2025)} 人，較 2024 年底${dir} <strong>${fmtInt(Math.abs(d.change))} 人</strong>，年增減率 <strong>${fmtPct(d.rate)}%</strong>。`);
  }

  function attachEvents(sel){
    sel.attr('data-county', d => d.county)
      .on('mouseenter', (event,d) => { showTooltip(event,d); transientFocus(d.county); })
      .on('mousemove', (event,d) => showTooltip(event,d))
      .on('mouseleave', () => { hideTooltip(); clearTransient(); })
      .on('click', (event,d) => { countySelect.property('value', d.county); setFocus(d.county); });
  }

  function renderRate(){
    const container = d3.select('#rateChart'); container.selectAll('*').remove();
    const width = 760, rowH = 24, margin={top:28,right:58,bottom:22,left:70}, height=margin.top+margin.bottom+rowH*data.length;
    const sorted = data.slice().sort((a,b)=>d3.ascending(a.rate,b.rate));
    const x = d3.scaleLinear().domain([-3.2,0.9]).range([margin.left,width-margin.right]);
    const y = d3.scaleBand().domain(sorted.map(d=>d.county)).range([margin.top,height-margin.bottom]).padding(.2);
    const svg = container.append('svg').attr('viewBox',`0 0 ${width} ${height}`);
    const ticks=[-3,-2,-1,0,0.5];
    svg.append('g').attr('class','grid').selectAll('line').data(ticks).join('line').attr('x1',d=>x(d)).attr('x2',d=>x(d)).attr('y1',margin.top-10).attr('y2',height-margin.bottom).attr('stroke','#dce5e4');
    svg.append('line').attr('class','zero-line').attr('x1',x(0)).attr('x2',x(0)).attr('y1',margin.top-12).attr('y2',height-margin.bottom);
    svg.append('g').attr('transform',`translate(0,${margin.top-12})`).call(d3.axisTop(x).tickValues(ticks).tickFormat(d=>`${d}%`)).call(g=>g.select('.domain').remove());
    svg.append('g').attr('transform',`translate(${margin.left},0)`).call(d3.axisLeft(y).tickSize(0)).call(g=>g.select('.domain').remove()).selectAll('text').attr('font-size',10);
    const bars = svg.append('g').selectAll('rect').data(sorted).join('rect').attr('class','bar')
      .attr('x',d=>x(Math.min(0,d.rate))).attr('y',d=>y(d.county)).attr('width',d=>Math.abs(x(d.rate)-x(0))).attr('height',y.bandwidth())
      .attr('fill',d=>d.rate>=0?'#dc2626':'#2563eb');
    attachEvents(bars);
    svg.append('g').selectAll('text').data(sorted.filter(d=>Math.abs(d.rate)>.15)).join('text').attr('class','value-label').attr('x',d=>d.rate<0?x(d.rate)-4:x(d.rate)+4).attr('y',d=>y(d.county)+y.bandwidth()/2+3).attr('text-anchor',d=>d.rate<0?'end':'start').text(d=>`${fmtPct(d.rate)}%`);
  }

  function renderChange(){
    const container = d3.select('#changeChart'); container.selectAll('*').remove();
    const subset = data.slice().sort((a,b)=>d3.ascending(a.change,b.change));
    const chosen=[...subset.slice(0,6),...subset.slice(-6)];

    // 保留原本的代表性清單，但若使用者選到不在 Top-N 裡的縣市，
    // 將該縣市額外加入，確保跨圖表聚焦時圖 03 一定看得到它。
    if (focusedCounty && !chosen.some(d => d.county === focusedCounty)) {
      const selected = data.find(d => d.county === focusedCounty);
      if (selected) chosen.push(selected);
    }
    chosen.sort((a,b)=>d3.ascending(a.change,b.change));

    const width=760, rowH=30, margin={top:28,right:70,bottom:22,left:70}, height=margin.top+margin.bottom+rowH*chosen.length;
    const maxAbs=d3.max(chosen,d=>Math.abs(d.change));
    const x=d3.scaleLinear().domain([-maxAbs,maxAbs]).nice().range([margin.left,width-margin.right]);
    const y=d3.scaleBand().domain(chosen.map(d=>d.county)).range([margin.top,height-margin.bottom]).padding(.24);
    const svg=container.append('svg').attr('viewBox',`0 0 ${width} ${height}`);
    const tickVals=x.ticks(5);
    svg.append('g').attr('class','grid').selectAll('line').data(tickVals).join('line').attr('x1',d=>x(d)).attr('x2',d=>x(d)).attr('y1',margin.top-8).attr('y2',height-margin.bottom);
    svg.append('line').attr('class','zero-line').attr('x1',x(0)).attr('x2',x(0)).attr('y1',margin.top-8).attr('y2',height-margin.bottom);
    svg.append('g').attr('transform',`translate(0,${margin.top-10})`).call(d3.axisTop(x).ticks(5).tickFormat(d=>d3.format('~s')(d))).call(g=>g.select('.domain').remove());
    svg.append('g').attr('transform',`translate(${margin.left},0)`).call(d3.axisLeft(y).tickSize(0)).call(g=>g.select('.domain').remove()).selectAll('text').attr('font-size',10);
    const bars=svg.append('g').selectAll('rect').data(chosen).join('rect').attr('class','bar')
      .attr('x',d=>x(Math.min(0,d.change))).attr('y',d=>y(d.county)).attr('width',d=>Math.abs(x(d.change)-x(0))).attr('height',y.bandwidth()).attr('fill',d=>d.change>=0?'#dc2626':'#2563eb');
    attachEvents(bars);
    svg.append('g').selectAll('text').data(chosen).join('text').attr('class','value-label').attr('x',d=>d.change<0?x(d.change)-4:x(d.change)+4).attr('y',d=>y(d.county)+y.bandwidth()/2+3).attr('text-anchor',d=>d.change<0?'end':'start').text(d=>`${d.change>0?'+':''}${fmtInt(d.change)}`);
  }

  function renderScatter(){
    const container=d3.select('#scatterChart'); container.selectAll('*').remove();
    const width=760,height=410,margin={top:30,right:40,bottom:58,left:64};
    const svg=container.append('svg').attr('viewBox',`0 0 ${width} ${height}`);
    const x=d3.scaleLog().domain([10000,4500000]).range([margin.left,width-margin.right]);
    const y=d3.scaleLinear().domain([-3.3,1]).range([height-margin.bottom,margin.top]);
    const xTicks=[10000,100000,500000,1000000,4000000];
    svg.append('g').attr('class','grid').selectAll('line').data(y.ticks(5)).join('line').attr('x1',margin.left).attr('x2',width-margin.right).attr('y1',d=>y(d)).attr('y2',d=>y(d));
    svg.append('line').attr('class','zero-line').attr('x1',margin.left).attr('x2',width-margin.right).attr('y1',y(0)).attr('y2',y(0));
    svg.append('g').attr('transform',`translate(0,${height-margin.bottom})`).call(d3.axisBottom(x).tickValues(xTicks).tickFormat(d=>d3.format('~s')(d))).call(g=>g.select('.domain').remove());
    svg.append('g').attr('transform',`translate(${margin.left},0)`).call(d3.axisLeft(y).ticks(5).tickFormat(d=>`${d}%`)).call(g=>g.select('.domain').remove());
    svg.append('text').attr('x',(margin.left+width-margin.right)/2).attr('y',height-12).attr('text-anchor','middle').attr('class','axis-label').text('2025 年底人口（對數尺度）');
    svg.append('text').attr('transform','rotate(-90)').attr('x',-(margin.top+height-margin.bottom)/2).attr('y',16).attr('text-anchor','middle').attr('class','axis-label').text('年增減率 (%)');
    const dots=svg.append('g').selectAll('circle').data(data).join('circle').attr('class','dot').attr('cx',d=>x(d.population_2025)).attr('cy',d=>y(d.rate)).attr('r',6).attr('fill',d=>d.rate>=0?'#dc2626':'#2563eb').attr('stroke','#ffffff').attr('stroke-width',2);
    attachEvents(dots);
    const labels=data.filter(d=>['臺北市','桃園市','金門縣','連江縣'].includes(d.county));
    svg.append('g').selectAll('text').data(labels).join('text').attr('class','point-label').attr('x',d=>x(d.population_2025)+8).attr('y',d=>y(d.rate)-8).text(d=>d.county);
  }

  renderRate(); renderChange(); renderScatter(); updateSummary('');
})();

(() => {
  const raw = (window.populationData || []).map(d => ({...d}));
  const tooltip = d3.select('#tooltip');
  const fmtInt = d3.format(',');
  const fmtRate = d3.format('+.2f');
  const signedInt = v => `${v >= 0 ? '+' : '−'}${fmtInt(Math.abs(v))}`;
  const signedRate = v => `${fmtRate(v).replace('-', '−')}%`;
  let view = 'rate';

  const notesByView = {
    rate: [
      { county:'金門縣', title:'比例降幅最大', lines:['年增減率 −2.99%', '實際減少 4,288 人'], slot: 0 },
      { county:'連江縣', title:'第二高的比例降幅', lines:['年增減率 −2.36%', '但實際僅減少 329 人'], slot: 1 },
      { county:'臺北市', title:'比例降幅第三，但人數最多', lines:['年增減率 −2.06%', '實際減少 51,362 人'], slot: 2 },
      { county:'桃園市', title:'成長幅度最高', lines:['年增減率 +0.70%', '實際增加 16,458 人'], slot: 3 }
    ],
    change: [
      { county:'臺北市', title:'實際減少人數最多', lines:['一年少 51,362 人', '年增減率 −2.06%'], slot: 0 },
      { county:'彰化縣', title:'第二大的實際減少量', lines:['一年少 15,469 人', '年增減率 −1.26%'], slot: 1 },
      { county:'桃園市', title:'實際增加人數最多', lines:['一年增加 16,458 人', '年增減率 +0.70%'], slot: 2 },
      { county:'臺中市', title:'第二大的實際增加量', lines:['一年增加 7,864 人', '年增減率 +0.27%'], slot: 3 }
    ]
  };

  const copy = {
    rate: {
      kicker:'EQUAL-PROPORTION VIEW',
      title:'2025 年各縣市人口年增減率',
      note:'每個縣市都以 2024 年人口作為分母，適合公平比較不同人口規模的縣市。',
      takeaway:'如果看「比例」，金門縣與連江縣的降幅比臺北市更大；但臺北市雖然比例排名第三，實際卻少了超過 5 萬人。'
    },
    change: {
      kicker:'ABSOLUTE-COUNT VIEW',
      title:'2025 年各縣市人口實際增減人數',
      note:'這個視角回答「到底多了／少了多少人」，但要搭配年增減率，避免人口基數造成誤解。',
      takeaway:'如果看「實際人數」，臺北市一年減少 51,362 人最明顯；桃園市則增加 16,458 人，是增加最多的縣市。'
    }
  };

  document.querySelectorAll('.view-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      view = btn.dataset.view;
      render();
    });
  });

  function render() {
    document.getElementById('chartKicker').textContent = copy[view].kicker;
    document.getElementById('chartTitle').textContent = copy[view].title;
    document.getElementById('viewNote').textContent = copy[view].note;
    document.getElementById('takeawayText').textContent = copy[view].takeaway;

    const data = [...raw].sort((a,b) => {
      const av = view === 'rate' ? a.rate : a.change;
      const bv = view === 'rate' ? b.rate : b.change;
      return d3.ascending(av, bv);
    });

    const chart = d3.select('#chart');
    chart.selectAll('*').remove();

    const width = 1320;
    const rowH = 30;
    // 上方保留獨立註解帶，避免註解卡片遮住長條與數值。
    const margin = {top: 164, right: 120, bottom: 55, left: 108};
    const height = margin.top + margin.bottom + data.length * rowH;
    const svg = chart.append('svg').attr('viewBox', `0 0 ${width} ${height}`);

    const values = data.map(d => view === 'rate' ? d.rate : d.change);
    let min = d3.min(values), max = d3.max(values);
    if (view === 'rate') { min = Math.min(min, -3.2); max = Math.max(max, 0.9); }
    else { min = Math.min(min, -55000); max = Math.max(max, 20000); }

    const x = d3.scaleLinear().domain([min,max]).nice().range([margin.left, width - margin.right]);
    const y = d3.scaleBand().domain(data.map(d=>d.county)).range([margin.top, height-margin.bottom]).padding(.28);

    const axisFmt = d => view === 'rate' ? `${d}%` : (Math.abs(d)>=10000 ? `${d<0?'−':''}${Math.abs(d/10000).toFixed(1)}萬` : `${d}`);
    const xAxis = d3.axisTop(x).ticks(7).tickFormat(axisFmt);
    const yAxis = d3.axisLeft(y).tickSize(0);

    svg.append('g').attr('class','grid').attr('transform',`translate(0,${margin.top-12})`)
      .call(d3.axisTop(x).ticks(7).tickSize(-(height-margin.top-margin.bottom+12)).tickFormat(''));
    svg.append('g').attr('class','axis').attr('transform',`translate(0,${margin.top-12})`).call(xAxis).call(g=>g.select('.domain').remove());
    svg.append('g').attr('class','axis').attr('transform',`translate(${margin.left},0)`).call(yAxis).call(g=>g.select('.domain').remove());
    svg.append('line').attr('class','zero-line').attr('x1',x(0)).attr('x2',x(0)).attr('y1',margin.top-4).attr('y2',height-margin.bottom);

    const highlighted = new Set(notesByView[view].map(n=>n.county));

    svg.selectAll('.bar').data(data).join('rect')
      .attr('class', d => `bar ${highlighted.has(d.county)?'highlight':''}`)
      .attr('x', d => x(Math.min(0, view==='rate'?d.rate:d.change)))
      .attr('y', d => y(d.county))
      .attr('width', d => Math.abs(x(view==='rate'?d.rate:d.change)-x(0)))
      .attr('height', y.bandwidth())
      .attr('fill', d => d.rate >= 0 ? '#dc2626' : '#2563eb')
      .on('mousemove', (event,d) => {
        tooltip.style('opacity',1).style('left',`${event.clientX}px`).style('top',`${event.clientY}px`)
          .html(`<strong>${d.county}</strong><br>2024：${fmtInt(d.population_2024)} 人<br>2025：${fmtInt(d.population_2025)} 人<br>實際增減：${signedInt(d.change)} 人<br>年增減率：${signedRate(d.rate)}`);
      })
      .on('mouseleave',()=>tooltip.style('opacity',0));

    svg.selectAll('.value-label').data(data).join('text')
      .attr('class','value-label')
      .attr('x', d => {
        const v=view==='rate'?d.rate:d.change;
        return v>=0?x(v)+6:x(v)-6;
      })
      .attr('y', d=>y(d.county)+y.bandwidth()/2+4)
      .attr('text-anchor', d => (view==='rate'?d.rate:d.change)>=0?'start':'end')
      .text(d => view==='rate'?signedRate(d.rate):`${signedInt(d.change)} 人`);

    drawAnnotations(svg, data, x, y, width, height);
  }

  function drawAnnotations(svg, data, x, y, width, height) {
    const dataMap = new Map(data.map(d=>[d.county,d]));
    const notes = notesByView[view];
    const boxW = 238;
    const boxH = 68;
    const boxY = 14;
    const gutterLeft = 118;
    const gutterRight = 34;
    const available = width - gutterLeft - gutterRight;
    const gap = (available - notes.length * boxW) / (notes.length - 1);

    // 淡淡的分隔線：上方是註解帶，下方才是資料區。
    svg.append('line')
      .attr('class','annotation-band-rule')
      .attr('x1', 12).attr('x2', width - 12)
      .attr('y1', 101).attr('y2', 101);

    notes.forEach((note) => {
      const d = dataMap.get(note.county);
      if (!d) return;
      const v = view==='rate'?d.rate:d.change;
      const startX = x(v);
      const startY = y(d.county)+y.bandwidth()/2;
      const boxX = gutterLeft + note.slot * (boxW + gap);
      const boxCenterX = boxX + boxW/2;
      const boxBottomY = boxY + boxH;
      const elbowY = 116 + note.slot * 5; // 微幅錯開連線，降低交疊感

      // 引導線先從卡片往下，再斜向對應資料點；卡片不再覆蓋資料區。
      svg.append('path').attr('class','annotation-line')
        .attr('d',`M${boxCenterX},${boxBottomY} L${boxCenterX},${elbowY} L${startX},${startY}`);
      svg.append('circle').attr('class','annotation-dot')
        .attr('cx',startX).attr('cy',startY).attr('r',4.2);
      svg.append('rect').attr('class','annotation-box')
        .attr('x',boxX).attr('y',boxY).attr('width',boxW).attr('height',boxH).attr('rx',4);
      svg.append('text').attr('class','annotation-title')
        .attr('x',boxX+11).attr('y',boxY+21).text(note.title);
      const body = svg.append('text').attr('class','annotation-body')
        .attr('x',boxX+11).attr('y',boxY+41);
      note.lines.forEach((line, idx) => body.append('tspan')
        .attr('x',boxX+11).attr('dy',idx===0?0:16).text(line));
    });
  }

  render();
})();

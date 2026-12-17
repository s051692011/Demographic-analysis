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
      { county:'金門縣', title:'比例降幅最大', lines:['年增減率 −2.99%', '實際減少 4,288 人'] },
      { county:'連江縣', title:'第二高的比例降幅', lines:['年增減率 −2.36%', '但實際僅減少 329 人'] },
      { county:'臺北市', title:'比例降幅第三，但人數最多', lines:['年增減率 −2.06%', '實際減少 51,362 人'] },
      { county:'桃園市', title:'成長幅度最高', lines:['年增減率 +0.70%', '實際增加 16,458 人'] }
    ],
    change: [
      { county:'臺北市', title:'實際減少人數最多', lines:['一年少 51,362 人', '年增減率 −2.06%'] },
      { county:'彰化縣', title:'第二大的實際減少量', lines:['一年少 15,469 人', '年增減率 −1.26%'] },
      { county:'桃園市', title:'實際增加人數最多', lines:['一年增加 16,458 人', '年增減率 +0.70%'] },
      { county:'臺中市', title:'第二大的實際增加量', lines:['一年增加 7,864 人', '年增減率 +0.27%'] }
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

  function renderAnnotationBand(notes) {
    const band = document.getElementById('annotationBand');
    band.innerHTML = '';
    notes.forEach((note, i) => {
      const card = document.createElement('article');
      card.className = 'annotation-card';
      card.innerHTML = `
        <div class="num">${i+1}</div>
        <div class="card-copy">
          <h3>${note.title}</h3>
          <p>${note.lines[0]}<br>${note.lines[1]}</p>
        </div>`;
      band.appendChild(card);
    });
  }

  function render() {
    document.getElementById('chartKicker').textContent = copy[view].kicker;
    document.getElementById('chartTitle').textContent = copy[view].title;
    document.getElementById('viewNote').textContent = copy[view].note;
    document.getElementById('takeawayText').textContent = copy[view].takeaway;

    const notes = notesByView[view];
    renderAnnotationBand(notes);
    const noteIndex = new Map(notes.map((n,i)=>[n.county,i+1]));

    const data = [...raw].sort((a,b) => {
      const av = view === 'rate' ? a.rate : a.change;
      const bv = view === 'rate' ? b.rate : b.change;
      return d3.ascending(av, bv);
    });

    const chart = d3.select('#chart');
    chart.selectAll('*').remove();

    const width = 1320;
    const rowH = 30;
    const margin = {top: 50, right: 155, bottom: 55, left: 108};
    const height = margin.top + margin.bottom + data.length * rowH;
    const svg = chart.append('svg').attr('viewBox', `0 0 ${width} ${height}`);

    const values = data.map(d => view === 'rate' ? d.rate : d.change);
    let min = d3.min(values), max = d3.max(values);
    if (view === 'rate') { min = Math.min(min, -3.5); max = Math.max(max, 1.0); }
    else { min = Math.min(min, -55000); max = Math.max(max, 20000); }

    const x = d3.scaleLinear().domain([min,max]).nice().range([margin.left, width - margin.right]);
    const y = d3.scaleBand().domain(data.map(d=>d.county)).range([margin.top, height-margin.bottom]).padding(.28);

    const axisFmt = d => view === 'rate'
      ? `${d}%`
      : (Math.abs(d)>=10000 ? `${d<0?'−':''}${Math.abs(d/10000).toFixed(1)}萬` : `${d}`);

    svg.append('g').attr('class','grid').attr('transform',`translate(0,${margin.top-12})`)
      .call(d3.axisTop(x).ticks(8).tickSize(-(height-margin.top-margin.bottom+12)).tickFormat(''));
    svg.append('g').attr('class','axis').attr('transform',`translate(0,${margin.top-12})`)
      .call(d3.axisTop(x).ticks(8).tickFormat(axisFmt)).call(g=>g.select('.domain').remove());
    svg.append('g').attr('class','axis').attr('transform',`translate(${margin.left},0)`)
      .call(d3.axisLeft(y).tickSize(0)).call(g=>g.select('.domain').remove());
    svg.append('line').attr('class','zero-line').attr('x1',x(0)).attr('x2',x(0)).attr('y1',margin.top-4).attr('y2',height-margin.bottom);

    svg.selectAll('.bar').data(data).join('rect')
      .attr('class', d => `bar ${noteIndex.has(d.county)?'highlight':''}`)
      .attr('x', d => x(Math.min(0, view==='rate'?d.rate:d.change)))
      .attr('y', d => y(d.county))
      .attr('width', d => Math.abs(x(view==='rate'?d.rate:d.change)-x(0)))
      .attr('height', y.bandwidth())
      .attr('fill', d => d.rate >= 0 ? '#1b6e3a' : '#a3221f')
      .on('mousemove', (event,d) => {
        tooltip.style('opacity',1).style('left',`${event.clientX}px`).style('top',`${event.clientY}px`)
          .html(`<strong>${d.county}</strong><br>2024：${fmtInt(d.population_2024)} 人<br>2025：${fmtInt(d.population_2025)} 人<br>實際增減：${signedInt(d.change)} 人<br>年增減率：${signedRate(d.rate)}`);
      })
      .on('mouseleave',()=>tooltip.style('opacity',0));

    svg.selectAll('.value-label').data(data).join('text')
      .attr('class','value-label')
      .attr('x', d => {
        const v=view==='rate'?d.rate:d.change;
        return v>=0?x(v)+7:x(v)-7;
      })
      .attr('y', d=>y(d.county)+y.bandwidth()/2+4)
      .attr('text-anchor', d => (view==='rate'?d.rate:d.change)>=0?'start':'end')
      .text(d => view==='rate'?signedRate(d.rate):`${signedInt(d.change)} 人`);

    // Only numbered markers remain inside the chart. The explanatory cards are outside SVG.
    const marked = data.filter(d => noteIndex.has(d.county));
    const marker = svg.selectAll('.marker-g').data(marked).join('g').attr('class','marker-g')
      .attr('transform', d => {
        const v = view==='rate'?d.rate:d.change;
        const xx = v>=0 ? x(v)+62 : x(v)-62;
        const yy = y(d.county)+y.bandwidth()/2;
        return `translate(${xx},${yy})`;
      });
    marker.append('circle').attr('r',11).attr('class','marker-circle');
    marker.append('text').attr('class','marker-text').attr('y',0.5).text(d=>noteIndex.get(d.county));
  }

  render();
})();

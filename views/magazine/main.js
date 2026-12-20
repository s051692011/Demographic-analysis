(() => {
  const raw = window.populationData || [];
  const fmtInt = d3.format(',');
  const fmtRate = d3.format('+.2f');
  const metricSelect = document.getElementById('metricSelect');
  const filterSelect = document.getElementById('filterSelect');
  const sortSelect = document.getElementById('sortSelect');
  const metricHint = document.getElementById('metricHint');
  const tooltip = d3.select('#tooltip');

  const signedInt = v => `${v >= 0 ? '+' : '−'}${fmtInt(Math.abs(v))}`;
  const signedRate = v => `${fmtRate(v).replace('-', '−')}%`;
  const axisCount = v => {
    if (v === 0) return '0';
    const sign = v < 0 ? '−' : '';
    const a = Math.abs(v);
    if (a >= 10000) return `${sign}${(a / 10000).toFixed(a % 10000 === 0 ? 0 : 1)}萬`;
    return `${sign}${fmtInt(a)}`;
  };

  function filteredAndSorted() {
    const filter = filterSelect.value;
    const sort = sortSelect.value;
    let data = raw.filter(d => filter === 'all' || (filter === 'positive' ? d.rate > 0 : d.rate < 0));

    if (sort === 'rate') {
      // 只看減少時，把降幅最大的放最上面；其他情況由高到低。
      data = [...data].sort((a,b) => filter === 'negative'
        ? d3.ascending(a.rate,b.rate)
        : d3.descending(a.rate,b.rate));
    }
    if (sort === 'change') {
      data = [...data].sort((a,b) => filter === 'negative'
        ? d3.ascending(a.change,b.change)
        : d3.descending(a.change,b.change));
    }
    if (sort === 'population') data = [...data].sort((a,b) => d3.descending(a.population_2025,b.population_2025));
    if (sort === 'name') data = [...data].sort((a,b) => d3.ascending(a.county,b.county));
    return data;
  }

  function render() {
    const data = filteredAndSorted();
    const metric = metricSelect.value;
    const isRate = metric === 'rate';
    const container = d3.select('#barChart');
    container.selectAll('*').remove();

    const width = 1120;
    const rowH = 31;
    const margin = {top: 52, right: 185, bottom: 42, left: 92};
    const plotRight = width - margin.right;
    const height = margin.top + margin.bottom + Math.max(150, data.length * rowH);
    const svg = container.append('svg')
      .attr('viewBox', `0 0 ${width} ${height}`)
      .attr('role','img')
      .attr('aria-label', isRate ? '2024 到 2025 各縣市人口年增減率' : '2024 到 2025 各縣市人口實際增減人數');

    const values = data.map(d => isRate ? d.rate : d.change);
    let min = d3.min(values) ?? -1;
    let max = d3.max(values) ?? 1;
    if (isRate) {
      min = Math.min(-3.2, min);
      max = Math.max(.9, max);
    } else {
      min = Math.min(-55000, min);
      max = Math.max(20000, max);
    }

    const x = d3.scaleLinear().domain([min, max]).nice().range([margin.left, plotRight]);
    const y = d3.scaleBand().domain(data.map(d=>d.county)).range([margin.top, height-margin.bottom]).padding(.23);

    const xAxis = d3.axisTop(x)
      .ticks(isRate ? 7 : 6)
      .tickFormat(d => isRate ? `${d}%` : axisCount(d));
    const yAxis = d3.axisLeft(y).tickSize(0);

    svg.append('g').attr('class','axis').attr('transform',`translate(0,${margin.top - 12})`).call(xAxis)
      .call(g => g.select('.domain').remove());
    svg.append('g').attr('class','axis').attr('transform',`translate(${margin.left},0)`).call(yAxis)
      .call(g => g.select('.domain').remove());

    svg.append('line')
      .attr('class','zero-line')
      .attr('x1',x(0)).attr('x2',x(0))
      .attr('y1',margin.top-5).attr('y2',height-margin.bottom);

    svg.append('text')
      .attr('class','secondary-header')
      .attr('x', width - 14)
      .attr('y', margin.top - 18)
      .attr('text-anchor','end')
      .text(isRate ? '實際增減人數' : '等比例年增減率');

    svg.append('line')
      .attr('class','secondary-rule')
      .attr('x1', plotRight + 28).attr('x2', width - 8)
      .attr('y1', margin.top - 10).attr('y2', margin.top - 10);

    svg.selectAll('.bar')
      .data(data)
      .join('rect')
      .attr('class','bar')
      .attr('x', d => {
        const v = isRate ? d.rate : d.change;
        return x(Math.min(0,v));
      })
      .attr('y', d => y(d.county))
      .attr('width', d => {
        const v = isRate ? d.rate : d.change;
        return Math.abs(x(v)-x(0));
      })
      .attr('height', y.bandwidth())
      .attr('fill', d => (isRate ? d.rate : d.change) >= 0 ? '#dc2626' : '#2563eb')
      .style('fill', d => (isRate ? d.rate : d.change) >= 0 ? '#dc2626' : '#2563eb')
      .on('click', function(){const selected=d3.select(this).classed('focused-mark');svg.selectAll('.bar').classed('focused-mark',false);d3.select(this).classed('focused-mark',!selected);})
      .on('mousemove', (event,d) => {
        tooltip
          .style('opacity',1)
          .style('left',`${event.clientX}px`)
          .style('top',`${event.clientY}px`)
          .html(`<strong>${d.county}</strong><br>2024：${fmtInt(d.population_2024)} 人<br>2025：${fmtInt(d.population_2025)} 人<br>實際增減：${signedInt(d.change)} 人<br>等比例年增減率：${signedRate(d.rate)}`);
      })
      .on('mouseleave', () => tooltip.style('opacity',0));

    svg.selectAll('.value-label')
      .data(data)
      .join('text')
      .attr('class','value-label')
      .attr('x', d => {
        const v = isRate ? d.rate : d.change;
        return v >= 0 ? x(v)+7 : x(v)-7;
      })
      .attr('y', d => y(d.county)+y.bandwidth()/2+4)
      .attr('text-anchor', d => {
        const v = isRate ? d.rate : d.change;
        return v >= 0 ? 'start' : 'end';
      })
      .text(d => isRate ? signedRate(d.rate) : `${signedInt(d.change)} 人`);

    svg.selectAll('.secondary-label')
      .data(data)
      .join('text')
      .attr('class','secondary-label')
      .attr('x', width - 14)
      .attr('y', d => y(d.county)+y.bandwidth()/2+4)
      .attr('text-anchor','end')
      .text(d => isRate ? `${signedInt(d.change)} 人` : signedRate(d.rate));

    if (isRate) {
      metricHint.innerHTML = '目前以 <strong>「年增減率」</strong>作為長條尺度：每個縣市都用 2024 年人口當分母，因此屬於等比例比較；右側同時保留<strong>實際增減人數</strong>。';
    } else {
      metricHint.innerHTML = '目前以 <strong>「實際增減人數」</strong>作為長條尺度，可以看出哪裡實際多／少最多人；右側仍保留<strong>等比例年增減率</strong>，避免忽略人口基數差異。';
    }
  }

  metricSelect.addEventListener('change', render);
  filterSelect.addEventListener('change', render);
  sortSelect.addEventListener('change', render);
  render();
})();

// Dashboard ka "Performance Overview" graph (amCharts 5 library)
// Do halat: "live" (CPU, Memory, Storage) aur "sample" (6 mahine)

const perfNames = ['CPU', 'Memory', 'Storage', 'Network'];   // Network Gbps mein, baqi % mein
const perfColors = isDark ? [0x7c9cf5, 0x34d399, 0xfbbf24, 0xc084fc] : [0x4150a0, 0x0f766e, 0xd97706, 0x9333ea];

let perfMode = 'live';
let perfShow = 'All';    // kaunsi line dikhani hai
let liveRows = [];       // pichle 5 minute: {date, CPU, Memory, Storage, Network}
let stale = false;       // user peeche dekh raha ho to graph roko
let root = null, xAxis = null, yPercent = null, yNet = null, seriesList = [];
let outlines = [];   // kaali outline wali lines

// Naya point yaad rakhna
function addReading() {
  const now = Math.floor(Date.now() / 1000) * 1000;

  if (!liveRows.length) {   // pehli dafa: C ki history se
    const data = sim.history || [sim.cpu, sim.memory, sim.storage, sim.inbound];
    const n = data[0].length;
    for (let i = 0; i < n; i++) {
      liveRows.push({ date: now - (n - 1 - i) * 1000, CPU: data[0][i], Memory: data[1][i], Storage: data[2][i], Network: data[3] ? data[3][i] : null });
    }
    return null;
  }
  if (now <= liveRows[liveRows.length - 1].date) return null;

  const row = { date: now, CPU: last(sim.cpu), Memory: last(sim.memory), Storage: last(sim.storage), Network: last(sim.inbound) };
  liveRows.push(row);
  if (liveRows.length > 300) liveRows.shift();
  return row;
}

function buildChart() {
  if (root) root.dispose();
  root = am5.Root.new('perfChart');

  const themes = [
    am5themes_Animated.new(root),
    am5themes_Adaptive.new(root, { baseColor: 0x4150a0, baseColor2: 0xf0825a, count: 10, mapShade: true, keepContrast: true }),
    am5themes_ResponsiveMax.new(root)
  ];
  if (isDark) themes.push(am5themes_Dark.new(root));
  root.setThemes(themes);

  const chart = root.container.children.push(am5xy.XYChart.new(root, {
    panX: true,
    panY: true,
    wheelX: 'panX',
    wheelY: 'zoomX',      // mouse ka pahiya: zoom
    pinchZoomX: true,
    paddingLeft: 0
  }));

  xAxis = chart.xAxes.push(am5xy.DateAxis.new(root, {
    maxDeviation: 0.1,
    groupData: false,
    baseInterval: { timeUnit: perfMode === 'live' ? 'second' : 'day', count: 1 },
    renderer: am5xy.AxisRendererX.new(root, { minorGridEnabled: true, minGridDistance: 70 }),
    tooltip: am5.Tooltip.new(root, {})     // neeche tareekh ya waqt
  }));

  yPercent = chart.yAxes.push(am5xy.ValueAxis.new(root, {
    maxDeviation: 0.2,
    renderer: am5xy.AxisRendererY.new(root, {})
  }));

  // Network ka alag scale (Gbps), daayen taraf
  yNet = null;
  if (perfMode === 'live') {
    const right = am5xy.AxisRendererY.new(root, { opposite: true });
    right.grid.template.set('visible', false);
    yNet = chart.yAxes.push(am5xy.ValueAxis.new(root, { min: 0, numberFormat: "#' Gbps'", renderer: right }));
  }

  // har line ke neeche aik moti kaali line: ye black outline banati hai
  function makeLine(name, axis, options, width) {
    options.name = name;
    options.xAxis = xAxis;
    options.yAxis = axis;
    options.valueYField = perfMode === 'live' ? name : 'value';
    options.valueXField = 'date';
    const series = chart.series.push(am5xy.LineSeries.new(root, options));
    series.strokes.template.setAll({ strokeWidth: width, lineJoin: 'round', lineCap: 'round' });
    return series;
  }

  const names = perfMode === 'live' ? perfNames : ['Value'];
  outlines = [];

  seriesList = names.map(function (name, i) {
    const color = am5.color(perfColors[i]);
    const axis = name === 'Network' ? yNet : yPercent;

    outlines.push(makeLine(name, axis, { stroke: am5.color(0x000000) }, 6));

    return makeLine(name, axis, {
      stroke: color,
      fill: color,
      tooltip: am5.Tooltip.new(root, {
        pointerOrientation: 'horizontal',
        labelText: perfMode !== 'live' ? '{valueY}' : name === 'Network' ? '{name}: {valueY} Gbps' : '{name}: {valueY}%'
      })
    }, 3);
  });

  const cursor = chart.set('cursor', am5xy.XYCursor.new(root, { xAxis: xAxis, behavior: 'none' }));
  cursor.lineY.set('visible', false);

  chart.set('scrollbarX', am5.Scrollbar.new(root, { orientation: 'horizontal', marginBottom: 14 }));

  if (perfMode === 'live') {
    outlines.concat(seriesList).forEach(function (series) { series.data.setAll(liveRows.slice()); });
    stale = false;
  } else {
    const first = new Date(sampleStart + 'T00:00:00');
    const rows = sampleValues.map(function (value, i) {
      return { date: new Date(first.getFullYear(), first.getMonth(), first.getDate() + i).getTime(), value: value };
    });
    outlines[0].data.setAll(rows);
    seriesList[0].data.setAll(rows);
  }

  showSeries();
  chart.appear(1000, 100);
}

// All / CPU / Memory / Storage / Network
function showSeries() {
  seriesList.forEach(function (series, i) {
    const visible = perfMode !== 'live' || perfShow === 'All' || perfShow === perfNames[i];
    series.fills.template.setAll({ visible: true, fillOpacity: seriesList.length > 1 && perfShow === 'All' ? 0.06 : 0.2 });
    if (visible) { outlines[i].show(); series.show(); } else { outlines[i].hide(); series.hide(); }
  });

  // jo line nahi dikh rahi us ka scale bhi chhupa do
  if (yNet) {
    yNet.set('visible', perfShow === 'All' || perfShow === 'Network');
    yPercent.set('visible', perfShow !== 'Network');
  }
}

// common.js har naye data par (app.js ke zariye) bulata hai
function drawPerformance() {
  const row = addReading();

  if (!root) { buildChart(); return; }
  if (perfMode !== 'live' || !row) return;

  if (xAxis.get('end', 1) < 0.999) { stale = true; return; }

  outlines.concat(seriesList).forEach(function (series) {
    if (stale) {
      series.data.setAll(liveRows.slice());
    } else {
      series.data.push(row);
      if (series.data.length > 300) series.data.removeIndex(0);
    }
  });
  stale = false;
}

function choose(group, button) {
  document.querySelector(group + ' .selected').classList.remove('selected');
  button.classList.add('selected');
}

document.querySelectorAll('#seriesButtons button').forEach(function (button) {
  button.onclick = function () {
    perfShow = button.dataset.show;
    choose('#seriesButtons', button);
    showSeries();
  };
});

document.querySelectorAll('#modeButtons button').forEach(function (button) {
  button.onclick = function () {
    perfMode = button.dataset.mode;
    choose('#modeButtons', button);
    document.getElementById('seriesButtons').style.visibility = perfMode === 'live' ? '' : 'hidden';
    buildChart();
  };
});

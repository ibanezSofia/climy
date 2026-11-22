const SVG_NS = "http://www.w3.org/2000/svg";
const WIDTH = 720;
const HEIGHT = 240;
const PADDING = { top: 19, right: 24, bottom: 32, left: 30 };

function createSvgElement(tag, attributes = {}) {
  const element = document.createElementNS(SVG_NS, tag);
  for (const [name, value] of Object.entries(attributes)) {
    element.setAttribute(name, String(value));
  }
  return element;
}

function addLabel(svg, x, y, text, anchor = "middle") {
  const label = createSvgElement("text", {
    x,
    y,
    "text-anchor": anchor,
    class: "chart-label",
  });
  label.textContent = text;
  svg.append(label);
}

export function renderTemperatureChart(svg, items) {
  renderLineChart(svg, [
    { values: items.map((item) => item.temperature), className: "" },
  ], items.map((item) => item.time), true);
}

export function renderDailyChart(svg, items) {
  renderLineChart(svg, [
    { values: items.map((item) => item.high), className: "" },
    { values: items.map((item) => item.low), className: " chart-line--low" },
  ], items.map((item) => item.label), false);
}

function renderLineChart(svg, series, labels, showHourlyLabels) {
  svg.replaceChildren();
  const allValues = series.flatMap((line) => line.values);
  if (labels.length === 0 || allValues.some((value) => !Number.isFinite(value))) {
    addLabel(svg, WIDTH / 2, HEIGHT / 2, "No hay datos para mostrar.");
    return;
  }

  const min = Math.floor(Math.min(...allValues) - 2);
  const max = Math.ceil(Math.max(...allValues) + 2);
  const plotWidth = WIDTH - PADDING.left - PADDING.right;
  const plotHeight = HEIGHT - PADDING.top - PADDING.bottom;
  const yFor = (value) => PADDING.top + ((max - value) / Math.max(max - min, 1)) * plotHeight;
  const xFor = (index) => PADDING.left + (labels.length === 1 ? plotWidth / 2 : (index / (labels.length - 1)) * plotWidth);

  for (let step = 0; step <= 3; step += 1) {
    const y = PADDING.top + (plotHeight / 3) * step;
    const value = Math.round(max - ((max - min) / 3) * step);
    svg.append(createSvgElement("line", {
      x1: PADDING.left,
      x2: WIDTH - PADDING.right,
      y1: y,
      y2: y,
      class: "chart-grid-line",
    }));
    addLabel(svg, PADDING.left - 8, y + 4, `${value}°`, "end");
  }

  series.forEach((line) => {
    const path = line.values.map((value, index) => `${index === 0 ? "M" : "L"}${xFor(index)},${yFor(value)}`).join(" ");
    svg.append(createSvgElement("path", {
      d: path,
      class: `chart-line${line.className}`,
    }));

    line.values.forEach((value, index) => {
      svg.append(createSvgElement("circle", {
        cx: xFor(index),
        cy: yFor(value),
        r: labels.length > 10 ? 2 : 3.5,
        class: `chart-point${line.className ? " chart-point--low" : ""}`,
      }));
    });
  });

  const labelStep = showHourlyLabels ? 4 : 1;
  labels.forEach((label, index) => {
    if (index % labelStep === 0 || index === labels.length - 1) {
      addLabel(svg, xFor(index), HEIGHT - 7, label);
    }
  });
}

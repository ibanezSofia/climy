const weatherDescriptions = new Map([
  [0, ["Despejado", "☀"]],
  [1, ["Mayormente despejado", "🌤"]],
  [2, ["Parcialmente nublado", "⛅"]],
  [3, ["Nublado", "☁"]],
  [45, ["Con niebla", "🌫"]],
  [48, ["Niebla con escarcha", "🌫"]],
  [51, ["Llovizna ligera", "🌦"]],
  [53, ["Llovizna", "🌦"]],
  [55, ["Llovizna intensa", "🌧"]],
  [56, ["Llovizna helada", "🌧"]],
  [57, ["Llovizna helada intensa", "🌧"]],
  [61, ["Lluvia ligera", "🌧"]],
  [63, ["Lluvia", "🌧"]],
  [65, ["Lluvia intensa", "🌧"]],
  [66, ["Lluvia helada", "🌧"]],
  [67, ["Lluvia helada intensa", "🌧"]],
  [71, ["Nieve ligera", "🌨"]],
  [73, ["Nevadas", "🌨"]],
  [75, ["Nieve intensa", "❄"]],
  [77, ["Granos de nieve", "❄"]],
  [80, ["Chaparrones ligeros", "🌦"]],
  [81, ["Chaparrones", "🌧"]],
  [82, ["Chaparrones intensos", "🌧"]],
  [85, ["Nieve intermitente", "🌨"]],
  [86, ["Nevadas intensas", "❄"]],
  [95, ["Tormenta", "⛈"]],
  [96, ["Tormenta con granizo", "⛈"]],
  [99, ["Tormenta fuerte con granizo", "⛈"]],
]);

export function describeWeather(code) {
  return weatherDescriptions.get(code) || ["Condiciones variables", "☁"];
}

export function formatTemperature(value) {
  return `${Math.round(value)}°`;
}

export function formatHour(value) {
  return value.slice(11, 16);
}

export function formatDay(value, options = { weekday: "short", day: "numeric" }) {
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("es-AR", options).format(new Date(year, month - 1, day));
}


const configuredBase = window.CLIMY_API_BASE;

export const API_BASE = typeof configuredBase === "string" && configuredBase.trim()
  ? configuredBase.replace(/\/+$/, "")
  : "http://127.0.0.1:5000/api";

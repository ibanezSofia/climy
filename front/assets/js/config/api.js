const configuredBase = window.CLIMY_API_BASE;

export const API_BASE = typeof configuredBase === "string" && configuredBase.trim()
  ? configuredBase.replace(/\/+$/, "")
  : isLocalStaticServer()
    ? `${window.location.protocol}//${window.location.hostname}:5000/api`
    : `${window.location.origin}/api`;

function isLocalStaticServer() {
  return (
    ["127.0.0.1", "localhost"].includes(window.location.hostname)
    && ["5500", "5501"].includes(window.location.port)
  );
}

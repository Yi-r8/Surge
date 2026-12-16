// VPS 详情面板：华为新加坡 + 阿里香港
// 参数由模块传入：sg=新加坡IP, hk=香港IP, token=状态接口令牌
const args = {};
($argument || "").split("&").forEach(kv => {
  const i = kv.indexOf("=");
  if (i > 0) args[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1));
});

function fmtBytes(n) {
  if (n >= 1073741824) return (n / 1073741824).toFixed(2) + " GB";
  if (n >= 1048576) return (n / 1048576).toFixed(0) + " MB";
  return (n / 1024).toFixed(0) + " KB";
}
function fmtUptime(s) {
  const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
  return d > 0 ? `${d}天${h}小时` : `${h}小时${m}分`;
}
function line(name, d) {
  if (!d) return `${name}  ❌ 连不上`;
  const memPct = Math.round(d.mem_used / d.mem_total * 100);
  const diskPct = Math.round(d.disk_used / d.disk_total * 100);
  return [
    `${name}  ⏱${fmtUptime(d.uptime)}`,
    `CPU ${d.cpu}% · 负载 ${d.load[0]} · 内存 ${fmtBytes(d.mem_used)}/${fmtBytes(d.mem_total)} (${memPct}%)`,
    `磁盘 ${fmtBytes(d.disk_used)}/${fmtBytes(d.disk_total)} (${diskPct}%) · 本月 ↓${fmtBytes(d.month_rx)} ↑${fmtBytes(d.month_tx)}`,
  ].join("\n");
}
function fetchOne(ip) {
  return new Promise(resolve => {
    $httpClient.get({ url: `http://${ip}/status?token=${args.token}`, timeout: 8 }, (err, resp, data) => {
      if (err || !data) return resolve(null);
      try { resolve(JSON.parse(data)); } catch (e) { resolve(null); }
    });
  });
}

Promise.all([fetchOne(args.sg), fetchOne(args.hk)]).then(([sg, hk]) => {
  $done({
    title: "VPS 详情",
    content: line("🇸🇬 新加坡·华为", sg) + "\n" + line("🇭🇰 香港·阿里", hk),
    icon: "server.rack",
    "icon-color": "#5B8DEF",
  });
});

/*
 * IP 纯净度 · 批量测组 — Surge 面板脚本
 * 测一个策略组里全部节点：ippure + ip-api + ipquery 三源投票，按纯净度排序。
 * $argument：Group=<策略组名>&Key=<可选,http-api 密钥兜底>&MarkIP=<true/false>&TopN=<显示前几名>
 * 拿组内成员优先用 $httpAPI（免鉴权），不可用时才用 Key 调 127.0.0.1:6170。
 * 流程：调本机 Surge 接口拿组内成员 → 过滤伪节点/子组/DIRECT 等 → 并发 3 逐节点测 → 排序显示。
 * 结果缓存到 $persistentStore，整组测失败时显示上次缓存（面板脚本只能 $done 一次，做不到先显缓存再更新）。
 */

var args = parseArgument(typeof $argument === "string" ? $argument : "");
var CACHE_KEY = "ip-purity-batch-" + args.group;

// 自动刷新且缓存不到 50 分钟：直接显示缓存，避免每小时整组重测打爆 ippure；手动点刷新真测
var trigger = typeof $trigger !== "undefined" ? $trigger : "";
if (trigger === "auto-interval") {
  var cached0 = readCache();
  if (cached0 && Date.now() - cached0.t < 50 * 60000) {
    $done({ title: "IP 纯净度 · " + args.group, content: cached0.content, style: "info" });
  } else {
    fetchGroup();
  }
} else {
  fetchGroup();
}

function readCache() {
  try {
    if (typeof $persistentStore !== "undefined") {
      var raw = $persistentStore.read(CACHE_KEY);
      if (raw) return JSON.parse(raw);
    }
  } catch (e) {}
  return null;
}

function fetchGroup() {
  if (typeof $httpAPI !== "undefined") {
    return $httpAPI("GET", "/v1/policy_groups", null, function (data) {
      handleGroups(data && typeof data === "object" ? data : null);
    });
  }
  if (!args.key) return finishWithCache("此环境无 $httpAPI，需在参数里填 Key");
  $httpClient.get(
    {
      url: "http://127.0.0.1:6170/v1/policy_groups",
      headers: { Accept: "application/json", "X-Key": args.key },
      timeout: 8,
      policy: "DIRECT",
      "auto-cookie": false
    },
    function (error, response, body) {
      var data = null;
      if (!error) {
        var status = Number(response && (response.status || response.statusCode));
        if (status >= 200 && status < 300) {
          try { data = JSON.parse(body); } catch (e) { data = null; }
        }
      }
      handleGroups(data);
    }
  );
}

function handleGroups(data) {
      if (!data || typeof data !== "object") return finishWithCache("拿不到策略组列表，检查 Key 是否正确");
      var members = data[args.group];
      if (!members || !members.length) {
        return finishWithCache("组「" + args.group + "」不存在或为空，检查 Group 参数");
      }
      var nodes = members.filter(isRealNode).map(function (m) { return m.name; });
      var skipped = members.length - nodes.length;
      if (!nodes.length) return finishWithCache("组「" + args.group + "」里没有可测节点");
      fetchIdentifiers(nodes, skipped);
}

// policy-path 外部组节点不能用名字引用，$httpClient policy 须传 identifier（官方文档）
function fetchIdentifiers(nodes, skipped) {
  function done(map) { runBatch(nodes, skipped, map || {}); }
  function build(data) {
    var map = {};
    var list = data && data["external-policies"];
    if (list && list.length) {
      list.forEach(function (e) {
        if (e && e.name && e.identifier && e.group === args.group) map[e.name] = e.identifier;
      });
    }
    return map;
  }
  if (typeof $httpAPI !== "undefined") {
    // $httpAPI GET 的 body 会转成 query string
    return $httpAPI("GET", "/v1/policies", { include_external: "true" }, function (data) {
      done(build(data && typeof data === "object" ? data : null));
    });
  }
  if (!args.key) return done({});
  $httpClient.get(
    { url: "http://127.0.0.1:6170/v1/policies?include_external=true",
      headers: { Accept: "application/json", "X-Key": args.key },
      timeout: 8, policy: "DIRECT", "auto-cookie": false },
    function (error, response, body) {
      var data = null;
      if (!error) { try { data = JSON.parse(body); } catch (e) {} }
      done(build(data));
    }
  );
}

// 过滤规则：子组、DIRECT/REJECT 等内置项、信息伪节点都不测
function isRealNode(m) {
  if (!m || !m.name || m.isGroup) return false;
  if (m.enabled === false) return false;
  var name = String(m.name);
  if (/^(DIRECT|REJECT|REJECT-DROP|REJECT-TINYGIF)$/i.test(name)) return false;
  // 信息伪节点特征：流量/套餐/官网/到期/重置/扩容/更新提示等
  if (/剩余流量|流量[:：]|套餐|官网|防失联|到期|重置|扩容|订阅|更新|⚠|GB\s*·|·\s*\d+\s*天/.test(name)) return false;
  if (/^\d{4}-\d{2}-\d{2}/.test(name)) return false;
  return true;
}

function runBatch(nodes, skipped, idMap) {
  var results = [];
  var index = 0;
  var running = 0;
  var CONCURRENCY = 3;

  function next() {
    while (running < CONCURRENCY && index < nodes.length) {
      (function (name, delay) {
        running += 1;
        // 节点间错峰启动，减轻 ippure 限流
        setTimeout(function () {
          testNode(name, (idMap && idMap[name]) || name, function (r) {
            results.push(r);
            running -= 1;
            if (results.length >= nodes.length) finish(results, skipped);
            else next();
          });
        }, delay);
      })(nodes[index], (index % CONCURRENCY) * 300);
      index += 1;
    }
  }
  next();
}

function testNode(name, policyRef, cb) {
  getJSON("https://my.ippure.com/v1/info", policyRef, function (ippure) {
    var ip = ippure && ippure.ip ? String(ippure.ip) : "";
    if (!ip) {
      return getJSON("https://api.ipquery.io/?format=json", policyRef, function (iq) {
        if (!iq || !iq.ip) return cb({ name: name, ip: "", verdicts: [], score: null });
        queryOthers(name, policyRef, String(iq.ip), null, iq, cb);
      });
    }
    queryOthers(name, policyRef, ip, ippure, null, cb);
  });
}

function queryOthers(name, policyRef, ip, ippure, ipquerySelf, cb) {
  var pending = 2;
  var ipapi = null;
  var ipquery = ipquerySelf || null;
  if (ipquery) pending -= 1;

  function step() {
    pending -= 1;
    if (pending <= 0) cb(verdict(name, ip, ippure, ipapi, ipquery));
  }

  getJSON(
    "http://ip-api.com/json/" + encodeURIComponent(ip) +
      "?fields=status,proxy,hosting,mobile,query",
    policyRef,
    function (data) {
      ipapi = data && data.status === "success" ? data : null;
      step();
    }
  );

  if (!ipquery) {
    getJSON("https://api.ipquery.io/" + encodeURIComponent(ip) + "?format=json", policyRef, function (data) {
      ipquery = data && data.risk ? data : null;
      step();
    });
  }
}

// 三源投票，逻辑与单节点版一致
function verdict(name, ip, ippure, ipapi, ipquery) {
  var verdicts = [];
  var score = null;
  if (ippure) {
    if (typeof ippure.fraudScore === "number") score = ippure.fraudScore;
    if (typeof ippure.isResidential === "boolean") {
      verdicts.push(ippure.isResidential ? "residential" : "datacenter");
    }
  }
  if (ipapi) verdicts.push(ipapi.hosting || ipapi.proxy ? "datacenter" : "residential");
  if (ipquery && ipquery.risk) {
    var r = ipquery.risk;
    verdicts.push(r.is_datacenter || r.is_vpn || r.is_proxy || r.is_tor ? "datacenter" : "residential");
  }
  var res = verdicts.filter(function (v) { return v === "residential"; }).length;
  return { name: name, ip: ip, verdicts: verdicts, res: res, dc: verdicts.length - res, score: score };
}

function finish(results, skipped) {
  // 排序：住宅票多优先 → 机房票少 → ippure 风险低（无分排后）→ 查不到的沉底
  results.sort(function (a, b) {
    var aOk = a.ip ? 0 : 1, bOk = b.ip ? 0 : 1;
    if (aOk !== bOk) return aOk - bOk;
    if (b.res !== a.res) return b.res - a.res;
    if (a.dc !== b.dc) return a.dc - b.dc;
    var as = a.score === null ? 999 : a.score;
    var bs = b.score === null ? 999 : b.score;
    return as - bs;
  });

  var resNodes = results.filter(function (r) { return r.ip && r.dc === 0 && r.res > 0; }).length;
  var lines = [];
  var shown = results.slice(0, args.topN);
  shown.forEach(function (r, i) {
    if (!r.ip) {
      lines.push((i + 1) + ". " + r.name + "  ⚪ 查不到");
      return;
    }
    var icon = r.dc === 0 && r.res > 0 ? "🟢" : r.res === 0 && r.dc > 0 ? "🔴" : "🟡";
    lines.push(
      (i + 1) + ". " + r.name + " " + icon + " " + r.res + "/" + r.verdicts.length +
      " 风险" + (r.score === null ? "--" : Math.round(r.score)) +
      " " + (args.markIP ? maskIP(r.ip) : r.ip)
    );
  });
  lines.push(
    "共 " + results.length + " 个节点，" + resNodes + " 个住宅" +
    (skipped ? "（跳过伪节点/子组 " + skipped + "）" : "")
  );

  var content = lines.join("\n");
  try {
    if (typeof $persistentStore !== "undefined") {
      $persistentStore.write(JSON.stringify({ t: Date.now(), content: content }), CACHE_KEY);
    }
  } catch (e) {}

  $done({
    title: "IP 纯净度 · " + args.group,
    content: content,
    style: resNodes > 0 ? "good" : "alert"
  });
}

function finishWithCache(reason) {
  var cached = readCache();
  if (cached && cached.content) {
    var mins = Math.round((Date.now() - cached.t) / 60000);
    return $done({
      title: "IP 纯净度 · " + args.group,
      content: "⚠️ " + reason + "\n以下为 " + mins + " 分钟前缓存：\n" + cached.content,
      style: "alert"
    });
  }
  $done({ title: "IP 纯净度 · 批量测组", content: reason, style: "error" });
}

function getJSON(url, policy, cb) {
  $httpClient.get(
    {
      url: url,
      headers: { Accept: "application/json", "User-Agent": "Surge IP Purity Batch Panel" },
      timeout: 8,
      policy: policy,
      "auto-cookie": false
    },
    function (error, response, body) {
      if (error) return cb(null);
      var status = Number(response && (response.status || response.statusCode));
      if (status < 200 || status >= 300) return cb(null);
      try { cb(JSON.parse(body)); } catch (e) { cb(null); }
    }
  );
}

function parseArgument(input) {
  // 从尾部依次剥 TopN / MarkIP / Key，剩下的 Group= 部分即组名（组名可含特殊字符）
  var topN = 10, markIP = true, key = "", group = "主代理-Niva";
  var rest = input;
  var m = rest.match(/&TopN=(\d+)$/);
  if (m) { topN = parseInt(m[1], 10) || 10; rest = rest.slice(0, m.index); }
  m = rest.match(/&MarkIP=(true|false)$/i);
  if (m) { markIP = m[1].toLowerCase() === "true"; rest = rest.slice(0, m.index); }
  m = rest.match(/&Key=([^&]*)$/);
  if (m) { key = m[1].trim(); rest = rest.slice(0, m.index); }
  if (rest.indexOf("Group=") === 0) group = rest.slice(6).trim() || group;
  return { group: group, key: key, markIP: markIP, topN: Math.max(1, Math.min(topN, 50)) };
}

function maskIP(ip) {
  if (ip.indexOf(".") >= 0) {
    var p = ip.split(".");
    if (p.length === 4) return p[0] + "." + p[1] + ".••." + p[3];
    return ip;
  }
  var v6 = ip.split(":");
  if (v6.length >= 4) return v6.slice(0, 2).join(":") + ":••:" + v6.slice(-1)[0];
  return ip;
}

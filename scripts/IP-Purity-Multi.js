/*
 * IP 纯净度 · 多源对照 — Surge 面板脚本
 * 数据源：ippure (my.ippure.com/v1/info) + ip-api.com + ipquery.io
 * $argument：Proxy=<策略组或节点>&MarkIP=<true/false>
 * 先经所选策略请求 ippure 拿到出口 IP，再用该 IP 查另外两源，保证三源查的是同一个 IP。
 */

var args = parseArgument(typeof $argument === "string" ? $argument : "");
var policy = args.policy;
var markIP = args.markIP;

function getJSON(url, cb) {
  $httpClient.get(
    {
      url: url,
      headers: { Accept: "application/json", "User-Agent": "Surge IP Purity Multi Panel" },
      timeout: 8,
      policy: policy,
      "auto-cookie": false
    },
    function (error, response, body) {
      if (error) return cb(null);
      var status = Number(response && (response.status || response.statusCode));
      if (status < 200 || status >= 300) return cb(null);
      try {
        cb(JSON.parse(body));
      } catch (e) {
        cb(null);
      }
    }
  );
}

// policy-path 外部组节点不能用名字引用：若 Proxy 是外部节点名，换成 identifier 再测
resolvePolicy(function () {
getJSON("https://my.ippure.com/v1/info", function (ippure) {
  var ip = ippure && ippure.ip ? String(ippure.ip) : "";
  if (!ip) {
    // ippure 拿不到出口 IP 时，用 ipquery 自查兜底
    return getJSON("https://api.ipquery.io/?format=json", function (iq) {
      if (!iq || !iq.ip) return finish(null, null, null, "");
      queryOthers(String(iq.ip), null, iq);
    });
  }
  queryOthers(ip, ippure, null);
});
});

function resolvePolicy(cb) {
  if (typeof $httpAPI === "undefined" || /^(DIRECT|REJECT.*)$/i.test(policy)) return cb();
  $httpAPI("GET", "/v1/policies", { include_external: "true" }, function (data) {
    var list = data && data["external-policies"];
    if (list && list.length) {
      for (var i = 0; i < list.length; i++) {
        if (list[i] && list[i].name === policy && list[i].identifier) {
          policy = list[i].identifier;
          break;
        }
      }
    }
    cb();
  });
}

function queryOthers(ip, ippure, ipquerySelf) {
  var pending = 2;
  var ipapi = null;
  var ipquery = ipquerySelf || null;
  if (ipquery) pending -= 1;

  function step() {
    pending -= 1;
    if (pending <= 0) finish(ippure, ipapi, ipquery, ip);
  }

  getJSON(
    "http://ip-api.com/json/" + encodeURIComponent(ip) +
      "?fields=status,country,countryCode,city,isp,org,as,proxy,hosting,mobile,query",
    function (data) {
      ipapi = data && data.status === "success" ? data : null;
      step();
    }
  );

  if (!ipquery) {
    getJSON("https://api.ipquery.io/" + encodeURIComponent(ip) + "?format=json", function (data) {
      ipquery = data && data.risk ? data : null;
      step();
    });
  }
}

function finish(ippure, ipapi, ipquery, ip) {
  if (!ip) {
    return $done({
      title: "IP 纯净度 · 多源对照",
      content: "查不到出口 IP\n三源均无响应，检查所选策略是否可用",
      style: "error"
    });
  }

  var verdicts = []; // 每源结论: "residential" | "datacenter" | null(无判断)
  var lines = [];

  // 出口与位置：优先 ippure，其次 ipquery / ip-api
  var city = "", country = "", asn = "", isp = "";
  if (ippure) {
    city = text(ippure.city);
    country = text(ippure.country);
    asn = ippure.asn ? "AS" + ippure.asn : "";
    isp = text(ippure.asOrganization);
  }
  if (!city && ipquery && ipquery.location) {
    city = text(ipquery.location.city);
    country = text(ipquery.location.country);
  }
  if (!city && ipapi) {
    city = text(ipapi.city);
    country = text(ipapi.country);
  }
  if (!asn && ipquery && ipquery.isp) asn = text(ipquery.isp.asn);
  if (!isp && ipapi) isp = text(ipapi.isp);
  if (!isp && ipquery && ipquery.isp) isp = text(ipquery.isp.isp);

  lines.push((ip.indexOf(":") >= 0 ? "IPv6  " : "IPv4  ") + (markIP ? maskIP(ip) : ip));
  lines.push("位置  " + ([city, country].filter(Boolean).join(" · ") || "-"));
  lines.push("ASN   " + (asn || "-") + (isp ? "  " + isp : ""));

  // 源 1：ippure
  if (ippure) {
    var score = typeof ippure.fraudScore === "number" ? ippure.fraudScore : null;
    var res = typeof ippure.isResidential === "boolean" ? ippure.isResidential : null;
    if (res !== null) verdicts.push(res ? "residential" : "datacenter");
    lines.push(
      "ippure   " +
        (score !== null ? "风险 " + Math.round(score) : "风险 --") +
        (res !== null ? (res ? " · 🏠住宅" : " · 🏢机房") : " · 类型未知") +
        (ip.indexOf(":") >= 0 && score === null ? "（IPv6 不评分）" : "")
    );
  } else {
    lines.push("ippure   查不到");
  }

  // 源 2：ip-api
  if (ipapi) {
    var flags = [];
    if (ipapi.proxy) flags.push("proxy");
    if (ipapi.hosting) flags.push("hosting");
    if (ipapi.mobile) flags.push("mobile");
    verdicts.push(ipapi.hosting || ipapi.proxy ? "datacenter" : "residential");
    lines.push("ip-api   " + (flags.length ? flags.join(" + ") : "无 proxy/hosting 标记"));
  } else {
    lines.push("ip-api   查不到");
  }

  // 源 3：ipquery
  if (ipquery && ipquery.risk) {
    var r = ipquery.risk;
    var tags = [];
    if (r.is_datacenter) tags.push("datacenter");
    if (r.is_vpn) tags.push("vpn");
    if (r.is_proxy) tags.push("proxy");
    if (r.is_tor) tags.push("tor");
    if (r.is_mobile) tags.push("mobile");
    verdicts.push(r.is_datacenter || r.is_vpn || r.is_proxy || r.is_tor ? "datacenter" : "residential");
    lines.push(
      "ipquery  风险 " + (typeof r.risk_score === "number" ? r.risk_score : "--") +
        " · " + (tags.length ? tags.join(" + ") : "无机房/代理标记")
    );
  } else {
    lines.push("ipquery  查不到");
  }

  // 综合判断：有判断的源里，住宅与机房票数
  var resCount = verdicts.filter(function (v) { return v === "residential"; }).length;
  var dcCount = verdicts.filter(function (v) { return v === "datacenter"; }).length;
  var summary, style;
  if (verdicts.length === 0) {
    summary = "⚪ 无源给出类型判断";
    style = "info";
  } else if (dcCount === 0) {
    summary = "🟢 " + resCount + "/" + verdicts.length + " 源判住宅";
    style = "good";
  } else if (resCount === 0) {
    summary = "🔴 " + dcCount + "/" + verdicts.length + " 源判机房/代理";
    style = "error";
  } else {
    summary = "🟡 有分歧：住宅 " + resCount + " · 机房 " + dcCount;
    style = "alert";
  }
  lines.push("综合  " + summary);

  $done({ title: "IP 纯净度 · 多源对照", content: lines.join("\n"), style: style });
}

function parseArgument(input) {
  var marker = "&MarkIP=";
  var idx = input.lastIndexOf(marker);
  var policyPart = idx >= 0 ? input.slice(0, idx) : input;
  var markPart = idx >= 0 ? input.slice(idx + marker.length) : "true";
  if (policyPart.indexOf("Proxy=") === 0) policyPart = policyPart.slice(6);
  return {
    policy: policyPart.trim() || "DIRECT",
    markIP: String(markPart || "true").toLowerCase() === "true"
  };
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

function text(v) {
  return v === undefined || v === null ? "" : String(v).trim();
}

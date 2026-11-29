# Surge

自用 Surge 配置仓库：去广告模块、自维护分流规则和策略组图标。名称即链接（指向本仓库 raw 地址，长按可复制）。

- **维护人**：Yi-r8（模块作者署名：小慧）
- **配套**：模块多由 Loon 插件转换而来，出处见各模块内 `#!author`；图标以官方 logo 与扁平插画为主

## 📦 模块

### 去广告

| 名称 | 说明 | 版本 |
| --- | --- | ---: |
| [高德地图去广告](https://raw.githubusercontent.com/Yi-r8/Surge/main/sgmodule/Amap.sgmodule) | 过滤开屏广告、各页面推广，精简「我的」页面 | v6 |
| [哔哩哔哩 𝕏](https://raw.githubusercontent.com/Yi-r8/Surge/main/sgmodule/BilibiliFix.sgmodule) | 增强版：SponsorBlock 空降助手、1080P 高码率解锁、分区与评论优化、大会员凭证解锁 | v2 |
| [香港抖音去广告](https://raw.githubusercontent.com/Yi-r8/Surge/main/sgmodule/HKDouYin.sgmodule) | 精简左右侧边栏、移除底栏切换 | v1 |
| [红果短剧去广告](https://raw.githubusercontent.com/Yi-r8/Surge/main/sgmodule/Hongguo.sgmodule) | 去广告（已移除电商域名拦截，抖音商城不受影响） | v1.2.2 |
| [酷安去广告](https://raw.githubusercontent.com/Yi-r8/Surge/main/sgmodule/Kuan.sgmodule) | 去除开屏、信息流、话题热议、搜索热词及详情/评论区广告卡；纯规则无外部脚本 | v8 |
| [美柚去广告](https://raw.githubusercontent.com/Yi-r8/Surge/main/sgmodule/MeetYou.sgmodule) | 移除开屏、弹窗和信息流推广、青少年模式弹窗 | v2 |
| [拼多多去广告](https://raw.githubusercontent.com/Yi-r8/Surge/main/sgmodule/PDD.sgmodule) | 移除开屏、底栏多多视频、会场入口、聊天精选推荐，精简首页和个人中心 | v17 |
| [QQ音乐去广告](https://raw.githubusercontent.com/Yi-r8/Surge/main/sgmodule/QQMusic.sgmodule) | 过滤 QQ 音乐广告 | v1 |

### 工具

| 名称 | 说明 | 版本 |
| --- | --- | ---: |
| [Surge 内存面板](https://raw.githubusercontent.com/Yi-r8/Surge/main/sgmodule/SurgeMemoryPanel.sgmodule) | 策略视图面板显示引擎内存：一条进度条，实线当前占用、虚线延伸到峰值 | v8 |
| [Surge 内存详情](https://raw.githubusercontent.com/Yi-r8/Surge/main/sgmodule/SurgeMemoryPanelDetail.sgmodule) | 运行时长、启动时间、当前/峰值/最低内存、活动连接、DNS 缓存（与内存面板独立） | v6 |

安装：复制模块的 raw 链接 → Surge → 模块 → 安装新模块 → 粘贴链接。

## 🧭 分流规则

| 名称 | 用途 |
| --- | --- |
| [meta.list](https://raw.githubusercontent.com/Yi-r8/Surge/main/Rule/meta.list) | Meta 系分流（muse.ai、Meta AI、Facebook、Instagram 等 14 条）→ AIGC |
| [ai / AppleIntelligence.list](https://raw.githubusercontent.com/Yi-r8/Surge/main/Rule/AppleIntelligence.list) | Apple Intelligence 资格校验与私有云计算 → AIGC |
| [Siri.list](https://raw.githubusercontent.com/Yi-r8/Surge/main/Rule/Siri.list) | Siri 核心语音直连（走代理或 Fake-IP 会报错） |
| [BlockiOSUpdate.list](https://raw.githubusercontent.com/Yi-r8/Surge/main/Rule/BlockiOSUpdate.list) | 屏蔽 iOS 系统更新域名 |
| [lan.list](https://raw.githubusercontent.com/Yi-r8/Surge/main/Rule/lan.list) | 局域网网段直连 |
| [ip.list](https://raw.githubusercontent.com/Yi-r8/Surge/main/Rule/ip.list) | GEOIP,CN 兜底 |
| [apple-direct.list](https://raw.githubusercontent.com/Yi-r8/Surge/main/apple-rules/apple-direct.list) | Apple 服务直连（iCloud 等） |
| [apple-proxy.list](https://raw.githubusercontent.com/Yi-r8/Surge/main/apple-rules/apple-proxy.list) | Apple 服务代理（App Store 等） |

引用方式：`RULE-SET,https://raw.githubusercontent.com/Yi-r8/Surge/main/Rule/meta.list,AIGC`（把链接和策略换成实际值）。

## 🎨 图标

策略组图标共 31 个，清单见 [icons/icons.json](icons/icons.json)。

|  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- |
| <img src="https://raw.githubusercontent.com/Yi-r8/Surge/main/icons/AIGC-Flat.png" width="56" alt="AIGC-Flat"><br><sub>AIGC-Flat</sub> | <img src="https://raw.githubusercontent.com/Yi-r8/Surge/main/icons/Apple-Classic.png" width="56" alt="Apple-Classic"><br><sub>Apple-Classic</sub> | <img src="https://raw.githubusercontent.com/Yi-r8/Surge/main/icons/Apple-Flat.png" width="56" alt="Apple-Flat"><br><sub>Apple-Flat</sub> | <img src="https://raw.githubusercontent.com/Yi-r8/Surge/main/icons/BiliBili-Flat.png" width="56" alt="BiliBili-Flat"><br><sub>BiliBili-Flat</sub> | <img src="https://raw.githubusercontent.com/Yi-r8/Surge/main/icons/BiliBili.png" width="56" alt="BiliBili"><br><sub>BiliBili</sub> | <img src="https://raw.githubusercontent.com/Yi-r8/Surge/main/icons/CN.png" width="56" alt="CN"><br><sub>CN</sub> |
| <img src="https://raw.githubusercontent.com/Yi-r8/Surge/main/icons/Chuixue.png" width="56" alt="Chuixue"><br><sub>Chuixue</sub> | <img src="https://raw.githubusercontent.com/Yi-r8/Surge/main/icons/Emby-Flat.png" width="56" alt="Emby-Flat"><br><sub>Emby-Flat</sub> | <img src="https://raw.githubusercontent.com/Yi-r8/Surge/main/icons/Final-A.png" width="56" alt="Final-A"><br><sub>Final-A</sub> | <img src="https://raw.githubusercontent.com/Yi-r8/Surge/main/icons/Final-B.png" width="56" alt="Final-B"><br><sub>Final-B</sub> | <img src="https://raw.githubusercontent.com/Yi-r8/Surge/main/icons/Final-Flat.png" width="56" alt="Final-Flat"><br><sub>Final-Flat</sub> | <img src="https://raw.githubusercontent.com/Yi-r8/Surge/main/icons/Final.png" width="56" alt="Final"><br><sub>Final</sub> |
| <img src="https://raw.githubusercontent.com/Yi-r8/Surge/main/icons/Game-Flat.png" width="56" alt="Game-Flat"><br><sub>Game-Flat</sub> | <img src="https://raw.githubusercontent.com/Yi-r8/Surge/main/icons/Global-A.png" width="56" alt="Global-A"><br><sub>Global-A</sub> | <img src="https://raw.githubusercontent.com/Yi-r8/Surge/main/icons/Global-B.png" width="56" alt="Global-B"><br><sub>Global-B</sub> | <img src="https://raw.githubusercontent.com/Yi-r8/Surge/main/icons/Global-C.png" width="56" alt="Global-C"><br><sub>Global-C</sub> | <img src="https://raw.githubusercontent.com/Yi-r8/Surge/main/icons/Global-D.png" width="56" alt="Global-D"><br><sub>Global-D</sub> | <img src="https://raw.githubusercontent.com/Yi-r8/Surge/main/icons/Global-Flat.png" width="56" alt="Global-Flat"><br><sub>Global-Flat</sub> |
| <img src="https://raw.githubusercontent.com/Yi-r8/Surge/main/icons/Global-globe.png" width="56" alt="Global-globe"><br><sub>Global-globe</sub> | <img src="https://raw.githubusercontent.com/Yi-r8/Surge/main/icons/Global.png" width="56" alt="Global"><br><sub>Global</sub> | <img src="https://raw.githubusercontent.com/Yi-r8/Surge/main/icons/HK.png" width="56" alt="HK"><br><sub>HK</sub> | <img src="https://raw.githubusercontent.com/Yi-r8/Surge/main/icons/JP.png" width="56" alt="JP"><br><sub>JP</sub> | <img src="https://raw.githubusercontent.com/Yi-r8/Surge/main/icons/KR.png" width="56" alt="KR"><br><sub>KR</sub> | <img src="https://raw.githubusercontent.com/Yi-r8/Surge/main/icons/MO.png" width="56" alt="MO"><br><sub>MO</sub> |
| <img src="https://raw.githubusercontent.com/Yi-r8/Surge/main/icons/Niva.png" width="56" alt="Niva"><br><sub>Niva</sub> | <img src="https://raw.githubusercontent.com/Yi-r8/Surge/main/icons/SG.png" width="56" alt="SG"><br><sub>SG</sub> | <img src="https://raw.githubusercontent.com/Yi-r8/Surge/main/icons/TG-Card.png" width="56" alt="TG-Card"><br><sub>TG-Card</sub> | <img src="https://raw.githubusercontent.com/Yi-r8/Surge/main/icons/TG-Flat.png" width="56" alt="TG-Flat"><br><sub>TG-Flat</sub> | <img src="https://raw.githubusercontent.com/Yi-r8/Surge/main/icons/TG.png" width="56" alt="TG"><br><sub>TG</sub> | <img src="https://raw.githubusercontent.com/Yi-r8/Surge/main/icons/TW.png" width="56" alt="TW"><br><sub>TW</sub> |
| <img src="https://raw.githubusercontent.com/Yi-r8/Surge/main/icons/US.png" width="56" alt="US"><br><sub>US</sub> |

## 📁 其他目录

| 目录 | 内容 |
| --- | --- |
| [Js/](Js/) | 模块引用的脚本（拼多多等） |
| [scripts/](scripts/) | 面板等脚本（内存面板、内存详情） |
| [apple-rules/](apple-rules/) | Apple 服务直连 / 代理规则 |

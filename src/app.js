const $ = (s) => document.querySelector(s),
  icon = (n) =>
    '<svg aria-hidden="true" class="ic"><use href="#i-' + n + '"/></svg>',
  esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
const navTitles = ["每日简报", "新闻中心", "事件追踪", "我的收藏"],
  colors = [
    ["#eeebff", "#6652c6"],
    ["#e9f3ff", "#3071b8"],
    ["#e2f6ed", "#168560"],
    ["#e9f0ff", "#43579a"],
    ["#f8eaff", "#8146b2"],
    ["#fff0d8", "#986319"],
  ];
const sources = {
  OpenAI: ["#112828", "✺"],
  TechCrunch: ["#00ae46", "TC"],
  "The Verge": ["#6325fe", "V"],
  NASA: ["#1451ad", "N"],
  SpaceNews: ["#121d35", "S"],
  路透社: ["#ff7900", "◌"],
  "Kernel.org": ["#202833", "K"],
  Debian: ["#c51650", "D"],
  LWN: ["#486da3", "L"],
  欧盟委员会: ["#1b55a0", "EU"],
  芯片实验室: ["#1d559a", "芯"],
  "EE Times": ["#516578", "EE"],
  海风能源: ["#36a28b", "海"],
  电网调度中心: ["#166c88", "电"],
};
const initial = {
  name: "Ame",
  saved: [],
  tracked: [2, 4],
  read: false,
  tasks: [
    { t: "参加产品周会", time: "10:00" },
    { t: "整理 Daybreak 需求文档", time: "14:00" },
    { t: "Review GitHub PR", time: "17:30" },
    { t: "阅读每日简报", time: "08:00", done: true },
  ],
};
let user = initial,
  page = 0,
  day = 0,
  filter = "全部",
  selected,
  tab = 0,
  lastFocus,
  noticeTimer;
try {
  user = JSON.parse(localStorage.getItem("daybreak.demo.v1")) || initial;
} catch {}
function persist() {
  try {
    localStorage.setItem("daybreak.demo.v1", JSON.stringify(user));
  } catch {
    toast("当前仅在本次打开期间保存");
  }
}
const dialog = $("#dialog"),
  player = $("#player"),
  audio = () => $("#voice" + day),
  edition = () => (day ? past : items),
  stamp = () => editions[day].date;
const agenda = [
  [
    "今天  15:00",
    "开源开发者线上峰会",
    "已公布",
    "主办方将介绍跨平台构建和开源项目维护经验。",
  ],
  [
    "明天  09:30",
    "端侧 AI 芯片技术分享会",
    "预告",
    "将演示离线语音识别，并讨论端侧推理的测试方法。",
  ],
  [
    "12 月 21 日  08:00",
    "探月任务飞行进展通报",
    "预计",
    "任务团队预计在完成深空通信测试后发布首份飞行简报。",
  ],
];
function toast(t) {
  clearTimeout(noticeTimer);
  $("#notice").textContent = t;
  $("#notice").className = "show";
  noticeTimer = setTimeout(() => ($("#notice").className = ""), 2400);
}
function ib(name, action, label, cls = "") {
  return `<button class="icon ${cls}" title="${label}" aria-label="${label}" data-a="${action}">${icon(name)}</button>`;
}
function header() {
  $("#nav").innerHTML = navTitles
    .map(
      (t, i) =>
        `<button class="${page === i ? "on" : ""}" ${page === i ? 'aria-current="page"' : ""} data-a="page:${i}">${t}</button>`,
    )
    .join("");
  $("#tools").innerHTML =
    `<button class="search" aria-label="搜索事件" data-a="search">${icon("search")}<span>搜索事件</span><kbd>⌘ K</kbd></button><button aria-label="通知" data-a="bell" class="bell ${user.read ? "" : "unread"}">${icon("bell")}</button><button aria-label="个人设置" class="avatar" data-a="profile"></button>`;
  document.title = "Daybreak · " + navTitles[page];
}
function hero() {
  return `<section class="hero"><div class="wrap"><div class="meta"><button class="date" data-a="date">${icon("calendar-days")}2026年12月${day ? "18日　星期五" : "19日　星期六"} ${icon("chevron-down")}</button><span class="demo">演示数据</span></div>
<h1>早上好，<b>${esc(user.name)}</b></h1><p>过去 24 小时，从 <strong>${day ? 198 : 326}</strong> 篇报道中<br class="mobile">为你精选了 <strong>${edition().length}</strong> 个重要事件</p>
<div class="heroActions"><button class="pill primary" id="listen" data-a="listen">${listenLabel()}</button><button class="pill" data-a="share">${icon("share-2")}分享速览</button><button class="pill export" aria-label="导出简报" title="导出简报" data-a="export">${icon("download")}<span>导出简报</span></button></div></div></section>`;
}
function listenLabel() {
  return audio().paused
    ? icon("headphones") +
        "收听简报<small>" +
        (day ? "00:34" : "01:24") +
        "</small>"
    : icon("pause") + "暂停播放";
}
function logo(r, large = false) {
  const [c, t] = sources[r];
  return `<i class="${large ? "logo" : ""}" style="--l:${c}" title="${r}">${r === "OpenAI" ? '<svg viewBox="0 0 24 24">' + Array.from({ length: 6 }, (_, i) => '<path transform="rotate(' + i * 60 + ' 12 12)" d="M9 14V6.7a5.1 5.1 0 0 1 9.5-2.2" stroke="white" stroke-width="1.45" fill="none"/>').join("") + "</svg>" : t}</i>`;
}
function tag(e) {
  return `<span class="tag" style="--t:${colors[e.i][0]};--c:${colors[e.i][1]}">${e.cat}</span>`;
}
function saveButton(i) {
  const s = user.saved.includes(i);
  return ib(
    "bookmark",
    "save:" + i,
    s ? "取消收藏" : "收藏事件",
    "save " + (s ? "saved" : ""),
  );
}
function verified(e) {
  return e.pending
    ? `<span class="verified row pending">${icon("triangle-alert")}待核实</span>`
    : `<span class="verified row">${icon("shield-check")}${e.refs.length === 1 ? "官方发布" : "已核验"}</span>`;
}
function story(e) {
  const i = e.i;
  return `<article class="story" data-a="detail:${i}"><div aria-hidden="true" class="image" style="--xy:${(i % 2) * 100}% ${Math.floor(i / 2) * 50}%"></div>
<div class="body"><div class="info">${tag(e)}${e.type === "新进展" ? '<span class="change row">' + icon("trending-up") + "新进展</span>" : '<span class="change new row">新事件</span>'}<i class="sep"></i>${e.time}</div>
<h3><button data-a="detail:${i}">${e.title.replace("多模态模型 API", "<span>多模态模型 API</span>").replace("完成试飞", "<span>完成试飞</span>")}</button></h3><p>${e.summary}</p><div class="byline"><button class="source" data-a="sources:${i}"><span class="logos">${e.refs.map((r) => logo(r)).join("")}</span>${e.refs.length} 个来源${icon("chevron-right")}</button><i class="line"></i>${verified(e)}</div></div>${saveButton(i)}</article>`;
}
function taskList() {
  let list = day
    ? [{ t: "整理本周项目进度", time: "16:00", done: true }]
    : user.tasks;
  let n = list.filter((v) => v.done).length;
  return `<section class="panel side"><div class="sectionTitle">${icon("square-check-big")}<h2>${day ? "当日" : "今日"}待办</h2><span class="count">${n} / ${list.length}</span><div class="spacer"></div>${day ? "" : ib("plus", "add", "添加待办")}</div>
<div class="progress"><div style="width:${(100 * n) / list.length}%"></div></div>${list.map((v, j) => `<button class="task ${v.done ? "done" : ""}" ${day ? "disabled" : 'data-a="check:' + j + '"'} aria-pressed="${!!v.done}"><span class="box">${v.done ? icon("check") : ""}</span><span>${esc(v.t)}</span><time>${v.time || "全天"}</time></button>`).join("")}</section>`;
}
function timelineSide() {
  return `<section class="panel side"><div class="sectionTitle">${icon("calendar-clock")}<h2>未来 72 小时</h2></div>${agenda
    .slice(0, day ? 2 : 3)
    .map(
      (a, i) =>
        `<button class="up" data-a="agenda:${i}"><i style="--dot:${["#fd884e", "#548fe6", "#8a78d7"][i]}"></i><span><small>${when(i)} · ${a[2]}</small>${a[1]}</span></button>`,
    )
    .join("")}</section>`;
}
const when = (i) =>
  day ? ["明天  15:00", "12 月 20 日  09:30"][i] : agenda[i][0];
const tips = [
  [
    "为什么多篇报道只算一个来源？",
    "要判断消息是否得到独立证实，先找到报道共同引用的原始材料。",
    "假如三家媒体都引用同一份实验室报告，我们只能确定这份报告存在。只有另一家机构用独立样机复测，才能为实验结论增加一份独立证据。",
  ],
  [
    "怎样读懂事件时间线？",
    "事件发生、公开报道和收录简报是三个不同的时间点。",
    "一项试验周一完成，周二才发布结果，周三进入简报。查经过要看周一，判断信息何时可得要看周二，回顾自己何时读到它则看周三。",
  ],
];
function side() {
  return (
    taskList() +
    timelineSide() +
    `<section class="panel side knowledge"><div class="sectionTitle">${icon("lightbulb")}<h2>每日知识</h2></div><h3>${tips[day][0]}</h3><p>${tips[day][1]}</p><button data-a="tip">展开阅读 ${icon("arrow-right")}</button></section>`
  );
}
function tabs(arr) {
  return (
    '<div class="filter">' +
    arr
      .map(
        (f) =>
          `<button aria-pressed="${f === filter}" class="${f === filter ? "on" : ""}" data-a="filter:${f}">${f}</button>`,
      )
      .join("") +
    "</div>"
  );
}
function draw() {
  header();
  const all =
    page === 0
      ? edition()
      : page === 1
        ? items
        : items.filter((e) =>
            user[page === 2 ? "tracked" : "saved"].includes(e.i),
          );
  let shown = all.filter(
    (e) =>
      filter === "全部" ||
      filter === e.type ||
      filter === e.cat ||
      (filter === "待核实" && e.pending),
  );
  let inner =
    shown.map(story).join("") ||
    `<section class="empty">${icon(page === 2 ? "radar" : "bookmark")}<h3>${all.length ? "本期没有符合条件的事件" : page === 2 ? "还没有追踪的事件" : "还没有收藏的事件"}</h3><button class="pill" data-a="${all.length ? "filter:全部" : "page:1"}">${all.length ? "显示全部" : "浏览新闻中心"}</button></section>`;
  if (!page)
    $("#view").innerHTML =
      hero() +
      `<div class="wrap layout"><section class="panel feed"><div class="sectionTitle">${icon("sparkles")}<h2>${day ? "当日" : "今日"}精选</h2><div class="spacer"></div>${tabs(["全部", "新事件", "新进展"])}</div>${inner}</section><aside>${side()}</aside></div>`;
  else
    $("#view").innerHTML =
      `<section class="wrap collection"><div class="meta"><button data-a="home">${icon("arrow-left")}返回简报</button><span class="demo">演示数据</span></div><h1>${navTitles[page]}</h1><p>${["", "按领域浏览本期事件，查看报道来源和核验状态。", "这里汇总你持续关注的事件。打开事件时间线，查看最新变化。", "在这里重读标记过的事件，收藏会跟随事件更新。"][page]}</p><div class="panel feed"><div class="sectionTitle">${tabs(page === 1 ? ["全部", ...items.map((e) => e.cat), "待核实"] : ["全部", "新事件", "新进展"])}</div>${inner}</div></section>`;
}
function go(p, d = 0) {
  if (day !== d) stop();
  day = d;
  page = p;
  filter = "全部";
  dismiss();
  draw();
  scrollTo(0, 0);
}
function toggle(k, i) {
  let list = user[k],
    n = list.indexOf(i);
  if (n < 0) list.unshift(i);
  else list.splice(n, 1);
  persist();
  toast((n < 0 ? "已" : "已取消") + (k === "saved" ? "收藏" : "追踪"));
  draw();
}
function dismiss() {
  if (dialog.open) dialog.close();
  document.body.classList.remove("lock");
}
function modal(title, html, wide = false) {
  dialog.className = wide ? "wide" : "";
  dialog.innerHTML = `<div class="modalhead row"><h2 id="modalTitle">${title}</h2>${ib("x", "close", "关闭", "spacer")}</div><div class="content">${html}</div>`;
  if (!dialog.open) {
    dialog.showModal();
    document.body.classList.add("lock");
  }
  dialog.scrollTop = 0;
}
function detail(i, t = 0) {
  selected = i;
  tab = t;
  let e = edition().find((v) => v.i === i) || items[i],
    tracked = user.tracked.includes(i),
    saved = user.saved.includes(i);
  const older = past.find((v) => v.i === i),
    history = !day && older;
  let content = [
    `<h4>${history ? "相比昨天" : "已知信息"}</h4>${history ? "<p>昨天，" + e.before + "</p>" : ""}<p>${e.summary}</p>
<h4>事实与来源</h4>${e.fact.map((f, j) => `<button class="evidence" data-a="ref:${j}"><b>[${j + 1}]</b><span>${f}</span>${icon("chevron-right")}</button>`).join("")}
<div class="analysis"><h4>${icon("sparkles")} AI 分析</h4><p>${e.analysis}</p></div><h4>仍待确认</h4><p>${e.unknown}</p>${day ? "" : `<div class="suggest"><small>AI 行动建议</small><div class="row"><strong>${e.todo}</strong>${user.tasks.some((a) => a.origin === i) ? '<span class="spacer verified">已添加</span>' : '<button class="chip on spacer" data-a="suggest:' + i + '">加入待办</button>'}</div></div>`}`,
    `<h4>事件时间线</h4><div class="up"><i style="--dot:var(--accent)"></i><span><small>${stamp()}　${e.time}　·　${e.type}</small>${e.summary}<p>${e.refs.join(" · ")}</p></span></div>${history ? '<div class="up"><i style="--dot:#8695aa"></i><span><small>2026-12-18　' + older.time + "　·　首次收录</small>" + older.summary + "<p>" + older.refs[0] + "</p></span></div>" : ""}`,
    `<h4>依据与核验结果</h4><p>${e.pending ? "报道均引用同一组数据，保留为待核实线索。" : e.refs.length === 1 ? "目前仅有一份原始公告。" : "各来源对核心进展的描述一致。"}${e.unknown}</p>${e.refs.map((r, j) => `<div class="ref" id="ref${j}"><div class="row">${logo(r, true)}<b>[${j + 1}] ${r}</b><small class="spacer">${j === 0 ? "原始材料" : "相关报道"}</small></div><p>${e.fact[j]}</p></div>`).join("")}<small>本页只展示模拟证据摘录，未连接真实报道。</small>`,
  ][t];
  modal(
    "事件详情",
    `<div class="info">${tag(e)}${verified(e)}<span class="spacer">演示数据 · ${stamp()}</span></div><h3 class="headline">${e.title}</h3><div class="row controls"><button class="pill ${tracked ? "" : "primary"}" data-a="track:${i}">${icon(tracked ? "check" : "radar")}${tracked ? "已追踪" : "追踪事件"}</button><button class="pill ${saved ? "saved" : ""}" data-a="save:${i}">${icon("bookmark")}${saved ? "已收藏" : "收藏"}</button>${createDigest(editions[day], i) ? '<button class="pill" data-a="share:' + i + '">' + icon("share-2") + "分享</button>" : ""}</div><div class="detailtabs row">${["概览", "时间线", "来源 " + e.refs.length].map((v, j) => `<button data-a="tab:${j}" class="${j === t ? "on" : ""}">${v}</button>`).join("")}</div>${content}`,
    true,
  );
}
function add(i = -1) {
  modal(
    i < 0 ? "添加待办" : "确认行动建议",
    `<form id="newtask" data-id="${i}"><label>待办内容<input id="taskname" required maxlength="60" placeholder="需要完成什么？" value="${items[i]?.todo || ""}"></label><label>今日时间（可选）<input id="tasktime" type="time"></label>${i >= 0 ? "<p>来自「" + items[i].title + "」的 AI 建议，确认后加入今日待办。</p>" : ""}<button class="primary pill">确认添加</button></form>`,
  );
  $("#taskname").focus();
}
function results(query) {
  let list = edition().filter((e) =>
    [e.title, e.cat, e.summary, ...e.refs]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  $("#results").innerHTML =
    list
      .map(
        (e) =>
          `<button class="option" data-a="detail:${e.i}">${tag(e)}${e.title}${icon("chevron-right")}</button>`,
      )
      .join("") || "<p>没有找到相关事件，试试其他关键词。</p>";
}
function search() {
  modal(
    "搜索本期事件",
    '<input type="search" id="query" placeholder="输入标题、分类或来源"><div id="results"></div>',
    true,
  );
  results("");
  $("#query").oninput = (e) => results(e.target.value);
  $("#query").focus();
}
function exportFile(format) {
  let list = edition(),
    out = {
      demo: true,
      date: stamp(),
      events: list,
      tasks: day
        ? [{ t: "整理本周项目进度", time: "16:00", done: true }]
        : user.tasks,
      knowledge: tips[day],
      upcoming: agenda
        .slice(0, day ? 2 : 3)
        .map((a, i) => [when(i), ...a.slice(1)]),
    };
  let md =
    "# Daybreak · " +
    stamp() +
    "\n\n演示简报，内容均为模拟数据。\n\n" +
    list
      .map(
        (e) =>
          "## " +
          e.title +
          (e.pending ? "（待核实）" : "") +
          "\n\n" +
          e.summary +
          "\n\nAI 分析　" +
          e.analysis +
          "\n\n待确认　" +
          e.unknown +
          "\n\n" +
          e.refs.map((r, j) => "- " + r + "　" + e.fact[j]).join("\n"),
      )
      .join("\n\n") +
    "\n\n## 待办\n\n" +
    out.tasks
      .map(
        (v) => "- [" + (v.done ? "x" : " ") + "] " + v.t + " " + (v.time || ""),
      )
      .join("\n") +
    "\n\n## 未来 72 小时\n\n" +
    out.upcoming.map((a) => "- " + a.join("　")).join("\n") +
    "\n\n## 每日知识\n\n" +
    out.knowledge.join("\n\n");
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([format === "json" ? JSON.stringify(out, null, 2) : md], {
      type: "application/octet-stream",
    }),
  );
  a.download = "Daybreak-" + stamp() + "." + format;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  dismiss();
}
function clock(n) {
  return [Math.floor(n / 60), Math.floor(n % 60)]
    .map((v) => String(v).padStart(2, "0"))
    .join(":");
}
function updateAudio() {
  let a = audio();
  if ($("#listen")) $("#listen").innerHTML = listenLabel();
  if (player.hidden) return;
  if (!$("#seek"))
    player.innerHTML =
      ib("pause", "listen", "暂停播放") +
      '<strong>每日简报</strong><input type="range" id="seek" aria-label="播放进度" step="0.1" min="0" value="0"><small id="counter"></small>' +
      ib("x", "stop", "结束播放");
  let seek = $("#seek");
  seek.max = a.duration || 0;
  seek.value = a.currentTime;
  seek.oninput = () => (a.currentTime = Number(seek.value));
  $("#counter").textContent =
    clock(a.currentTime) + " / " + clock(a.duration || 0);
  player.firstElementChild.outerHTML = ib(
    a.paused ? "play" : "pause",
    "listen",
    a.paused ? "继续播放" : "暂停播放",
  );
}
function stop() {
  audio().pause();
  audio().currentTime = 0;
  player.hidden = true;
  updateAudio();
}
for (const a of document.querySelectorAll("audio")) {
  a.ontimeupdate = a.onpause = a.onplay = updateAudio;
  a.onended = stop;
}
document.addEventListener("click", (evt) => {
  let b = evt.target.closest("[data-a]");
  if (!b) {
    if (evt.target === dialog) {
      let r = dialog.getBoundingClientRect();
      if (
        evt.clientX < r.left ||
        evt.clientX > r.right ||
        evt.clientY < r.top ||
        evt.clientY > r.bottom
      )
        dismiss();
    }
    return;
  }
  let [act, arg] = b.dataset.a.split(":"),
    i = Number(arg);
  switch (act) {
    case "close":
      dismiss();
      break;
    case "home":
      go(0);
      break;
    case "page":
      go(i);
      break;
    case "filter":
      filter = arg;
      draw();
      break;
    case "detail":
      detail(i);
      break;
    case "sources":
      detail(i, 2);
      break;
    case "ref":
      detail(selected, 2);
      $("#ref" + i).classList.add("highlight");
      $("#ref" + i).scrollIntoView({ block: "nearest" });
      break;
    case "tab":
      detail(selected, i);
      break;
    case "track":
    case "save":
      toggle(act === "save" ? "saved" : "tracked", i);
      if (dialog.open) detail(i, tab);
      break;
    case "search":
      search();
      break;
    case "check":
      user.tasks[i].done = !user.tasks[i].done;
      persist();
      $("aside").innerHTML = side();
      break;
    case "add":
      add();
      break;
    case "suggest":
      add(i);
      break;
    case "tip":
      modal(
        "每日知识",
        "<h3>" +
          tips[day][0] +
          "</h3><p>" +
          tips[day][1] +
          "</p><p>" +
          tips[day][2] +
          "</p>",
      );
      break;
    case "agenda":
      modal(
        "活动预告",
        "<small>" +
          when(i) +
          " · " +
          agenda[i][2] +
          " · 演示</small><h3>" +
          agenda[i][1] +
          "</h3><p>" +
          agenda[i][3] +
          "</p>",
      );
      break;
    case "date":
      modal(
        "切换简报",
        ["19日　星期六", "18日　星期五"]
          .map(
            (v, j) =>
              '<button class="option" data-a="day:' +
              j +
              '">2026年12月' +
              v +
              (j === day ? icon("check") : "") +
              "</button>",
          )
          .join("") + "<small>原型提供两期演示简报</small>",
      );
      break;
    case "day":
      go(0, i);
      break;
    case "bell":
      user.read = true;
      persist();
      header();
      modal(
        "通知",
        '<button class="option" data-a="home">' +
          icon("newspaper") +
          "12 月 19 日简报已生成" +
          icon("chevron-right") +
          "</button>" +
          (!day
            ? items
                .filter(
                  (e) => user.tracked.includes(e.i) && e.type === "新进展",
                )
                .map(
                  (e) =>
                    '<button class="option" data-a="detail:' +
                    e.i +
                    '">' +
                    icon("radar") +
                    e.title +
                    icon("chevron-right") +
                    "</button>",
                )
                .join("")
            : "") +
          "<small>演示通知</small>",
      );
      break;
    case "profile":
      modal(
        "个人设置",
        '<form id="profile"><label>简报称呼<input required id="nick" maxlength="12" value="' +
          esc(user.name) +
          '"></label><p>设置、收藏、追踪和待办保存在当前浏览器。演示版未连接外部账户。</p><button class="pill primary">保存设置</button></form>',
      );
      break;
    case "share":
      showShare(arg === undefined ? null : i);
      break;
    case "export":
      modal(
        "导出简报",
        "<small>" +
          stamp() +
          ' · 含演示事件、模拟证据和当日待办</small><button class="option" data-a="file:md">' +
          icon("file-text") +
          "Markdown 文档 (.md)" +
          icon("download") +
          '</button><button class="option" data-a="file:json">' +
          icon("file-json") +
          "结构化数据 (.json)" +
          icon("download") +
          "</button>",
      );
      break;
    case "file":
      exportFile(arg);
      break;
    case "listen":
      if (audio().paused) {
        player.hidden = false;
        updateAudio();
        audio()
          .play()
          .catch(() => {
            stop();
            toast("当前浏览器无法播放此音频");
          });
      } else audio().pause();
      break;
    case "stop":
      stop();
      break;
  }
});
dialog.addEventListener("cancel", () => document.body.classList.remove("lock"));
document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    search();
  }
});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  if (e.target.id === "newtask") {
    let t = $("#taskname").value.trim();
    if (!t) return $("#taskname").focus();
    user.tasks.push({
      t,
      time: $("#tasktime").value,
      origin: Number(e.target.dataset.id),
    });
    toast("已加入今日待办");
  } else if (e.target.id === "profile") {
    let name = $("#nick").value.trim();
    if (!name) return $("#nick").focus();
    user.name = name;
    toast("设置已保存");
  }
  persist();
  dismiss();
  draw();
});
draw();

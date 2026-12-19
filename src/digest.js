function createEditions(items, past) {
  // These reviewed one-liners are the only event text allowed in a chat preview.
  const editions = [
    {
      date: "2026-12-19",
      events: items,
      lines: {
        0: "OpenAI 多模态 API 开放，首批仅限已验证团队。",
        1: "NASA 探月飞船进入预定轨道，下一步测试深空通信。",
        2: "Linux 长期支持版修复网络及文件系统问题，部分发行版已推送。",
        3: "欧盟就合成内容标注征求意见，实施日期未定。",
        5: "海上风电场首批机组并网，冬季试运行启动。",
      },
    },
    {
      date: "2026-12-18",
      events: past,
      lines: {
        0: "OpenAI 公布多模态模型，开发者登记启动。",
        2: "Linux 稳定分支开始审查网络补丁，尚未发布更新。",
        4: "端侧芯片设计首次披露，尚未展示样机。",
      },
    },
  ];
  return editions;
}
const isNode = typeof module !== "undefined";
const data = isNode ? require("./events.js") : { items, past };
const editions = createEditions(data.items, data.past);
const archive = "https://github.com/Tangtangchannel/Daybreak/blob/main/briefs/";
function reportPath(date, id) {
  return date + (id == null ? "" : "/event-" + id) + ".md";
}
function createDigest(edition, id = null) {
  const chosen = edition.events
    .filter(
      (e) => !e.pending && edition.lines[e.i] && (id === null || id === e.i),
    )
    .slice(0, 3);
  if (!chosen.length) return null;
  const url = archive + reportPath(edition.date, id);
  const body = [
    "Daybreak · " + edition.date + "（演示）",
    ...chosen.map((e) => "• " + edition.lines[e.i]),
  ].join("\n");
  const text = body + "\n\n详情（需仓库权限） " + url;
  if ([...text].length > 280) throw new Error("速览超过 280 字符，请精简文案");
  return { body, url, text };
}
if (typeof module !== "undefined")
  module.exports = { editions, reportPath, createDigest };

const fs = require("node:fs");
const { editions, reportPath } = require("../src/digest.js");
function section(e) {
  const previous =
    e.before && e.type === "新进展" ? "\n\n此前，" + e.before : "";
  return [
    "## " + e.title,
    e.cat +
      " · " +
      e.type +
      " · " +
      e.time +
      " · " +
      (e.pending ? "**待核实**" : "模拟信源"),
    e.summary + previous,
    "### 事实与来源（模拟）",
    e.fact.map((f, j) => "- **" + e.refs[j] + "**　" + f).join("\n"),
    "**AI 分析**　" + e.analysis,
    "**仍待确认**　" + e.unknown,
  ].join("\n\n");
}
for (const { date, events } of editions) {
  fs.mkdirSync("briefs/" + date, { recursive: true });
  const intro =
    "# Daybreak · " +
    date +
    "\n\n> 演示简报。所有报道、来源和分析均为模拟内容。\n\n";
  for (const event of events) {
    fs.writeFileSync(
      "briefs/" + reportPath(date, event.i),
      intro +
        section(event) +
        "\n\n[查看当日全部事件](../" +
        reportPath(date) +
        ")\n",
    );
  }
  fs.writeFileSync(
    "briefs/" + reportPath(date),
    intro + events.map(section).join("\n\n---\n\n") + "\n",
  );
}

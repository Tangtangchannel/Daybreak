const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs");
const { editions, createDigest } = require("../src/digest.js");
test("only reviewed, non-pending summaries enter social text", () => {
  const ed = editions[0];
  const digest = createDigest(ed);
  assert.equal(digest.text.split("•").length, 4);
  assert(!digest.text.includes("端侧"));
  assert.equal(createDigest({ ...ed, lines: { 4: "不可发" } }, 4), null);
  assert.equal(createDigest({ ...ed, lines: {} }), null);
  assert.throws(() => createDigest({ ...ed, lines: { 0: "a".repeat(281) } }));
  const dirty = {
    ...ed,
    events: ed.events.map((e) => ({
      ...e,
      analysis: "SECRET",
      todo: "SECRET",
      unknown: "SECRET",
      title: "SECRET",
    })),
    tasks: ["SECRET"],
  };
  assert.equal(createDigest(dirty).text, digest.text);
});
test("all date and event URLs map to the intended repo snapshots", () => {
  for (const ed of editions) {
    for (const id of [null, ...ed.events.map((e) => e.i)]) {
      const d = createDigest(ed, id);
      if (!d) {
        assert(ed.events.find((e) => e.i === id).pending);
        continue;
      }
      const prefix = "https://github.com/Tangtangchannel/Daybreak/blob/main/";
      assert(d.url.startsWith(prefix + "briefs/" + ed.date));
      const md = fs.readFileSync(d.url.slice(prefix.length), "utf8");
      assert(md.includes("演示简报"));
      assert(d.text.includes("演示"));
      assert(d.text.includes("需仓库权限"));
      for (const e of ed.events) {
        assert.equal(md.includes(e.title), id === null || e.i === id);
        assert(!md.includes(e.todo));
      }
    }
  }
});

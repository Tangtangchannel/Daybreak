const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict"),
  fs = require("fs");
(async () => {
  let browser = await chromium.launch({
    ...(process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH }
      : { channel: "chrome" }),
    headless: true,
  });
  try {
    for (let width of [1440, 390]) {
      const p = await browser.newPage({
        viewport: { width, height: width === 390 ? 874 : 1020 },
        offline: true,
      });
      p.setDefaultTimeout(3200);
      let errors = [];
      p.on("pageerror", (e) => errors.push(e));
      p.on("request", (r) => {
        if (r.url().startsWith("http")) errors.push(r.url());
      });
      require("fs").mkdirSync("test-results", { recursive: true });
      await p.addInitScript(() => {
        Object.defineProperty(navigator, "clipboard", {
          value: { writeText: async (t) => (window.clip = t) },
        });
        Object.defineProperty(navigator, "share", {
          value: async ({ text }) => (window.shared = text),
          configurable: true,
        });
      });
      await p.goto(
        require("url").pathToFileURL(
          require("path").resolve("dist/Daybreak.html"),
        ).href,
      );
      let click = (a) =>
          p
            .locator('[data-a="' + a + '"]')
            .last()
            .click(),
        count = async (n, sel = ".story") =>
          assert.equal(await p.locator(sel).count(), n),
        close = () => p.keyboard.press("Escape"),
        snap = async (name) => {
          await p.waitForTimeout(230);
          await p.screenshot({ path: "test-results/" + name + width + ".png" });
        };
      await count(6);
      await snap("home");
      await click("share");
      await snap("share");
      assert.equal(
        await p.locator("dialog a").getAttribute("href"),
        "https://github.com/Tangtangchannel/Daybreak/blob/main/briefs/2026-12-19.md",
      );
      await p.click("#copy-digest");
      await p.click("#native");
      assert(
        await p.evaluate(
          () =>
            window.shared === window.clip &&
            window.clip.includes("NASA") &&
            !window.clip.includes("产品周会"),
        ),
      );
      await p.click("#copy-url");
      assert((await p.evaluate(() => window.clip)).endsWith("/2026-12-19.md"));
      await close();
      await click("detail:0");
      await click("share:0");
      assert(
        (await p.locator("dialog a").getAttribute("href")).endsWith(
          "/2026-12-19/event-0.md",
        ),
      );
      await close();
      await click("detail:4");
      await count(0, '[data-a="share:4"]');
      await close();
      await click("filter:新事件");
      await count(3);
      await click("filter:新进展");
      await count(3);
      await click("filter:全部");
      await click("listen");
      await p.waitForFunction(
        () => document.querySelector("audio").currentTime > 0.25,
      );
      await click("listen");
      await click("stop");
      await click("detail:0");
      await snap("detail");
      await click("track:0");
      await click("save:0");
      await click("tab:1");
      await count(2, "dialog .up");
      await click("tab:0");
      await click("ref:1");
      await count(3, ".ref");
      await count(1, ".highlight");
      await click("tab:0");
      await click("suggest:0");
      await close();
      await count(4, ".task");
      await click("detail:0");
      await click("suggest:0");
      await p.locator("#newtask button").click();
      await count(5, ".task");
      await click("check:4");
      await count(2, ".task.done");
      await click("add");
      await p.fill("#taskname", "我的待办 <b>测试</b>");
      await p.locator("#newtask button").click();
      await count(6, ".task");
      await count(0, ".task b");
      await p.reload();
      await count(6, ".task");
      await click("page:2");
      await count(3);
      await click("page:3");
      await count(1);
      await click("save:0");
      await count(0);
      await click("page:1");
      await click("filter:待核实");
      await count(1);
      await click("sources:4");
      await count(2, ".ref");
      await close();
      await click("search");
      await p.fill("#query", "NASA");
      await count(1, "#results .option");
      await click("detail:1");
      await close();
      await click("page:0");
      await click("date");
      await click("day:1");
      await count(3);
      await p.evaluate(() => {
        Object.defineProperty(navigator, "share", { value: undefined });
        navigator.clipboard.writeText = async () => {
          throw Error("denied");
        };
      });
      await click("share");
      await count(0, "#native");
      await p.click("#copy-digest");
      assert((await p.inputValue("textarea")).endsWith("/2026-12-18.md"));
      await close();
      await click("listen");
      await p.waitForFunction(
        () => document.querySelector("#voice1").currentTime > 0.15,
      );
      await click("stop");
      await click("home");
      await click("agenda:1");
      await close();
      await click("tip");
      await close();
      await click("bell");
      await close();
      await click("profile");
      await p.fill("#nick", "小明");
      await p.locator("#profile button").click();
      assert((await p.textContent("h1")).includes("小明"));
      for (let format of ["md", "json"]) {
        await click("export");
        let [file] = await Promise.all([
          p.waitForEvent("download"),
          click("file:" + format),
        ]);
        let data = fs.readFileSync(await file.path(), "utf8");
        assert(data.includes("NASA"));
        if (format === "json") assert.equal(JSON.parse(data).tasks.length, 6);
      }
      assert.deepEqual(errors, []);
      console.log("OK offline all flows", width);
      await p.close();
    }
  } finally {
    await browser.close();
  }
})();

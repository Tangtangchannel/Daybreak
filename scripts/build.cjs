const fs = require("fs"),
  read = (f) => fs.readFileSync(f, "utf8"),
  embed = (f) => fs.readFileSync(f).toString("base64");
let html = read("src/app.html")
  .replace("/*STYLE*/", () => read("src/style.css"))
  .replace("/*SCRIPT*/", () =>
    ["events", "digest", "share", "app"]
      .map((name) => read("src/" + name + ".js"))
      .join("\n"),
  );
const icons =
  "send copy link share-2 search bell calendar-days chevron-down headphones download sparkle sparkles bookmark check plus calendar-clock book-open x chevron-right chevron-left audio-lines pause play volume-2 clock-3 shield-check arrow-up-right radar check-check file-text file-json arrow-right list-filter circle-check-big square-check-big settings-2 bell-ring history lightbulb star eye triangle-alert menu arrow-left newspaper circle-help dot trending-up refresh-cw radio list-checks compass library clock-4 calendar-plus inbox external-link".split(
    " ",
  );
let sprite = icons
  .map(
    (icon) =>
      '<symbol viewBox="0 0 24 24" id="i-' +
      icon +
      '">' +
      read("node_modules/lucide-static/icons/" + icon + ".svg")
        .split(/<svg[^>]*>/)[1]
        .split("</svg>")[0] +
      "</symbol>",
  )
  .join("");
html = html
  .replace("<!--ICONS-->", () => sprite)
  .replace(
    "<!--LICENSE-->",
    () =>
      "<!--" +
      read("node_modules/lucide-static/LICENSE").replaceAll("--", "—") +
      "-->",
  )
  .replaceAll("HERO_IMG", embed("assets/hero.jpg"))
  .replace("NEWS_IMG", embed("assets/news.jpg"))
  .replace("SPEECH0", embed("assets/brief0.m4a"))
  .replace("SPEECH1", embed("assets/brief1.m4a"));
fs.mkdirSync("dist", { recursive: true });
fs.writeFileSync("dist/Daybreak.html", html);
require("./reports.cjs");

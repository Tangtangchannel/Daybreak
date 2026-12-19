function showShare(id = null) {
  const message = createDigest(editions[day], id);
  if (!message) return;
  const system = typeof navigator.share === "function";
  modal(
    id === null ? "分享速览" : "分享此事件",
    `
   <div class="share-preview"><strong>${icon("send")} 消息预览</strong>
   <div class="digest">${esc(message.body)}</div>
   <a href="${message.url}" rel="noopener noreferrer" target="_blank">查看${id === null ? "完整简报" : "事件详情"} ${icon("arrow-up-right")}</a></div>
   <p class="privacy">${icon("shield-check")} 仅含事件要点和链接。收件人需登录 GitHub 并拥有此私有仓库的访问权限。</p>
   <div class="share-buttons">
   ${system ? '<button class="pill primary" id="native">' + icon("share-2") + "系统分享</button>" : ""}
   <button class="pill ${system ? "" : "primary"}" id="copy-digest">${icon("copy")}复制速览</button>
   <button class="pill" id="copy-url">${icon("link")}复制链接</button></div>
   <div class="share-status" role="status"></div>
   <textarea hidden readonly aria-label="手动复制分享文本"></textarea>
  `,
  );
  const status = dialog.querySelector(".share-status"),
    manual = dialog.querySelector("textarea");
  function fallback(text) {
    manual.value = text;
    manual.hidden = false;
    manual.focus();
    manual.select();
    status.textContent = "已选中文本，请手动复制。";
  }
  function copy(text, success) {
    return async () => {
      try {
        await navigator.clipboard.writeText(text);
        manual.hidden = true;
        status.textContent = success;
      } catch {
        fallback(text);
      }
    };
  }
  $("#copy-digest").onclick = copy(
    message.text,
    "已复制要点和链接，可粘贴到聊天窗口。",
  );
  $("#copy-url").onclick = copy(message.url, "已复制详情链接。");
  if (system)
    $("#native").onclick = async () => {
      try {
        await navigator.share({ text: message.text });
      } catch (error) {
        if (error.name !== "AbortError") fallback(message.text);
      }
    };
}

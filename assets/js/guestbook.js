(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const config = window.HYTW_GUESTBOOK_CONFIG || {};
  const endpoint = String(config.supabaseUrl || "").replace(/\/$/, "");
  const anonKey = String(config.anonKey || "");
  const table = config.table || "guestbook_messages";
  const pageSize = 8;
  let messages = [];
  let archiveOffset = 0;
  let archiveHasMore = false;
  const sample = {
    id: "sample-note",
    nickname: "匿名旅人",
    message: "每一則留言，都是這個社群留下的聲音。",
    created_at: "2026-12-20T00:00:00+08:00"
  };
  const form = $("#guestbook-form");
  if (!form) return;
  const nicknameInput = $("#guest-nickname");
  const messageInput = $("#guest-message");
  const status = $("#form-status");
  const submitButton = $("#submit-message");
  const length = $("#message-length");
  const featuredMessage = $("#featured-message");
  const featuredNickname = $("#featured-nickname");
  const featuredDate = $("#featured-date");
  const counter = $("#message-counter");
  const archiveList = $("#message-archive-list");
  const moreButton = $("#load-more-messages");

  const configured = () => Boolean(endpoint && anonKey);
  const headers = extra => ({ apikey: anonKey, Authorization: "Bearer " + anonKey, ...extra });
  const dateLabel = value => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "日期未提供";
    return new Intl.DateTimeFormat("zh-TW", { year:"numeric", month:"2-digit", day:"2-digit", timeZone:"Asia/Taipei" }).format(date).replaceAll("/", ".");
  };
  const setStatus = (message, kind = "") => {
    status.textContent = message;
    status.className = kind ? "is-" + kind : "";
  };
  const chooseFeatured = () => {
    const pool = messages.length ? messages : [sample];
    const item = pool[Math.floor(Math.random() * pool.length)];
    featuredMessage.textContent = item.message;
    featuredNickname.textContent = item.nickname;
    featuredDate.textContent = dateLabel(item.created_at);
    featuredDate.dateTime = item.created_at || "";
    $("#featured-index").textContent = item.id === "sample-note" ? "SAMPLE NOTE" : "NO. " + String(messages.indexOf(item) + 1).padStart(3, "0");
    counter.textContent = messages.length ? "目前典藏 " + messages.length + " 則公開留言" : "目前顯示設計示意留言";
  };
  const makeArchiveCard = item => {
    const article = document.createElement("article");
    article.className = "archive-message" + (item.is_pinned ? " is-pinned" : "") + (String(item.nickname).trim().toLowerCase() === "chatgpt" ? " is-chatgpt" : "") + (item.id === "c3fcf47b-88d3-4803-95ef-c1520cba36f0" ? " is-owner" : "") + (item.id === "46b2efce-d789-48b0-9470-89d527efb30a" ? " is-friend" : "");
    if (item.is_pinned) {
      const pin = document.createElement("span");
      pin.className = "archive-pin-label";
      pin.textContent = "置頂留言";
      article.append(pin);
    }
    const quote = document.createElement("p");
    quote.textContent = item.message;
    const footer = document.createElement("footer");
    const name = document.createElement("strong");
    name.textContent = item.nickname;
    const time = document.createElement("time");
    time.dateTime = item.created_at || "";
    time.textContent = dateLabel(item.created_at);
    footer.append(name, time);
    article.append(quote, footer);
    return article;
  };
  const apiUrl = query => endpoint + "/rest/v1/" + encodeURIComponent(table) + query;
  async function fetchMessages(reset = true) {
    if (!configured()) {
      if (reset) {
        messages = [];
        archiveOffset = 0;
        archiveList.innerHTML = '<p class="archive-empty">留言資料庫尚未設定，這裡先展示設計示意留言</p>';
        moreButton.hidden = true;
        chooseFeatured();
      }
      setStatus("留言服務尚未連接，暫時無法公開提交", "error");
      return;
    }
    const start = reset ? 0 : archiveOffset;
    const url = apiUrl("?select=id,nickname,message,created_at,is_pinned&status=eq.approved&order=is_pinned.desc,created_at.desc&limit=" + pageSize + "&offset=" + start);
    try {
      const response = await fetch(url, { headers: headers() });
      if (!response.ok) throw new Error("留言讀取失敗（" + response.status + "）");
      const rows = await response.json();
      if (reset) {
        messages = rows;
        archiveList.replaceChildren();
        archiveOffset = 0;
      }
      if (rows.length) {
        rows.forEach(item => archiveList.append(makeArchiveCard(item)));
        archiveOffset += rows.length;
      }
      archiveHasMore = rows.length === pageSize;
      moreButton.hidden = !archiveHasMore;
      if (reset) {
        if (!rows.length) archiveList.innerHTML = '<p class="archive-empty">目前還沒有公開留言，成為第一位留下話語的人吧</p>';
        chooseFeatured();
      }
      $("#archive-count").textContent = rows.length || archiveOffset ? "已載入 " + archiveOffset + " 則留言" : "等待第一則留言";
      if (reset && !rows.length) counter.textContent = "目前還沒有公開留言";
    } catch (error) {
      if (reset) {
        archiveList.innerHTML = '<p class="archive-empty">目前無法讀取留言，請稍後再試</p>';
        chooseFeatured();
      }
      setStatus(error.message || "留言讀取失敗，請稍後再試", "error");
    }
  }

  messageInput.addEventListener("input", () => {
    length.textContent = messageInput.value.length + "／120";
  });
  $("#random-message").addEventListener("click", () => {
    if (messages.length > 1) {
      const current = featuredMessage.textContent;
      const alternatives = messages.filter(item => item.message !== current);
      const item = alternatives[Math.floor(Math.random() * alternatives.length)];
      featuredMessage.textContent = item.message;
      featuredNickname.textContent = item.nickname;
      featuredDate.textContent = dateLabel(item.created_at);
      featuredDate.dateTime = item.created_at || "";
      $("#featured-index").textContent = "NO. " + String(messages.indexOf(item) + 1).padStart(3, "0");
    } else {
      chooseFeatured();
    }
  });
  moreButton.addEventListener("click", () => fetchMessages(false));

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if ($("#guest-website").value) return;
    const nickname = nicknameInput.value.trim();
    const message = messageInput.value.trim();
    if (!nickname || !message) {
      setStatus("請填寫暱稱與留言內容", "error");
      return;
    }
    if (nickname.length > 20 || message.length > 120) {
      setStatus("暱稱最多 20 字，留言最多 120 字", "error");
      return;
    }
    if (!configured()) {
      setStatus("留言服務尚未連接資料庫，目前無法送出公開留言", "error");
      return;
    }
    const lastSubmit = Number(sessionStorage.getItem("hytw_guestbook_last_submit") || 0);
    if (Date.now() - lastSubmit < 60000) {
      setStatus("請稍候一分鐘再送出下一則留言", "error");
      return;
    }
    submitButton.disabled = true;
    submitButton.textContent = "送出中…";
    setStatus("正在送出，請稍候");
    try {
      const response = await fetch(apiUrl(""), {
        method: "POST",
        headers: headers({ "Content-Type": "application/json", Prefer: "return=minimal" }),
        body: JSON.stringify({ nickname, message, status: "approved" })
      });
      if (!response.ok) {
        const detail = await response.text();
        throw new Error(detail || "留言送出失敗（" + response.status + "）");
      }
      sessionStorage.setItem("hytw_guestbook_last_submit", String(Date.now()));
      form.reset();
      length.textContent = "0／120";
      setStatus("留言已公開收錄，謝謝你留下這段話", "success");
      await fetchMessages(true);
    } catch (error) {
      setStatus(error.message || "送出失敗，請稍後再試", "error");
    } finally {
      submitButton.disabled = false;
      submitButton.innerHTML = '送出留言 <span aria-hidden="true">→</span>';
    }
  });

  fetchMessages(true);
})();
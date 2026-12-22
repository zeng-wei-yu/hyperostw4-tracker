(() => {
const $ = s => document.querySelector(s);
document.querySelectorAll("[data-year]").forEach(e => e.textContent = new Date().getFullYear());
function decorateHyperOS(root = document.body) {
  if (!root) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.nodeValue || !node.nodeValue.includes("HyperOS 4")) return NodeFilter.FILTER_REJECT;
      const parent = node.parentElement;
      if (!parent || parent.closest("script,style,textarea,input,code,pre,.hyperos-glass,[contenteditable='true']")) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(node => {
    const parts = node.nodeValue.split(/(HyperOS 4)/g);
    if (parts.length < 2) return;
    const fragment = document.createDocumentFragment();
    parts.forEach(part => {
      if (part === "HyperOS 4") {
        const span = document.createElement("span");
        span.className = "hyperos-glass";
        span.textContent = part;
        span.dataset.text = part;
        fragment.appendChild(span);
      } else if (part) fragment.appendChild(document.createTextNode(part));
    });
    node.parentNode.replaceChild(fragment, node);
  });
}
decorateHyperOS();
const hyperOSObserver = new MutationObserver(records => {
  records.forEach(record => record.addedNodes.forEach(node => {
    if (node.nodeType === Node.TEXT_NODE) decorateHyperOS(node.parentNode);
    else if (node.nodeType === Node.ELEMENT_NODE) decorateHyperOS(node);
  }));
});
hyperOSObserver.observe(document.body, { childList: true, subtree: true });

const menu = $(".menu-toggle"), nav = $("#site-nav");
if (menu && nav) menu.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menu.setAttribute("aria-expanded", String(open));
});
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const stageLabel = stage => { const zh = {"Full Release":"全面推送","Public Release":"正式推送","Ready Release":"正式版就緒","Mi Pilot":"小規模測試推送","Public Beta":"公開測試","Internal Beta":"內部測試","Beta Spotted":"偵測到測試版本"}[stage]; return zh ? stage+" · "+zh : (stage || "狀態待確認"); };
const link = (url,label) => url ? '<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>' : "";
function card(x, displayNumber) {
  const packages = (x.packages || []).map(p => '<div class="package-row"><span>'+esc(p.type)+'</span><strong>'+esc(p.size || "大小待補")+'</strong>'+(p.url?link(p.url,"下載／查看"):"")+'</div>').join("");
  const sources = x.category === "unconfirmed" ? (x.sources || []).map(s => link(s.url,s.label)).join("") : "";
  const deviceType = x.device_type === "tablet" ? "平板" : "手機";
  const models = x.models && x.models.length ? '<p class="model-alias">適用型號：'+x.models.map(esc).join("・")+'</p>' : "";
  const facts = [["HyperOS 4 版本",x.version],["Android",x.android],["發布日期",x.release_date||x.release_date_note||"待補／待核實"],["建置日期",x.build_date||"未提供"],["安全性更新",x.security_patch||"尚未提供"],["MD5",x.md5||"待補／待核實"]]
    .map(([k,v]) => '<div class="firmware-fact"><small>'+esc(k)+'</small><strong>'+esc(v)+'</strong></div>').join("");
  return '<article class="firmware-card '+(x.category==="unconfirmed"?"is-pending":"")+'"><div class="card-topline"><span class="record-number">#'+String(displayNumber).padStart(2,"0")+'</span><span class="pill blue">'+deviceType+'</span><span class="pill '+(x.category==="unconfirmed"?"orange":"green")+'">'+esc(stageLabel(x.stage))+'</span><span class="verification">'+esc(x.verification||"狀態待確認")+'</span></div>'+(x.image_url?'<div class="device-image-wrap"><img src="'+esc(x.image_url)+'" alt="'+esc(x.device)+' 產品圖片" loading="lazy" decoding="async" onerror="this.parentElement.remove()"><span>圖片來源：'+esc(x.image_source||"來源待補")+'</span></div>':'')+'<h3>'+esc(x.device)+'</h3><div class="device-code">'+esc(x.codename)+' · '+esc(x.region||"TWXM")+'</div>'+models+'<div class="firmware-facts">'+facts+'</div>'+(packages?'<div class="package-list"><h4>套件／大小</h4>'+packages+'</div>':'<div class="package-list"><h4>套件／大小</h4><p>待補／待核實</p></div>')+(x.notes?'<p class="firmware-notes">'+esc(x.notes)+'</p>':"")+(sources?'<div class="card-links">'+sources+'</div>':"")+'</article>';
}
fetch("data/firmware.json?v=20261222-09", { cache: "no-store" }).then(r => { if (!r.ok) throw Error("資料讀取失敗"); return r.json(); }).then(data => {
  const items = data.firmware || [], order = new Map(items.map((x,i)=>[x,i]));
  const stable = items.filter(x=>x.category==="stable").sort((a,b)=>order.get(a)-order.get(b));
  const betaPublic = items.filter(x=>x.stage==="Public Beta").sort((a,b)=>order.get(a)-order.get(b));
  const betaInternal = items.filter(x=>x.stage==="Internal Beta").sort((a,b)=>order.get(a)-order.get(b));
  const pending = items.filter(x=>x.category==="unconfirmed" && !["Public Beta","Internal Beta"].includes(x.stage)).sort((a,b)=>order.get(a)-order.get(b));
  if ($("#stat-total")) $("#stat-total").textContent = items.length;
  if ($("#stat-stable")) $("#stat-stable").textContent = stable.length;
  if ($("#stat-pending")) $("#stat-pending").textContent = pending.length;
  const stageStats = [
    ["Full Release", "stat-full-release"],
    ["Public Release", "stat-public-release"],
    ["Ready Release", "stat-ready-release"],
    ["Mi Pilot", "stat-mi-pilot"],
    ["Public Beta", "stat-public-beta"],
    ["Internal Beta", "stat-internal-beta"]
  ];
  stageStats.forEach(([stage,id]) => {
    const el = $("#"+id);
    if (el) el.textContent = items.filter(x => x.stage === stage).length;
  });

  if ($("#stable-count")) $("#stable-count").textContent = stable.length+" 筆";
  if ($("#pending-count")) $("#pending-count").textContent = pending.length+" 筆";
  if ($("#public-beta-count")) $("#public-beta-count").textContent = betaPublic.length+" 筆";
  if ($("#internal-beta-count")) $("#internal-beta-count").textContent = betaInternal.length+" 筆";
  if ($("#home-total")) $("#home-total").textContent = items.length;
  if ($("#home-phone")) $("#home-phone").textContent = items.filter(x=>x.device_type!=="tablet").length;
  if ($("#home-tablet")) $("#home-tablet").textContent = items.filter(x=>x.device_type==="tablet").length;
  if ($("#latest-firmware")) {
    const latest = [...stable].sort((a,b)=>(b.release_date||"").localeCompare(a.release_date||"")).slice(0,4);
    $("#latest-firmware").innerHTML = latest.map(x => '<article class="firmware-card"><div class="card-topline"><span class="pill blue">'+(x.device_type==="tablet"?"平板":"手機")+'</span><span class="pill green">'+esc(stageLabel(x.stage))+'</span></div><h3>'+esc(x.device)+'</h3><div class="device-code">'+esc(x.version)+'</div><p class="firmware-notes">發布日期：'+esc(x.release_date||"待核實")+'</p><a class="button" href="firmware.html">查看韌體資料 →</a></article>').join("");
  }
  const search = $("#firmware-search"), filterButtons = document.querySelectorAll("[data-filter-group] [data-filter-value]"), count = $("#result-count");
  let selectedType = "all", selectedBrand = "all";
  const render = () => {
    const q = (search?.value || "").trim().toLowerCase();
    const match = x => {
      const brands = [x.device,...(x.models||[])].map(name => /^(Xiaomi|Redmi|POCO)\b/i.exec(name || "")?.[1]?.toLowerCase()).filter(Boolean);
      return [x.device,x.codename,x.version,x.stage,x.android,...(x.models||[])].join(" ").toLowerCase().includes(q)
        && (selectedType === "all" || (x.device_type || "phone") === selectedType)
        && (selectedBrand === "all" || brands.includes(selectedBrand));
    };
    const a = stable.filter(match), p = betaPublic.filter(match), i = betaInternal.filter(match), b = pending.filter(match);
    if ($("#stable-firmware")) $("#stable-firmware").innerHTML = a.map((x,n)=>card(x,n+1)).join("") || '<p class="empty-state">找不到符合的韌體紀錄</p>';
    if ($("#public-beta-firmware")) $("#public-beta-firmware").innerHTML = p.map((x,n)=>card(x,n+1)).join("") || '<p class="empty-state">目前沒有符合的 Public Beta 紀錄</p>';
    if ($("#internal-beta-firmware")) $("#internal-beta-firmware").innerHTML = i.map((x,n)=>card(x,n+1)).join("") || '<p class="empty-state">目前沒有符合的 Internal Beta 紀錄</p>';
    if ($("#pending-firmware")) $("#pending-firmware").innerHTML = b.map((x,n)=>card(x,n+1)).join("") || '<p class="empty-state">目前沒有符合的待核實紀錄</p>';
    if (count) count.textContent = "搜尋結果 "+(a.length+p.length+i.length+b.length)+" 筆";
  };
  render();
  if (search) search.addEventListener("input",render);
  filterButtons.forEach(button => button.addEventListener("click", () => {
    const group = button.closest("[data-filter-group]")?.dataset.filterGroup;
    const value = button.dataset.filterValue;
    if (value === "all") { selectedType = "all"; selectedBrand = "all"; }
    else if (group === "type") selectedType = value;
    else if (group === "brand") selectedBrand = value;
    filterButtons.forEach(item => {
      const itemGroup = item.closest("[data-filter-group]")?.dataset.filterGroup;
      const active = item.dataset.filterValue === "all"
        ? selectedType === "all" && selectedBrand === "all"
        : itemGroup === "type" ? item.dataset.filterValue === selectedType
        : item.dataset.filterValue === selectedBrand;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    render();
  }));
}).catch(() => ["#stable-firmware","#pending-firmware","#latest-firmware"].forEach(s => { const e=$(s); if(e)e.textContent="目前無法載入資料，請稍後再試"; }));
const chat = $("#random-chat");
if (chat) {
  const speakers = [
    {name:"鮪魚",avatar:"鮪",kind:"tuna",lines:["我只是路過，真的沒有要檢查網站進度 🤫","今天的韌體資料有更新嗎？我來巡一下","這個彩蛋室以後還能藏更多東西吧","先別催，讓網站慢慢長大啦"]},
    {name:"ChatGPT",avatar:"AI",kind:"ai",lines:["我有在施工，沒有在偷懶……大概","這個按鈕看起來很正常，我們先不要碰它","我建議先驗收，畢竟上次有人太急著發布","我只是程式碼，為什麼還要負責聊天啦"]},
    {name:"網頁管理員",avatar:"管",kind:"admin",lines:["本聊天室目前沒有客服，請自行享受安靜","網站還在打磨中，請勿敲打螢幕","今日公告：沒有公告也是一種公告","我只是想安靜地維護網站，真的"]},
    {name:"路過的訪客",avatar:"客",kind:"guest",lines:["咦？這裡怎麼還有聊天室","我是不是發現隱藏頁面了","有人知道這裡可以點什麼嗎？","我本來只想查個更新，結果迷路了"]},
    {name:"資料整理員",avatar:"DB",kind:"data",lines:["TWXM，記得是 TWXM，不要看錯區域","這筆資料還在核實，先不要急著下結論","資料可以慢慢補，正確比較重要","今天也要跟 MD5 和版本號和平相處"]}
  ];
  const shuffled = [...speakers].sort(() => Math.random() - .5).slice(0,3);
  chat.innerHTML = shuffled.map((s,i) => {
    const line = s.lines[Math.floor(Math.random()*s.lines.length)];
    const time = ["剛剛","現在","1 分鐘前"][i];
    return '<article class="chat-message '+s.kind+'"><div class="chat-avatar">'+s.avatar+'</div><div class="chat-content"><div class="chat-meta"><strong>'+s.name+'</strong><small>'+time+'</small></div><div class="chat-bubble">'+line+'</div></div></article>';
  }).join("");
}
})();
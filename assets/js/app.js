(() => {
const $ = s => document.querySelector(s);
document.querySelectorAll("[data-year]").forEach(e => e.textContent = new Date().getFullYear());
const menu = $(".menu-toggle"), nav = $("#site-nav");
if (menu && nav) menu.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menu.setAttribute("aria-expanded", String(open));
});
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const link = (url,label) => url ? '<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>' : "";
function card(x) {
  const packages = (x.packages || []).map(p => '<div class="package-row"><span>'+esc(p.type)+'</span><strong>'+esc(p.size || "大小待補")+'</strong>'+(p.url?link(p.url,"下載／查看"):"")+'</div>').join("");
  const sources = (x.sources || []).map(s => link(s.url,s.label)).join("");
  const deviceType = x.device_type === "tablet" ? "平板" : "手機";
  const models = x.models && x.models.length ? '<p class="model-alias">適用型號：'+x.models.map(esc).join("・")+'</p>' : "";
  const facts = [["HyperOS 版本",x.version],["Android",x.android],["發布日期",x.release_date||x.release_date_note||"待補／待核實"],["建置日期",x.build_date||"未提供"],["安全性更新",x.security_patch||"尚未提供"],["MD5",x.md5||"待補／待核實"]]
    .map(([k,v]) => '<div class="firmware-fact"><small>'+esc(k)+'</small><strong>'+esc(v)+'</strong></div>').join("");
  return '<article class="firmware-card '+(x.category==="unconfirmed"?"is-pending":"")+'"><div class="card-topline"><span class="record-number">#'+esc(x.number)+'</span><span class="pill blue">'+deviceType+'</span><span class="pill '+(x.category==="unconfirmed"?"orange":"green")+'">'+esc(x.stage)+'</span><span class="verification">'+esc(x.verification||"狀態待確認")+'</span></div><h3>'+esc(x.device)+'</h3><div class="device-code">'+esc(x.codename)+' · '+esc(x.region||"TWXM")+'</div>'+models+'<div class="firmware-facts">'+facts+'</div>'+(packages?'<div class="package-list"><h4>套件／大小</h4>'+packages+'</div>':'<div class="package-list"><h4>套件／大小</h4><p>待補／待核實</p></div>')+(x.notes?'<p class="firmware-notes">'+esc(x.notes)+'</p>':"")+(sources?'<div class="card-links">'+sources+'</div>':"")+'</article>';
}
fetch("data/firmware.json").then(r => { if (!r.ok) throw Error("資料讀取失敗"); return r.json(); }).then(data => {
  const items = data.firmware || [], stable = items.filter(x=>x.category==="stable"), pending = items.filter(x=>x.category==="unconfirmed");
  if ($("#stat-total")) $("#stat-total").textContent = items.length;
  if ($("#stat-stable")) $("#stat-stable").textContent = stable.length;
  if ($("#stat-pending")) $("#stat-pending").textContent = pending.length;
  if ($("#stable-count")) $("#stable-count").textContent = stable.length+" 筆";
  if ($("#pending-count")) $("#pending-count").textContent = pending.length+" 筆";
  if ($("#home-total")) $("#home-total").textContent = items.length;
  if ($("#home-phone")) $("#home-phone").textContent = items.filter(x=>x.device_type!=="tablet").length;
  if ($("#home-tablet")) $("#home-tablet").textContent = items.filter(x=>x.device_type==="tablet").length;
  if ($("#latest-firmware")) {
    const latest = [...stable].sort((a,b)=>(b.release_date||"").localeCompare(a.release_date||"")).slice(0,4);
    $("#latest-firmware").innerHTML = latest.map(x => '<article class="firmware-card"><div class="card-topline"><span class="pill blue">'+(x.device_type==="tablet"?"平板":"手機")+'</span><span class="pill green">'+esc(x.stage)+'</span></div><h3>'+esc(x.device)+'</h3><div class="device-code">'+esc(x.version)+'</div><p class="firmware-notes">發布日期：'+esc(x.release_date||"待核實")+'</p><a class="button" href="firmware.html">查看韌體資料 →</a></article>').join("");
  }
  const search = $("#firmware-search"), deviceFilter = $("#device-filter"), count = $("#result-count");
  const render = () => {
    const q = (search?.value || "").trim().toLowerCase();
    const type = deviceFilter?.value || "all";
    const match = x => [x.device,x.codename,x.version,x.stage,x.android,...(x.models||[])].join(" ").toLowerCase().includes(q) && (type === "all" || (x.device_type || "phone") === type);
    const a = stable.filter(match), b = pending.filter(match);
    if ($("#stable-firmware")) $("#stable-firmware").innerHTML = a.map(card).join("") || '<p class="empty-state">找不到符合的韌體紀錄</p>';
    if ($("#pending-firmware")) $("#pending-firmware").innerHTML = b.map(card).join("") || '<p class="empty-state">目前沒有符合的待核實紀錄</p>';
    if (count) count.textContent = "搜尋結果 "+(a.length+b.length)+" 筆";
  };
  render();
  if (search) search.addEventListener("input",render);
  if (deviceFilter) deviceFilter.addEventListener("change",render);
}).catch(() => ["#stable-firmware","#pending-firmware","#latest-firmware"].forEach(s => { const e=$(s); if(e)e.textContent="目前無法載入資料，請稍後再試"; }));
const quotes = ["你又來啦？新版還在施工喔","這裡不是故障，只是還沒準備好","網站管理員正在努力讓資料保持正確","謝謝你願意等等，更新正在路上"];
const quote = $("#random-quote");
if (quote) quote.textContent = quotes[Math.floor(Math.random()*quotes.length)];
})();
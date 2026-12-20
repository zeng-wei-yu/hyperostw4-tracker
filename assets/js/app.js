(() => {
const $=s=>document.querySelector(s);
document.querySelectorAll("[data-year]").forEach(e=>e.textContent=new Date().getFullYear());
const menu=$(".menu-toggle"),nav=$("#site-nav");
if(menu&&nav)menu.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));});
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const link=(url,label)=>url?'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>':"";
function card(x){
const packages=(x.packages||[]).map(p=>'<div class="package-row"><span>'+esc(p.type)+'</span><strong>'+esc(p.size||"大小待補")+'</strong>'+(p.url?link(p.url,"下載／查看"):"")+'</div>').join("");
const sources=(x.sources||[]).map(s=>link(s.url,s.label)).join("");
const deviceType=x.device_type==="tablet"?"平板":"手機";
const typeBadge='<span class="pill blue">'+deviceType+'</span>';
const models=x.models&&x.models.length?'<p class="model-alias">適用型號：'+x.models.map(esc).join("・")+'</p>':"";
const facts=[
["HyperOS 版本",x.version],["Android",x.android],["發布日期",x.release_date||x.release_date_note||"待補／待核實"],
["建置日期",x.build_date||"未提供"],["安全性更新",x.security_patch||"尚未提供"],["MD5",x.md5||"待補／待核實"]
].map(([k,v])=>'<div class="firmware-fact"><small>'+esc(k)+'</small><strong>'+esc(v)+'</strong></div>').join("");
return '<article class="firmware-card '+(x.category==="unconfirmed"?"is-pending":"")+'"><div class="card-topline"><span class="record-number">#'+esc(x.number)+'</span>'+typeBadge+'<span class="pill '+(x.category==="unconfirmed"?"orange":"green")+'">'+esc(x.stage)+'</span><span class="verification">'+esc(x.verification||"狀態待確認")+'</span></div><h3>'+esc(x.device)+'</h3><div class="device-code">'+esc(x.codename)+' · '+esc(x.region||"TWXM")+'</div>'+models+'<div class="firmware-facts">'+facts+'</div>'+(packages?'<div class="package-list"><h4>套件／大小</h4>'+packages+'</div>':'<div class="package-list"><h4>套件／大小</h4><p>待補／待核實</p></div>')+(x.notes?'<p class="firmware-notes">'+esc(x.notes)+'</p>':"")+(sources?'<div class="card-links">'+sources+'</div>':"")+'</article>';
}
fetch("data/firmware.json").then(r=>{if(!r.ok)throw Error("資料讀取失敗");return r.json();}).then(data=>{
const items=data.firmware||[],stable=items.filter(x=>x.category==="stable"),pending=items.filter(x=>x.category==="unconfirmed"),search=$("#firmware-search"),count=$("#result-count");
$("#stat-total").textContent=items.length;$("#stat-stable").textContent=stable.length;$("#stat-pending").textContent=pending.length;
$("#stable-count").textContent=stable.length+" 筆";$("#pending-count").textContent=pending.length+" 筆";
const render=()=>{
const q=(search?.value||"").trim().toLowerCase();
const match=x=>[x.device,x.codename,x.version,x.stage,x.android,...(x.models||[])].join(" ").toLowerCase().includes(q);
const a=stable.filter(match),b=pending.filter(match);
$("#stable-firmware").innerHTML=a.map(card).join("")||'<p class="empty-state">找不到符合的韌體紀錄</p>';
$("#pending-firmware").innerHTML=b.map(card).join("")||'<p class="empty-state">目前沒有符合的待核實紀錄</p>';
count.textContent="搜尋結果 "+(a.length+b.length)+" 筆";
};
render();if(search)search.addEventListener("input",render);
}).catch(()=>["#stable-firmware","#pending-firmware"].forEach(s=>{const e=$(s);if(e)e.textContent="目前無法載入資料，請稍後再試";}));
})();
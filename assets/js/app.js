(() => {
const $=s=>document.querySelector(s);
document.querySelectorAll("[data-year]").forEach(e=>e.textContent=new Date().getFullYear());
const menu=$(".menu-toggle"),nav=$("#site-nav");
if(menu&&nav)menu.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));});
const quotes=["你又來啦？新版還沒做好喔 🤣","彩蛋室目前施工中，請勿敲打玻璃","管理員正在確認版本號，請稍候……","這裡先幫未來留個位置，驚喜還在路上","你找到這裡了，觀察力不錯嘛"];
const quote=$("#random-quote");if(quote)quote.textContent=quotes[Math.floor(Math.random()*quotes.length)];
function card(x){
let links=[];
if(x.downloads&&x.downloads.full_ota)links.push('<a href="'+x.downloads.full_ota+'" target="_blank" rel="noopener">Full OTA 下載 ↗</a>');
if(x.downloads&&x.downloads.fastboot)links.push('<a href="'+x.downloads.fastboot+'" target="_blank" rel="noopener">Fastboot ROM 下載 ↗</a>');
if(x.downloads&&x.downloads.recovery_info)links.push('<a href="'+x.downloads.recovery_info+'" target="_blank" rel="noopener">Recovery ROM 資訊頁 ↗</a>');
if(x.changelog)links.push('<a href="'+x.changelog+'" target="_blank" rel="noopener">更新內容來源 ↗</a>');
return '<article class="firmware-card"><span class="pill green">'+(x.status||"狀態待確認")+'</span><h3>'+x.device+'</h3><div class="device-code">'+x.codename+' · '+x.region+'</div><div class="meta-row"><span class="pill blue">'+x.version+'</span><span class="pill">'+x.android+'</span></div><div class="facts"><div><small>安全性更新</small><strong>'+(x.security_patch||"尚未提供")+'</strong></div><div><small>發布日期</small><strong>'+(x.release_date||"尚未確認")+'</strong></div><div><small>建置日期</small><strong>'+(x.build_date||"尚未確認")+'</strong></div><div><small>套件大小</small><strong>'+(x.package_size||"尚未提供")+'</strong></div></div>'+(x.notes?'<p class="device-code">'+x.notes+'</p>':'')+(links.length?'<div class="card-links">'+links.join("")+'</div>':'')+'</article>';
}
fetch("data/firmware.json").then(r=>{if(!r.ok)throw Error("資料讀取失敗");return r.json();}).then(data=>{
const items=data.firmware||[],latest=$("#latest-firmware"),list=$("#firmware-list"),search=$("#firmware-search"),count=$("#result-count");
if(latest)latest.innerHTML=items.slice(0,2).map(card).join("")||"目前沒有更新資料";
if(list){const render=()=>{const q=(search?search.value:"").trim().toLowerCase(),filtered=items.filter(x=>[x.device,(x.models||[]).join(" "),x.codename,x.version,x.status].join(" ").toLowerCase().includes(q));list.innerHTML=filtered.map(card).join("")||"找不到符合的韌體資料";if(count)count.textContent="共 "+filtered.length+" 筆資料";};render();if(search)search.addEventListener("input",render);}
}).catch(()=>["#latest-firmware","#firmware-list"].forEach(s=>{const e=$(s);if(e)e.textContent="目前無法載入資料，請稍後再試";}));
})();
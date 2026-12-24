'use strict';
let foodFilters={scope:'candidate',region:'',category:'',price:'',score:'',reservation:''};
let shopFilters={day:'',category:'',region:''};
const isFormalFood=r=>r.researchStatus==='original'||r.status.startsWith('Excel');
const researchLinks=urls=>(urls||[]).map((url,i)=>ext(url,'來源 '+(i+1),'link-line')).join(' · ');
function sourceDescription(){return '依12/24更新包整理；評分、預算、營業與步行資料未於本輪重新查證，請以店家當日公告為準。'}
function renderIntegratedNotice(){
  const u=window.TRIP_UPDATES,el=$('travelNotice');if(!el||!u)return;
  el.innerHTML=`<div class="panel travel-update"><div class="kicker">Travel notes · 2026.12.24</div><h2>票券與旅行提醒</h2><p><span class="tag">已購買</span> <b>${esc(u.pass.name)}</b> · <strong>${esc(u.pass.start)}–${esc(u.pass.end)}</strong>（五天／DAY 2–6）</p><p class="small">1/6、1/12、1/13不在使用期間；博多—小倉山陽新幹線及地鐵、西鐵、市電不包含。當日JR區間仍須核對適用範圍。</p><p class="source-note">正式行程來源：12/24版Excel，84筆原始列與54個合併範圍已核對。${ext('https://www.jrkyushu.co.jp/chinese/railpass/railpass.html','JR官方使用範圍','link-line')}</p>${storageIssue?`<p class="update-pending" role="alert">${esc(storageIssue)}</p>`:''}${state.data.sourceRevision!==original.sourceRevision?'<p class="update-pending">此瀏覽器仍保留舊版行程。資料升級未完成，請先備份並聯絡維護者；目前內容不代表新版Excel。</p>':''}${window.tripUpgradeResult?.changed?`<p class="small">已保留升級前的文字資料，並帶回可辨識的個人修改。${window.tripUpgradeResult.conflicts?'另有 '+window.tripUpgradeResult.conflicts+' 項舊版修改／刪除無法唯一對應，請核對「舊版保留」及原始備份。':''}</p>`:''}<details><summary>資料更新與舊版保留</summary><p class="small">本站修改只保存在此瀏覽器。舊帳本、清單與照片未清除；下載的舊文字資料不含IndexedDB照片，請勿當成完整相簿備份。</p><button class="btn tiny" id="downloadPrevious" type="button">下載升級前文字資料</button><p class="small" id="previousStatus" role="status"></p></details></div>`;
  if(state.data.upgradeConflicts)$('travelNotice').querySelector('.panel').insertAdjacentHTML('beforeend',`<p class="update-pending">有 ${esc(state.data.upgradeConflicts)} 項舊版個人修改、刪除或排序無法唯一對應。請核對「舊版保留」項目與升級前文字資料；未自動套用的排序仍保留於備份。</p>`);
  $('downloadPrevious').onclick=()=>{try{const raw=localStorage.getItem(key+':before-'+original.sourceRevision);if(!raw){$('previousStatus').textContent='此瀏覽器沒有升級前文字備份。';return}JSON.parse(raw);download('kyushu-before-update-raw-state.json',raw,'application/json');$('previousStatus').textContent='已下載原始文字資料；不含照片。'}catch{ $('previousStatus').textContent='無法讀取舊文字資料，請保留此瀏覽器並聯絡維護者。'}};
}
function renderIntegratedHome(){
  renderHomeLegacy();
  $('allWarnings').innerHTML=state.data.days.map(d=>`<details ${d.day===1?'open':''} class="warning-day"><summary><b>${esc(dayLabel(d))}</b>　${esc(d.title)} <span class="tag warn">${d.notes.length} 項</span></summary><div class="notes"><ul>${d.notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul><button class="btn tiny" data-day="${d.day}" data-scroll="1">查看當日</button></div></details>`).join('')+`<p class="source-note">原表金額的幣別及單人／全團基準未明，不直接列為實際支出。航班為當地時間；同地點上下時間依原表分為抵達／離開，航廈為集合／起飛；共用時間的多個地點為陸續彈性安排。</p>`;
  renderIntegratedNotice();
}
function sourceTiming(x){
  const base=original.days.flatMap(d=>d.items).find(n=>n.row===x.row);
  return base&&x.time!==base.time?{time:x.time,role:'自行修改'}:{time:x.displayTime||x.time,role:x.timeRole};
}
function formalFoodDetails(r){
  return `<details class="inline-food"><summary>餐飲資訊 · ${esc(r.name)}</summary><p>${esc(r.dish)}</p><p><b>規劃預算：</b>${esc(r.price)}</p><p><b>預約條件：</b>${esc(r.reservation||'待確認')}（不代表已訂位）</p><p><b>營業：</b>${esc(r.hours)}</p><p class="small">${esc(r.researchNote||'')}</p>${researchLinks(r.sources)}<p class="source-note">${esc(r.reviewDate||'2026-12-24')} 更新包紀錄</p></details>`;
}
function renderIntegratedDay(){
  const d=getD(),r=window.TRIP_RESEARCH;
  $('dayTabs').innerHTML=state.data.days.map(x=>`<button type="button" class="${x.day===day?'selected':''}" data-day="${x.day}">${dayLabel(x)}</button>`).join('');
  const categories={primary:['主要景點','primary'],secondary:['次要景點','secondary'],flexible:['彈性行程','flexible'],transport:['交通','transport'],lodging:['住宿','lodging'],black:['原表說明','info'],unclassified:['原表未分類','info']};
  const items=d.items.map(x=>{
    const timing=sourceTiming(x),cat=categories[x.category]||categories.unclassified;
    const food=state.data.restaurants.filter(f=>isFormalFood(f)&&f.day.includes(d.day)&&f.excelRow===x.row);
    return `<article class="event ${x.legacyPreserved?'legacy-item':''}"><div class="time">${esc(timing.time||'未定')}<small class="time-role">${esc(timing.role||'原表時點')}</small></div><div class="event-body">${sourceTag(x)} <span class="itinerary-kind ${cat[1]}">${cat[0]}</span>${x.legacyPreserved?'<span class="tag warn">舊版保留 · 未自動合併</span>':''}<h3>${esc(x.name)}</h3>${x.flexGroup?`<p class="small">同時段彈性安排 · ${esc(x.flexGroup)}；非各地點同時抵達。</p>`:''}${x.desc?`<p>${esc(x.desc)}</p>`:''}${x.query?`<p class="small">地址：${esc(x.address||'精確地址待確認；地圖以原名搜尋')}</p>`:''}${x.item||x.price?`<p><b>原表項目：</b>${esc(x.item||'未填')} ${x.price?`· ${esc(x.price)}（幣別／基準待確認）`:''}</p>`:''}${x.note?`<p><b>原表備註：</b>${esc(x.note)}</p>`:''}${x.sharedNote&&!x.note?`<p class="small">共用備註（R${esc(x.sharedNoteRow)}）：${esc(x.sharedNote)}</p>`:''}${x.stay?`<p>停留：${esc(x.stay)}</p>`:''}${x.transit?`<p>交通：${esc(x.transit)}</p>`:''}${food.map(formalFoodDetails).join('')}<div class="actions">${x.query?ext(map(x.query),'Google Maps'):''}${ext(x.site,'原有資料來源')}</div></div></article>`;
  }).join('');
  const unique=d.items.filter(x=>x.query).filter((x,i,a)=>a.findIndex(y=>y.query===x.query)===i);
  const formal=state.data.restaurants.filter(f=>isFormalFood(f)&&f.day.includes(d.day));
  const connections=r.connections.filter(c=>c.day===d.day);
  $('dayContent').innerHTML=`<div class="day-hero"><div><div class="kicker">${esc(d.en)}</div><div class="day-no">${dayLabel(d)}</div><h2>${esc(d.title)}</h2><p class="small">${d.items.length} 筆原始列／保留的個人項目</p><div class="actions"><button class="btn tiny" data-foodday="${day}">餐飲推薦</button><button class="btn tiny" data-shopday="${day}">特色店家</button></div></div>${picture(d.photo,d.en)}</div><div class="legend" aria-label="原表分類">${Object.values(categories).slice(0,5).map(([label,c])=>`<span class="itinerary-kind ${c}">${label}</span>`).join('')}</div>${integratedTransportHtml(d)}<div class="day-layout"><div class="panel"><h3>時間軸 · Timeline</h3><p class="small">保留每筆原始列與空白語意；候選餐廳及備案不另建行程。</p><div class="timeline">${items}</div></div><aside class="aside"><div class="panel map-panel"><h3>當日地圖 · Map</h3>${unique.length?`<select class="place-select" id="placeSelect" aria-label="選擇地點">${unique.map(x=>`<option value="${esc(x.query)}">${esc(x.name)}</option>`).join('')}</select><iframe class="mapframe" id="mapFrame" title="Google Maps 地點" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${enc(unique[0].query)}&output=embed"></iframe><div class="actions"><a id="mapOpen" class="btn tiny" href="${map(unique[0].query)}" target="_blank" rel="noopener">開啟地圖 ↗</a></div>`:'<p>地點尚未指定</p>'}<p class="source-note">地點搜尋非精確地址保證；Google Maps需網路。</p></div><div class="panel"><h3>今日住宿</h3><p>${esc(d.lodging)}</p></div><div class="panel"><h3>原表餐飲</h3>${formal.map(f=>`<p><span class="tag">Excel R${esc(f.excelRow||'自訂')}</span> ${esc(f.name)}</p>`).join('')||'<p class="small">原表沒有指定店家；推薦另列。</p>'}<button class="btn tiny" data-foodday="${day}">另看餐飲候選</button></div><div class="panel notes"><h3>注意事項</h3><ul>${d.notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul></div><div class="panel"><h3>步行與交通銜接</h3><p class="small">以下為補充估算及建議停留，非原表確定時段。</p>${connections.map(c=>`<details class="connection"><summary>${esc(c.origin)} → ${esc(c.destination)}</summary><p>${esc(c.mode)} · ${esc(c.travel_time)}</p><p>建議停留：${esc(c.suggested_stay||'待確認')}</p><p class="small">${esc(c.note||'')}</p>${ext(c.maps_url,'查詢路線')}</details>`).join('')||'<p class="small">暫無補充銜接資料。</p>'}<p class="source-note">2026/12/24 更新包紀錄；路況依現場。</p></div></aside></div>`;
  $('dayContent').querySelectorAll('.timeline .event').forEach((event,i)=>{const x=d.items[i];if(x.photo)event.querySelector('h3').insertAdjacentHTML('afterend',picture(x.photo,x.name)+srcPhoto(x.photo))});
  if($('placeSelect'))$('placeSelect').onchange=e=>{$('mapFrame').src='https://maps.google.com/maps?q='+enc(e.target.value)+'&output=embed';$('mapOpen').href=map(e.target.value)};
}
function integratedTransportHtml(d){
  const research=window.TRIP_RESEARCH,list=research.rail.filter(t=>t.day===d.day),main=list.filter(t=>t.plan_role!=='backup'),backups=list.filter(t=>t.plan_role==='backup');
  if(!list.length)return '';
  const u=window.TRIP_UPDATES;
  const booking=d.day===4?`<div class="reservation-card"><span class="tag">全車指定席 · 八席訂位完成</span><h3>雙星4047</h3><p>武雄溫泉 → 長崎 · 10:22–13:15</p><p><b>第3車廂</b></p><details id="seatDetails"><summary>查看八人座位編號</summary><div class="seat-list">${u.booking.seats.map(s=>`<span>${esc(s)}</span>`).join('')}</div><p class="source-note">座位編號清單，非官方車廂配置；依使用者回報。前端收合不等於私密，公開發布時仍可被讀取。</p></details></div>`:'';
  const card=t=>{
    const eligible=d.day>=2&&d.day<=6;
    const pass=t.rail_pass_coverage==='not_covered'?'不適用 JR Pass':!eligible?'使用日外 · 另行購票／確認':'在使用日期內 · 適用區間另核對';
    const sourceFirst=t.day===5&&t.origin==='熊本'&&t.destination==='久留米'?'原表：新幹線 燕306':t.service;
    return `<li data-rail-id="${esc(t.id)}"><b>${esc(sourceFirst)}</b><p>${esc(t.origin)} → ${esc(t.destination)} · ${esc(t.source_schedule)}</p><span class="tag blue">${esc(t.seat_label)}</span> <span class="tag ${t.reservation_status==='confirmed'?'':'blue'}">${t.reservation_status==='confirmed'?'訂位完成':t.reservation_status==='not_required'?'通常免劃位':'訂位狀態未回報'}</span><p class="small">${esc(t.status)} · ${pass}</p>${t.note?`<p class="small">${esc(t.note)}</p>`:''}${t.prior_research_note?`<details><summary>原表與補充查詢差異</summary><p class="small">${esc(t.service)} · ${esc(t.prior_research_note)}</p></details>`:''}<div class="actions">${ext(t.maps_url,'交通路線')}${researchLinks(t.source_urls)}</div><p class="source-note">資料日期 ${esc(t.checked_at||research.reviewDate)}；行駛確認不等於已劃位。</p></li>`;
  };
  return `<section class="panel travel-update day-transport" aria-label="交通主案與備案"><h3>鐵道交通手帖</h3>${booking}<ul class="train-list">${main.map(card).join('')}</ul>${backups.length?`<details class="transport-alternatives"><summary>備案車次（${backups.length}）</summary><p class="small">擇一替代主案；不另加入正式時間軸，不累加時間與費用。研究提出的備案與原表備案分開標示。</p><ul class="train-list">${backups.map(card).join('')}</ul></details>`:''}</section>`;
}
function filterOptions(el,values,placeholder){
  const previous=el.value;el.innerHTML=`<option value="">${esc(placeholder)}</option>`+[...new Set(values.filter(Boolean))].sort().map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join('');el.value=previous;
}
function foodPrice(r){const nums=String(r.price||r.budgetRange||'').replace(/,/g,'').match(/\d+/g);return nums?Math.max(...nums.map(Number)):null}
function acceptsReservation(r){return !/不可|不接受|不提供/.test(r.reservation||'')&&/可.*預約|可.*予約|電話預約|建議預約|優先預約|可訂位/.test(r.reservation||'')}
function renderIntegratedFood(){
  $('foodTabs').innerHTML=[0,1,2,3,4,5,6,7,8].map(x=>`<button class="${foodDay===x?'selected':''}" data-foodfilter="${x}">${x?'DAY '+x:'全部'}</button>`).join('');
  const all=state.data.restaurants.map((r,i)=>({r,i}));
  filterOptions($('foodRegion'),all.map(({r})=>r.anchor),'所有地區');filterOptions($('foodCategory'),all.map(({r})=>r.category),'所有料理');
  const list=all.filter(({r})=>{
    if(foodDay&&!r.day.includes(foodDay))return false;
    if(foodFilters.scope==='candidate'&&isFormalFood(r)||foodFilters.scope==='original'&&!isFormalFood(r))return false;
    if(foodFilters.region&&r.anchor!==foodFilters.region||foodFilters.category&&r.category!==foodFilters.category)return false;
    const price=foodPrice(r);
    if(foodFilters.price==='low'&&(price===null||price>1500)||foodFilters.price==='mid'&&(price===null||price<=1500||price>3500)||foodFilters.price==='high'&&(price===null||price<=3500))return false;
    if(foodFilters.score&&(typeof r.score!=='number'||r.score<Number(foodFilters.score)))return false;
    if(foodFilters.reservation==='accept'&&!acceptsReservation(r)||foodFilters.reservation==='no'&&!/不可|不接受|不提供/.test(r.reservation||'')||foodFilters.reservation==='unknown'&&!/待確認|未確認/.test(r.reservation||'待確認'))return false;
    return true;
  });
  $('foodCount').textContent=`顯示 ${list.length} 筆 · 全部 ${all.filter(({r})=>!isFormalFood(r)).length} 筆候選／${all.filter(({r})=>isFormalFood(r)).length} 筆原表餐飲`;
  $('foodCards').innerHTML=list.map(({r,i})=>`<article class="panel food research-food" data-food-id="${esc(r.id||i)}"><div class="food-body"><span class="tag ${isFormalFood(r)?'':'blue'}">${esc(r.status)}</span> <span class="small">${r.day.map(d=>'DAY '+d).join(' / ')} · ${esc(r.category||'未分類')}</span><h3>${esc(r.name)}</h3><p class="small">${esc(r.anchor||'地區待確認')}</p><div class="food-score">Tabelog <b>${typeof r.score==='number'?r.score.toFixed(2):'未取得'}</b><span class="small"> · ${esc(r.reviewDate||'更新包未填日期')} 紀錄</span></div><div class="details"><div><b>預算</b> ${esc(r.price)}</div><div><b>推薦</b> ${esc(r.dish||'待確認')}</div><div><b>預約</b> ${esc(r.reservation||'待確認')} · 尚未回報訂位</div><div><b>營業</b> ${esc(r.hours||'待確認')}</div><div><b>動線</b> ${esc(r.access||'待確認')}</div></div>${r.researchNote?`<p class="small">${esc(r.researchNote)}</p>`:''}${r.tags?.length?`<p class="small">${r.tags.map(esc).join(' · ')}（研究分類，非Google搜尋量排名）</p>`:''}<div class="actions">${ext(r.mapsUrl||map(r.query),'Google Maps')}${researchLinks(r.sources||[r.site])}<button class="btn tiny" data-editfood="${i}">編輯</button></div><p class="source-note">${esc(r.budgetBasis||'價格待核對')} · 候選不自動加入行程</p></div></article>`).join('')||'<div class="empty">沒有符合條件的店家。請調整或重設篩選。</div>';
}
function renderShops(){
  const shops=window.TRIP_RESEARCH.shops;
  filterOptions($('shopRegion'),shops.map(s=>s.anchor),'所有地區');
  const list=shops.filter(s=>(!shopFilters.day||s.day===+shopFilters.day)&&(!shopFilters.region||s.anchor===shopFilters.region)&&(!shopFilters.category||s.category.includes(shopFilters.category)));
  $('shopCount').textContent=`顯示 ${list.length}／${shops.length} 筆特色探索候選`;
  $('shopCards').innerHTML=list.map(s=>`<article class="panel shop-card" data-shop-id="${esc(s.id)}"><span class="tag blue">候選 · DAY ${s.day}</span><h3>${esc(s.name)}</h3><p class="small">${esc(s.anchor)} · ${esc(s.category)}</p><p>${esc(s.description)}</p><p><b>步行：</b>${esc(s.walking_time)}<br><b>建議停留：</b>${esc(s.suggested_stay_minutes)} 分鐘<br><b>營業：</b>${esc(s.hours_status||'待確認')}</p><p class="source-note">${esc(s.walking_status)} · ${esc(s.popularity_evidence)}</p><div class="actions">${ext(s.maps_url,'地圖')}${ext(s.walking_url,'步行路線')}${researchLinks(s.source_urls)}</div><p class="source-note">2026/12/24 更新包紀錄 · 不加入正式時間軸</p></article>`).join('')||'<div class="empty">沒有符合條件的特色店家。</div>';
}
function initEnrichmentFilters(){
  for(const [id,k] of [['foodScope','scope'],['foodRegion','region'],['foodCategory','category'],['foodPrice','price'],['foodScore','score'],['foodReservation','reservation']])$(id).onchange=e=>{foodFilters[k]=e.target.value;renderFood()};
  $('resetFoodFilters').onclick=()=>{foodDay=0;foodFilters={scope:'candidate',region:'',category:'',price:'',score:'',reservation:''};for(const id of ['foodRegion','foodCategory','foodPrice','foodScore','foodReservation'])$(id).value='';$('foodScope').value='candidate';renderFood()};
  for(const [id,k] of [['shopDay','day'],['shopCategory','category'],['shopRegion','region']])$(id).onchange=e=>{shopFilters[k]=e.target.value;renderShops()};
  $('resetShopFilters').onclick=()=>{shopFilters={day:'',category:'',region:''};for(const id of ['shopDay','shopCategory','shopRegion'])$(id).value='';renderShops()};
  document.addEventListener('click',e=>{const t=e.target.closest('[data-shopday]');if(t){shopFilters.day=t.dataset.shopday;$('shopDay').value=shopFilters.day;renderShops();location.hash='explore'}});
  renderShops();
}

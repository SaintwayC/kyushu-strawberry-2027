'use strict';
let shopDay=0;
const isFormalFood=r=>r.researchStatus==='original'||r.status.startsWith('Excel');
function travelerText(value){return window.TripMoney.text(value).replace(/Excel/g,'行程').replace(/原表/g,'行程').replace(/前次公開查詢/g,'查詢班表').replace(/保留原文並分列[；。]?/g,'').replace(/（原表）/g,'').replace(/（行程）/g,'')}
function sourceTiming(x){
  const base=original.days.flatMap(d=>d.items).find(n=>n.row===x.row);
  return base&&x.time!==base.time?{time:x.time,role:'自訂時間'}:{time:x.displayTime||x.time,role:x.timeRole==='自行修改'?'自訂時間':x.timeRole};
}
function renderIntegratedNotice(){
  const u=window.TRIP_UPDATES,el=$('travelNotice');if(!el||!u)return;
  const problem=storageIssue||state.data.sourceRevision!==original.sourceRevision||state.data.upgradeConflicts;
  el.innerHTML=`<div class="panel travel-update"><div class="kicker">Rail pass</div><h2>北九州 JR Pass</h2><p><span class="tag">已購買</span> <strong>${esc(u.pass.start)}–${esc(u.pass.end)}</strong> · 五天</p><p class="small">1/6、1/12、1/13交通另行購票。博多—小倉山陽新幹線、地鐵、西鐵及市電不包含。</p>${problem?'<p class="update-pending" role="alert">此裝置有尚待處理的行程或儲存問題，請保留資料並聯絡維護者。</p><button id="downloadPrevious" class="btn tiny" type="button">下載此裝置的保留資料</button>':''}</div>`;
  if($('downloadPrevious'))$('downloadPrevious').onclick=()=>{try{const raw=localStorage.getItem(key+':before-'+original.sourceRevision)||localStorage.getItem(key);if(raw)download('kyushu-preserved-text.json',raw,'application/json');else toast('此裝置尚無保留資料')}catch{toast('暫時無法讀取，請保留此瀏覽器並聯絡維護者')}};
}
function renderIntegratedHome(){
  $('dayCards').innerHTML=state.data.days.map(d=>`<a class="day-card" href="#days" data-day="${d.day}">${picture(d.photo,d.en)}<div class="day-info"><div class="day-no">${dayLabel(d)}</div><h3>${esc(d.title)}</h3><small>${esc(d.en)}</small></div></a>`).join('');
  renderIntegratedNotice();
}
function formalFoodDetails(r){return `<details class="inline-food"><summary>${esc(r.name)}</summary><p><b>預算：</b>${esc(window.TripMoney.text(r.price))}</p><p><b>推薦：</b>${esc(r.dish||'待確認')}</p>${ext(r.mapsUrl||map(r.query),'Google Maps')}</details>`}
function renderIntegratedDay(){
  const d=getD();
  $('dayTabs').innerHTML=state.data.days.map(x=>`<button type="button" class="${x.day===day?'selected':''}" data-day="${x.day}">${dayLabel(x)}</button>`).join('');
  const categories={primary:['主要景點','primary'],secondary:['次要景點','secondary'],flexible:['彈性行程','flexible'],transport:['交通','transport'],lodging:['住宿','lodging'],black:['旅途筆記','info'],unclassified:['行程','info']};
  const items=d.items.map(x=>{
    const timing=sourceTiming(x),cat=categories[x.category]||categories.unclassified;
    const related=state.data.restaurants.filter(r=>isFormalFood(r)&&r.day.includes(d.day)&&r.excelRow===x.row);
    const title=x.timeRole==='起飛'?x.name.replace('（離開）','（起飛）'):x.name;
    const note=x.note||x.sharedNote;
    return `<article class="event"><div class="time">${esc(timing.time||'未定')}${timing.role?`<small class="time-role">${esc(timing.role)}</small>`:''}</div><div class="event-body"><span class="itinerary-kind ${cat[1]}">${cat[0]}</span><h3>${esc(title)}</h3>${x.flexGroup?'<p class="small">同時段彈性安排</p>':''}${x.photo?picture(x.photo,x.name):''}${x.desc?`<p>${esc(travelerText(x.desc))}</p>`:''}${x.address?`<p class="small">${esc(travelerText(x.address))}</p>`:''}${x.item||x.price?`<p><b>項目：</b>${esc(x.item||'未填')}${x.price?` · ${esc(window.TripMoney.item(x))}`:''}</p>`:''}${note?`<p><b>備註：</b>${esc(travelerText(note))}</p>`:''}${x.stay?`<p>停留：${esc(travelerText(x.stay))}</p>`:''}${x.transit?`<p>交通：${esc(travelerText(x.transit))}</p>`:''}${related.map(formalFoodDetails).join('')}<div class="actions">${x.query?ext(map(x.query),'Google Maps'):''}</div></div></article>`;
  }).join('');
  const unique=d.items.filter(x=>x.query).filter((x,i,a)=>a.findIndex(y=>y.query===x.query)===i);
  $('dayContent').innerHTML=`<div class="day-hero"><div><div class="kicker">${esc(d.en)}</div><div class="day-no">${dayLabel(d)}</div><h2>${esc(d.title)}</h2><div class="actions">${d.day<=7?`<button class="btn tiny" data-foodday="${day}">九州食光</button>`:''}${d.day>=2&&d.day<=7?`<button class="btn tiny" data-shopday="${day}">巷弄小發現</button>`:''}</div></div>${picture(d.photo,d.en)}</div><div class="legend" aria-label="行程分類">${Object.values(categories).slice(0,5).map(([label,c])=>`<span class="itinerary-kind ${c}">${label}</span>`).join('')}</div><div class="day-layout"><div class="panel timeline-panel"><h3>時間軸</h3><div class="timeline">${items}</div></div><aside class="aside"><div class="panel map-panel"><h3>當日地圖 · Map</h3>${unique.length?`<select class="place-select" id="placeSelect" aria-label="選擇地點">${unique.map(x=>`<option value="${esc(x.query)}">${esc(x.name)}</option>`).join('')}</select><iframe class="mapframe" id="mapFrame" title="Google Maps 地點" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${enc(unique[0].query)}&output=embed"></iframe><div class="actions"><a id="mapOpen" class="btn tiny" href="${map(unique[0].query)}" target="_blank" rel="noopener">開啟地圖 ↗</a></div>`:'<p>地點尚未指定</p>'}</div>${d.day>=2&&d.day<=7?integratedTransportHtml(d):''}</aside></div>`;
  $('dayContent').querySelectorAll('.timeline .event').forEach((el,i)=>{if(d.items[i].subtitle)el.querySelector('h3').insertAdjacentHTML('afterend',`<p class="event-subtitle">${esc(d.items[i].subtitle)}</p>`)});
  if($('placeSelect'))$('placeSelect').onchange=e=>{$('mapFrame').src='https://maps.google.com/maps?q='+enc(e.target.value)+'&output=embed';$('mapOpen').href=map(e.target.value)};
}
function integratedTransportHtml(d){
  const list=window.TRIP_RESEARCH.rail.filter(r=>r.day===d.day),main=list.filter(r=>r.plan_role!=='backup'),backups=list.filter(r=>r.plan_role==='backup');if(!list.length)return '';
  const booking=d.day===4?`<details class="reservation-card" id="seatDetails"><summary>雙星4047 · 第3車廂座位</summary><div class="seat-list">${window.TRIP_UPDATES.booking.seats.map(s=>`<span>${esc(s)}</span>`).join('')}</div></details>`:'';
  const card=t=>{
    const name=t.day===5&&t.origin==='熊本'&&t.destination==='久留米'?'新幹線 燕306':t.service;
    return `<li data-rail-id="${esc(t.id)}"><h4 class="rail-route">${esc(t.origin)} → ${esc(t.destination)} · ${esc(t.source_schedule.replace('（Excel）','').replace('（博多為推導站）',''))}</h4><p class="rail-service">${esc(name)}</p><div class="actions"><span class="tag blue">${esc(t.seat_label)}</span>${ext(t.maps_url||dir(t.origin,t.destination),'交通路線')}</div></li>`;
  };
  return `<section class="panel travel-update day-transport" aria-label="交通主案與備案"><h3>交通懶人包</h3>${booking}<ul class="train-list">${main.map(card).join('')}</ul>${backups.length?`<details class="transport-alternatives"><summary>備案車次（${backups.length}）</summary><p class="small">需要時擇一替代原訂列車。</p><ul class="train-list">${backups.map(card).join('')}</ul></details>`:''}</section>`;
}
function foodImage(r){
  const photo=window.FOOD_IMAGES?.[r.id];
  if(photo)return `<div class="photo restaurant-photo"><img src="${esc(photo.path)}" alt="${esc(r.name)}" loading="lazy" decoding="async"></div>`;
  if(r.photo)return picture(r.photo,r.name);
  return '<div class="photo restaurant-photo missing-photo"><span>餐廳照片待補</span></div>';
}
function renderIntegratedFood(){
  if(foodDay>7)foodDay=0;
  $('foodTabs').innerHTML=[0,1,2,3,4,5,6,7].map(n=>`<button class="${foodDay===n?'selected':''}" data-foodfilter="${n}">${n?'DAY '+n:'全部'}</button>`).join('');
  const list=state.data.restaurants.filter(r=>r.day.some(n=>n>=1&&n<=7)&&(!foodDay||r.day.includes(foodDay)));
  $('foodCards').innerHTML=list.map(r=>`<article class="panel food restaurant-card" data-food-id="${esc(r.id||r.name)}">${foodImage(r)}<div class="food-body"><h3>${esc(r.name)}</h3><div class="details"><div><b>預算</b> ${esc(window.TripMoney.text(r.price||'待確認'))}</div><div><b>推薦</b> ${esc(r.dish||'待確認')}</div></div><div class="actions">${ext(r.mapsUrl||map(r.query),'Google Maps')}</div></div></article>`).join('')||'<div class="empty">這一天暫無餐廳推薦。</div>';
}
function renderShops(){
  $('shopTabs').innerHTML=[0,2,3,4,5,6,7].map(n=>`<button class="${shopDay===n?'selected':''}" data-shopfilter="${n}">${n?'DAY '+n:'全部'}</button>`).join('');
  const list=window.TRIP_RESEARCH.shops.filter(s=>!shopDay||s.day===shopDay);
  $('shopCards').innerHTML=list.map(s=>`<article class="panel shop-card" data-shop-id="${esc(s.id)}"><span class="tag blue">DAY ${s.day}</span><h3>${esc(s.name)}</h3><p class="small">${esc(s.anchor)} · ${esc(s.category)}</p><p>${esc(window.TripMoney.text(s.description))}</p><p><b>步行：</b>${esc(s.walking_time)}<br><b>建議停留：</b>${esc(s.suggested_stay_minutes)} 分鐘<br><b>營業：</b>${esc(s.hours_status||'待確認')}</p><div class="actions">${ext(s.maps_url,'Google Maps')}${ext(s.walking_url,'步行路線')}</div></article>`).join('')||'<div class="empty">這一天暫無特色店家。</div>';
}
function initEnrichmentFilters(){
  document.addEventListener('click',e=>{const t=e.target.closest('[data-shopfilter],[data-shopday]');if(!t)return;const n=Number(t.dataset.shopfilter??t.dataset.shopday);shopDay=n>=2&&n<=7?n:0;renderShops();if(t.dataset.shopday)location.hash='explore'});
  renderShops();
}

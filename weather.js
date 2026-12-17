'use strict';
// Current model conditions are deliberately separate from the January itinerary.
(()=>{
  const places=[['熊本',32.803,130.708,'430000'],['福岡／太宰府',33.59,130.402,'400000'],['北九州／皿倉山',33.85,130.82,'400000'],['佐賀／武雄',33.194,130.022,'410000'],['長崎',32.75,129.878,'420000'],['由布院',33.265,131.355,'440000'],['阿蘇',32.884,131.085,'430000'],['下關',33.957,130.941,'350000']];
  const codeLabel=c=>c===0?'晴朗':[1,2].includes(c)?'晴時多雲':c===3?'陰天':[45,48].includes(c)?'霧':[51,53,55,56,57].includes(c)?'毛毛雨／凍雨':[61,63,65,66,67,80,81,82].includes(c)?'降雨':[71,73,75,77,85,86].includes(c)?'降雪':[95,96,99].includes(c)?'雷雨':'天氣代碼 '+c;
  const container=document.getElementById('weatherCards');
  container.innerHTML=places.map(([name,,,code],i)=>`<article class="weather-card"><h3>${name}</h3><div id="currentWeather${i}"><p>尚未載入目前天氣。</p></div><div id="weatherWarning${i}"><p>警報尚未查詢；請查看官方最新公告。</p></div><div class="actions"><a class="btn tiny" target="_blank" rel="noopener" href="https://www.jma.go.jp/bosai/forecast/#area_type=offices&area_code=${code}">氣象廳預報 ↗</a><a class="btn tiny" target="_blank" rel="noopener" href="https://www.jma.go.jp/bosai/warning/#area_type=offices&area_code=${code}">官方警報 ↗</a></div></article>`).join('');
  const controls=document.createElement('div');controls.className='actions';controls.style.marginBottom='16px';controls.innerHTML='<button type="button" class="btn blue" id="refreshWeather">查詢目前天氣與警報</button><span class="small" id="weatherStatus" role="status">需要網路；顯示查詢當下資料，不代表 2027/01/06–01/13 的預報。</span>';
  container.before(controls);
  const credit=document.createElement('p');credit.className='source-note';credit.innerHTML='氣溫為地區網格的目前模式估計，山頂實況可能不同。Weather data by <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>。警報來源：日本氣象廳（府縣摘要，非逐景點判定）；查詢失敗不代表沒有警報。';container.after(credit);
  async function json(url){const r=await fetch(url,{signal:AbortSignal.timeout(15000),cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);return r.json()}
  const number=(n,suffix)=>Number.isFinite(n)?n+suffix:'資料未提供';
  const button=document.getElementById('refreshWeather');let lastQuery=0;
  button.onclick=async()=>{
    if(Date.now()-lastQuery<60000){document.getElementById('weatherStatus').textContent='剛剛已查詢，請稍候 1 分鐘再更新。';return}
    lastQuery=Date.now();button.disabled=true;document.getElementById('weatherStatus').textContent='正在向氣象來源查詢…';
    for(let i=0;i<places.length;i++){document.getElementById('currentWeather'+i).textContent='天氣查詢中…';document.getElementById('weatherWarning'+i).textContent='警報查詢中…'}
    const params=new URLSearchParams({latitude:places.map(p=>p[1]).join(','),longitude:places.map(p=>p[2]).join(','),current:'temperature_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m',timezone:'Asia/Tokyo',wind_speed_unit:'kmh',forecast_days:'1'});
    const current=json('https://api.open-meteo.com/v1/forecast?'+params).then(data=>{
      if(!Array.isArray(data)||data.length!==places.length||!data.every(d=>d.current&&typeof d.current.time==='string'&&Number.isFinite(d.current.temperature_2m)&&Number.isFinite(d.current.weather_code)))throw Error('回傳格式不符');
      data.forEach((d,i)=>{const c=d.current,el=document.getElementById('currentWeather'+i);el.replaceChildren();const p=document.createElement('p');p.textContent=`${codeLabel(c.weather_code)} · ${number(c.temperature_2m,' °C')} · 體感 ${number(c.apparent_temperature,' °C')} · 降水 ${number(c.precipitation,' mm')} · 風速 ${number(c.wind_speed_10m,' km/h')}`;const time=document.createElement('p');time.className='small';time.textContent='資料時間（日本）：'+c.time.replace('T',' ');el.append(p,time)});
    }).catch(()=>{places.forEach((_,i)=>document.getElementById('currentWeather'+i).textContent='目前無法取得天氣，請稍後重試或查看氣象廳預報。')});
    const warnings=[...new Set(places.map(p=>p[3]))].map(async code=>{
      try{
        // JMA changed to report arrays in 2026. The legacy endpoint still serves old data.
        const reports=await json('https://www.jma.go.jp/bosai/warning/data/r8/'+code+'.json');
        if(!Array.isArray(reports)||!reports.length||!reports.every(d=>typeof d.reportDatetime==='string'&&Array.isArray(d.warning?.class20Items)))throw Error('未知警報格式');
        places.forEach((p,i)=>{
          if(p[3]!==code)return;
          const el=document.getElementById('weatherWarning'+i);el.replaceChildren();
          const detail=document.createElement('details'),label=document.createElement('summary');label.textContent='府縣各類氣象公告（日文）';detail.append(label);
          for(const d of reports){
            const age=Date.now()-Date.parse(d.reportDatetime),summary=document.createElement('p');
            summary.textContent=(d.headlineText||'未提供摘要，請查看官方警報。')+'（發布：'+d.reportDatetime+'）';
            if(!Number.isFinite(age)||age>86400000||age< -300000)summary.textContent+=' · 非近期發布，請確認官方現況。';
            detail.append(summary);
          }
          const note=document.createElement('p');note.className='small';note.textContent='公告含歷次發布與解除紀錄，不能僅憑摘要判定目前狀態；各市町村最新警報請開啟官方頁面。';el.append(detail,note);
        });
      }catch{places.forEach((p,i)=>{if(p[3]===code)document.getElementById('weatherWarning'+i).textContent='無法取得警報摘要（可能受跨來源或官方格式限制）；警報狀態未知，請開啟官方警報。'})}
    });
    try{await Promise.allSettled([current,...warnings]);document.getElementById('weatherStatus').textContent='查詢完成 · '+new Date().toLocaleString('zh-TW',{timeZone:'Asia/Tokyo'})+'（日本時間）。各區結果與失敗提示如下。'}finally{button.disabled=false}
  };
})();

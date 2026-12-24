'use strict';
window.TripMoney=(()=>{
  // Verified from the number formats of the latest supplied workbook, column F.
  const rows={3:'TWD',6:'JPY',23:'JPY',33:'JPY',34:'JPY',40:'JPY',41:'JPY',77:'JPY',84:'JPY'};
  const amount='[+-]?\\d[\\d,]*(?:\\.\\d+)?';
  const range=amount+'(?:\\s*[–—~～-]\\s*'+amount+')?';
  const symbols={TWD:'$',JPY:'¥'};
  function currency(token){return /^(?:¥|￥|JPY|日幣|日圓|円)$/.test(token)?'JPY':'TWD'}
  function group(value){
    const number=Number(String(value).replace(/,/g,''));
    return Number.isFinite(number)?number.toLocaleString('en-US',{maximumFractionDigits:20}):String(value);
  }
  function groupRange(value){return value.replace(/[+-]?\d[\d,]*(?:\.\d+)?/g,group)}
  function text(value){
    let s=String(value??'');
    // Some supplied budgets place a meal label between the currency and number.
    s=s.replace(/([¥￥$])\s*([^\d\s]+)(?=\d)/g,'$2 $1');
    s=s.replace(new RegExp('('+range+')\\s*(新台幣|台幣|日幣|日圓|円|NTD|TWD|JPY)(?![A-Za-z])','g'),(_,value,unit)=>symbols[currency(unit)]+groupRange(value));
    s=s.replace(new RegExp('(NT\\$|NTD|TWD|NT|JPY|新台幣|台幣|日幣|日圓|円|¥|￥|\\$)\\s*('+range+')','g'),(_,unit,value)=>symbols[currency(unit)]+groupRange(value));
    return s;
  }
  function item(x){
    const value=String(x.price??'').trim();if(!value)return '';
    if(/NT|TWD|JPY|台幣|日幣|日圓|円|[$¥￥]/.test(value))return text(value);
    const unit=symbols[x.currency||rows[x.row]]||'';
    return unit+groupRange(value);
  }
  return {rows,text,item,group};
})();

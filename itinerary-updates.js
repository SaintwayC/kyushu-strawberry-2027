'use strict';
// Explicit user changes take precedence over the supplied workbook; originals stay intact.
window.TripUpdates=(()=>{
  const id='jan06-kumamon-1400-v1';
  const clone=x=>JSON.parse(JSON.stringify(x));
  const event={
    id:'jan06-kumamon-new-year',row:'自訂',authority:'user-confirmed',
    name:'くまモンスクエアのお正月',subtitle:'熊本熊部長辦公室',
    time:'14:00',displayTime:'14:00',timeRole:'',category:'primary',color:{rgb:'FFC00000'},
    original:'',item:'看表演、與熊本熊互動',price:'',
    note:'有機會購入限量 600 日圓的「しあわせ袋（幸福福袋）」',
    query:'くまモンスクエア 熊本',address:'',desc:'',stay:'',photo:'',site:'',transit:''
  };
  function apply(data){
    if(data.appliedUpdates?.includes(id))return {data,changed:false};
    const next=clone(data),day=next.days.find(d=>d.date==='2027-01-06');
    if(!day)throw Error('January 6 itinerary is missing');
    const group=day.items.filter(x=>x.flexGroup==='C8:C9'||(x.row===8&&x.original==='櫻花馬町')||(x.row===9&&x.original==='熊本城'));
    if(!group.length)throw Error('January 6 afternoon group needs review');
    for(const x of group){
      if(!Object.hasOwn(x,'excelTime'))x.excelTime=x.time;
      if(x.row===8||x.time==='13:30')x.time='15:00';
      x.displayTime='15:00 起';x.timeRole='彈性群組';x.scheduleAuthority='user-confirmed';
    }
    if(!day.items.some(x=>x.id===event.id)){
      const index=day.items.indexOf(group[0]);day.items.splice(index,0,clone(event));
    }
    next.appliedUpdates=[...(next.appliedUpdates||[]),id];
    return {data:next,changed:true};
  }
  const backupKey=key=>key+':before-'+id;
  function upgradeState(state,storage,key){
    const result=apply(state.data);if(!result.changed)return state;
    const backup=backupKey(key),raw=JSON.stringify(state);
    if(storage.getItem(backup)===null)storage.setItem(backup,raw);
    if(storage.getItem(backup)!==raw)throw Error('Retained itinerary differs; original data was not overwritten');
    const next={...state,data:result.data};storage.setItem(key,JSON.stringify(next));return next;
  }
  return {apply,upgradeState,backupKey};
})();
window.TRIP_DATA=window.TripUpdates.apply(window.TRIP_DATA).data;

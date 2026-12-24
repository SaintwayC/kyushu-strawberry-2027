'use strict';
window.TripUpgrade=(()=>{
  const clone=x=>JSON.parse(JSON.stringify(x));
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const norm=s=>String(s||'').toLowerCase().replace(/^(jr|jＲ)/,'').replace(/[\s・（）()_]/g,'');
  const fields=['name','time','item','price','note','query','address','desc','stay','photo','site','transit'];
  function prepare(saved,fresh,legacy){
    if(saved.data.sourceRevision===fresh.sourceRevision)return {state:saved,changed:false,conflicts:0};
    if(saved.data.sourceRevision)throw Error('本機資料版本不同，須先確認相容性；未自動降版或覆寫');
    const next=clone(saved);next.data=clone(fresh);let conflicts=0;
    for(const [id,photo] of Object.entries(saved.data.photos))if(!same(photo,legacy.photos[id]))next.data.photos[id]=clone(photo);
    for(const d of next.data.days){
      const user=saved.data.days.find(x=>x.day===d.day),base=legacy.days.find(x=>x.day===d.day);
      const originalOrder=base.items.filter(b=>user.items.some(x=>x.row===b.row)).map(x=>x.row);
      const savedOrder=user.items.filter(x=>base.items.some(b=>b.row===x.row)).map(x=>x.row);
      if(!same(originalOrder,savedOrder))conflicts++;
      for(const k of ['title','en','lodging','photo','notes'])if(!same(user[k],base[k]))d[k]=clone(user[k]);
      for(const x of user.items){
        const prior=base.items.find(b=>b.row===x.row);
        if(prior&&same(x,prior))continue;
        const changed=prior?fields.filter(k=>!same(x[k],prior[k])):fields;
        if(prior&&!changed.length)continue;
        const matches=prior?d.items.filter(n=>n.original&&norm(n.original)===norm(prior.original)):[];
        if(matches.length===1){
          const target=matches[0];for(const k of changed)target[k]=clone(x[k]??'');
          if(changed.includes('time')){target.displayTime=x.time;target.timeRole='自行修改';target.flexGroup=''}
          target.userModified=true;
        }else{
          d.items.push({...clone(x),row:'自訂',legacyRow:x.row,legacyPreserved:true});conflicts++;
        }
      }
      // Respect unambiguous local deletions; ambiguous matches remain in the new source.
      for(const prior of base.items.filter(b=>!user.items.some(x=>x.row===b.row))){
        const matches=d.items.filter(n=>n.original&&norm(n.original)===norm(prior.original));
        if(matches.length===1)d.items=d.items.filter(n=>n!==matches[0]);else conflicts++;
      }
    }
    for(const r of saved.data.restaurants){
      const base=legacy.restaurants.find(b=>same(b.day,r.day)&&b.name===r.name);
      if(base&&same(base,r))continue;
      const matches=base?next.data.restaurants.filter(n=>same(n.day,r.day)&&norm(n.name)===norm(base.name)):[];
      if(matches.length===1){
        const target=matches[0];for(const k of Object.keys(r))if(!same(r[k],base[k]))target[k]=clone(r[k]);target.userModified=true;
      }else next.data.restaurants.push({...clone(r),id:r.id||'local-food-'+next.data.restaurants.length,legacyPreserved:true});
    }
    for(const base of legacy.restaurants.filter(b=>!saved.data.restaurants.some(r=>same(r.day,b.day)&&r.name===b.name))){
      next.data.restaurants=next.data.restaurants.filter(n=>!(same(n.day,base.day)&&norm(n.name)===norm(base.name)));
    }
    next.data.upgradeConflicts=conflicts;
    return {state:next,changed:true,conflicts};
  }
  function load(saved,fresh,legacy,storage,key){
    const result=prepare(saved,fresh,legacy);if(!result.changed)return result;
    const backupKey=key+':before-'+fresh.sourceRevision;
    if(storage.getItem(backupKey)===null)storage.setItem(backupKey,JSON.stringify(saved));
    if(!same(JSON.parse(storage.getItem(backupKey)),saved))throw Error('舊資料備份核對失敗，未覆寫原資料');
    storage.setItem(key,JSON.stringify(result.state));
    return {...result,backupKey};
  }
  return {prepare,load};
})();

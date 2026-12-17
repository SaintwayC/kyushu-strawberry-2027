'use strict';
// Shared by startup, backup restore and the regression tests. No data is repaired silently.
window.TripSafety=(()=>{
  const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
  const text=x=>typeof x==='string';
  const integer=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
  const unique=xs=>new Set(xs.map(x=>x?.id)).size===xs.length;
  function validState(s){
    if(!object(s)||!object(s.data)||!Number.isFinite(s.rate)||s.rate<=0||!(s.budget===null||(Number.isFinite(s.budget)&&s.budget>=0)))return false;
    if(!Array.isArray(s.people)||s.people.length!==8||!s.people.every(text))return false;
    if(!Array.isArray(s.data.days)||s.data.days.length!==8||!object(s.data.photos)||!Array.isArray(s.data.checklist)||!s.data.checklist.every(text))return false;
    if(!Object.values(s.data.photos).every(p=>Array.isArray(p)&&p.length===3&&p.every(text)&&/^https?:\/\//i.test(p[0])&&/^https?:\/\//i.test(p[1])))return false;
    if(!s.data.days.every((d,i)=>object(d)&&d.day===i+1&&d.date===`2027-01-${String(6+i).padStart(2,'0')}`&&['weekday','title','en','photo','lodging'].every(k=>text(d[k]))&&Array.isArray(d.notes)&&d.notes.every(text)&&Array.isArray(d.items)&&d.items.every(x=>object(x)&&(Number.isInteger(x.row)||x.row==='自訂')&&['name','time','item','price','note','query','address','desc','stay','photo','site','transit'].every(k=>text(x[k])))))return false;
    if(!Array.isArray(s.data.restaurants)||!s.data.restaurants.every(r=>object(r)&&Array.isArray(r.day)&&r.day.length>0&&r.day.every(d=>integer(d,1,8))&&['name','status','query','address','hours','closed','price','dish','access','site','photo'].every(k=>text(r[k]))))return false;
    if(!Array.isArray(s.expenses)||!s.expenses.every(e=>object(e)&&text(e.id)&&e.id.length>0&&integer(e.day,0,8)&&text(e.name)&&text(e.category)&&text(e.note)&&Number.isFinite(e.amount)&&e.amount>0&&['JPY','TWD'].includes(e.currency)&&integer(e.payer,0,7))||!unique(s.expenses))return false;
    return Array.isArray(s.checks)&&unique(s.checks)&&s.checks.every(c=>object(c)&&text(c.id)&&c.id.length>0&&text(c.text)&&typeof c.done==='boolean');
  }
  function validBackup(v){
    return object(v)&&v.version===1&&validState(v.state)&&Array.isArray(v.photos)&&unique(v.photos)&&v.photos.every(p=>object(p)&&text(p.id)&&p.id.length>0&&integer(p.day,1,8)&&text(p.name)&&Number.isFinite(p.created)&&text(p.url)&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/\r\n]+=*$/.test(p.url));
  }
  return {validState,validBackup};
})();

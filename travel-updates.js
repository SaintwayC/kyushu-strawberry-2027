'use strict';
// User-confirmed additions are independent of the original workbook and local edits.
window.TRIP_UPDATES = {
  recordedAt: '2026-12-24',
  source: 'https://chatgpt.com/share/6b2d35c9-0854-83ec-a193-e41a33fde788',
  pass: { name: '北九州 JR Pass', start: '2027/01/07', end: '2027/01/11', purchased: true },
  booking: { day: 4, name: '雙星4047', route: '武雄溫泉 → 長崎', time: '10:22–13:15', car: 3, seats: ['13A','13B','13C','13D','14A','14B','14C','14D'] },
  // Operation confirmed by the user; seat reservation is a separate status.
  trains: [
    {day:2,name:'瑞穗600',seating:'指定席／自由席'},
    {day:2,name:'櫻花767',seating:'指定席／自由席'},
    {day:3,name:'瑞穗602',seating:'指定席／自由席'},
    {day:3,name:'音速11號 Sonic',seating:'指定席／自由席'},
    {day:3,name:'小倉 → 門司港',seating:'一般列車候選；實際車次待新版 Excel'},
    {day:3,name:'門司港 → 西小倉',seating:'一般列車候選；實際車次待新版 Excel'},
    {day:3,name:'西小倉 → 八幡',seating:'一般列車候選；實際車次待新版 Excel'},
    {day:4,name:'瑞穗600',seating:'指定席／自由席'},
    {day:4,name:'接力海鷗9號',seating:'指定席／自由席'},
    {day:4,name:'雙星4047',seating:'全車指定席',reserved:true},
    {day:4,name:'海鷗56號',seating:'指定席／自由席'},
    {day:4,name:'綠56號（接力海鷗）',seating:'指定席／自由席'},
    {day:5,name:'九州新幹線',seating:'指定席／自由席；確切車次待新版 Excel'},
    {day:5,name:'久留米 → 日田',seating:'普通列車・免劃位'},
    {day:5,name:'由布3號',seating:'指定席／自由席'},
    {day:6,name:'由布2號',seating:'指定席／自由席'},
    {day:6,name:'櫻花771',seating:'指定席／自由席'},
    {day:7,name:'熊本 → 宮地',seating:'車種未填；不推測座位制度'},
    {day:7,name:'あそぼーい！4號',seating:'全車指定席'}
  ],
  alternatives: [
    {day:5,name:'由布院之森5號',time:'15:56–16:50',seating:'全車指定席'},
    {day:6,name:'由布院之森2號',time:'12:01–14:19',seating:'全車指定席'},
    {day:7,name:'九州橫斷特急6號',time:'17:20–18:48',seating:'指定席／自由席'}
  ]
};

const CALENDAR_TYPES={hockey:'Entraînement hockey',match:'Match',strength:'Renforcement ATHLETIX',run:'Course à pied',recovery:'Récupération',other:'Autre'};
let calendarWeekStart=calendarMonday(new Date()),calendarEditingId=null;
function localDateKey(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function calendarMonday(d){const x=new Date(d.getFullYear(),d.getMonth(),d.getDate(),12);x.setDate(x.getDate()-(x.getDay()+6)%7);return x}
function calendarAddDays(d,n){const x=new Date(d.getFullYear(),d.getMonth(),d.getDate(),12);x.setDate(x.getDate()+n);return x}
function calendarDateLabel(key,opts){return new Date(key+'T12:00:00').toLocaleDateString('fr-BE',opts||{weekday:'long',day:'numeric',month:'short'})}
function calendarDefaultEvents(start,end){
 let prefs={tuesday:'strength',wednesday:'strength',thursday:'run'};
 try{prefs={...prefs,...JSON.parse(localStorage.getItem('athletix_run_preferences_v1')||'{}')}}catch(e){}
 const phase='2027-03-01',out=[];
 for(let d=new Date(start.getFullYear(),start.getMonth(),start.getDate(),12);d<=end;d.setDate(d.getDate()+1)){
  const key=localDateKey(d),day=d.getDay(),pre=key<phase;let event=null;
  if(day===1&&!pre)event={type:'hockey',title:'Hockey · entraînement'};
  if(day===2&&prefs.tuesday!=='rest')event={type:prefs.tuesday==='run'?'run':'strength',title:prefs.tuesday==='run'?'Course ATHLETIX':prefs.tuesday==='both'?'Course + renforcement ATHLETIX':'Renforcement ATHLETIX'};
  if(day===3){if(pre&&prefs.wednesday!=='rest')event={type:prefs.wednesday==='run'?'run':'strength',title:prefs.wednesday==='run'?'Course ATHLETIX':prefs.wednesday==='both'?'Course + renforcement ATHLETIX':'Renforcement ATHLETIX'};else if(!pre)event={type:'hockey',title:'Hockey · entraînement'};}
  if(day===4&&prefs.thursday!=='rest')event={type:prefs.thursday==='run'?'run':'strength',title:prefs.thursday==='run'?'Course ATHLETIX':prefs.thursday==='both'?'Course + renforcement ATHLETIX':'Renforcement ATHLETIX'};
  if(day===5)event={type:'hockey',title:'Hockey · entraînement'};
  if(day===6)event={type:'match',title:'Match de hockey'};
  if(day===0)event={type:'recovery',title:'Repos · récupération'};
  if(event)out.push({id:'athletix-default-'+key,type:event.type,title:event.title,date:key,time:'',duration:0,weekly:false,automatic:true,occurrenceDate:key});
 }
 return out;
}
function calendarOccurrences(start,end){
 const out=[];
 (data.calendarEvents||[]).forEach(ev=>{
  if(!ev||!ev.date||!ev.id)return;
  const base=new Date(ev.date+'T12:00:00'),last=ev.repeatUntil?new Date(ev.repeatUntil+'T12:00:00'):null;
  if(!ev.weekly){if(ev.date>=localDateKey(start)&&ev.date<=localDateKey(end))out.push({...ev,occurrenceDate:ev.date});return}
  let d=new Date(base);if(d<start){const weeks=Math.ceil((start-d)/604800000);d.setDate(d.getDate()+weeks*7)}
  for(let guard=0;d<=end&&guard<60;guard++,d.setDate(d.getDate()+7)){const key=localDateKey(d);if(last&&d>last)break;if(key>=ev.date)out.push({...ev,occurrenceDate:key})}
 });
 calendarDefaultEvents(start,end).forEach(ev=>{const hidden=(data.calendarHiddenDefaults||[]).includes(ev.occurrenceDate);if(!hidden&&!out.some(x=>x.occurrenceDate===ev.occurrenceDate))out.push(ev)});
 return out.sort((a,b)=>(a.occurrenceDate+(a.time||'')).localeCompare(b.occurrenceDate+(b.time||'')));
}
function calendarUpcoming(days=7){const start=new Date();start.setHours(12,0,0,0);return calendarOccurrences(start,calendarAddDays(start,days)).filter(e=>e.occurrenceDate>=localDateKey(new Date()))}
function calendarHockeyCount(days=7){return calendarUpcoming(days).filter(e=>e.type==='hockey'||e.type==='match').length}
function calendarHockeyToday(){return calendarUpcoming(0).some(e=>e.type==='hockey'||e.type==='match')}
function calendarMatchDays(){const matches=calendarUpcoming(14).filter(e=>e.type==='match');if(!matches.length)return null;return Math.max(0,Math.round((new Date(matches[0].occurrenceDate+'T12:00:00')-new Date(localDateKey(new Date())+'T12:00:00'))/86400000))}
function shiftCalendarWeek(amount){calendarWeekStart=calendarAddDays(calendarWeekStart,amount);renderCalendar()}
function calendarGoToday(){calendarWeekStart=calendarMonday(new Date());renderCalendar()}
function toggleCalendarRepeat(){document.getElementById('calendarRepeatEndWrap').classList.toggle('hide',!document.getElementById('calendarRepeat').checked)}
function resetCalendarForm(){calendarEditingId=null;document.getElementById('calendarFormTitle').textContent='Nouvel événement';document.getElementById('calendarSaveBtn').textContent='Ajouter au calendrier';document.getElementById('calendarCancelBtn').classList.add('hide');document.getElementById('calendarTitle').value='';document.getElementById('calendarType').value='hockey';document.getElementById('calendarDate').value=localDateKey(new Date());document.getElementById('calendarTime').value='';document.getElementById('calendarDuration').value='';document.getElementById('calendarRepeat').checked=false;document.getElementById('calendarRepeatEnd').value='';toggleCalendarRepeat()}
function editCalendarEvent(id){let ev=data.calendarEvents.find(x=>x.id===id);if(String(id).startsWith('athletix-default-')){const date=String(id).replace('athletix-default-','');ev=calendarDefaultEvents(new Date(date+'T12:00:00'),new Date(date+'T12:00:00')).find(x=>x.occurrenceDate===date);if(!ev)return;calendarEditingId='override:'+date;}else{if(!ev)return;calendarEditingId=id;}document.getElementById('calendarFormTitle').textContent='Modifier l’événement';document.getElementById('calendarSaveBtn').textContent='Enregistrer les changements';document.getElementById('calendarCancelBtn').classList.remove('hide');document.getElementById('calendarTitle').value=ev.title;document.getElementById('calendarType').value=ev.type;document.getElementById('calendarDate').value=ev.date;document.getElementById('calendarTime').value=ev.time||'';document.getElementById('calendarDuration').value=ev.duration||'';document.getElementById('calendarRepeat').checked=!!ev.weekly;document.getElementById('calendarRepeatEnd').value=ev.repeatUntil||'';toggleCalendarRepeat();document.getElementById('calendarFormCard').scrollIntoView({behavior:'smooth',block:'start'})}
function deleteCalendarEvent(id){if(String(id).startsWith('athletix-default-')){const date=String(id).replace('athletix-default-','');if(!confirm('Retirer cet événement du planning ?'))return;data.calendarHiddenDefaults=data.calendarHiddenDefaults||[];if(!data.calendarHiddenDefaults.includes(date))data.calendarHiddenDefaults.push(date);save();render();return}const ev=data.calendarEvents.find(x=>x.id===id);if(!ev)return;if(!confirm('Supprimer cet événement'+(ev.weekly?' et toutes ses répétitions':'')+' ?'))return;data.calendarEvents=data.calendarEvents.filter(x=>x.id!==id);save();if(calendarEditingId===id)resetCalendarForm();render()}
function saveCalendarEvent(event){event.preventDefault();const title=document.getElementById('calendarTitle').value.trim(),type=document.getElementById('calendarType').value,date=document.getElementById('calendarDate').value,time=document.getElementById('calendarTime').value,duration=Number(document.getElementById('calendarDuration').value||0),weekly=document.getElementById('calendarRepeat').checked,repeatUntil=document.getElementById('calendarRepeatEnd').value;if(!title||!date||!/^\d{4}-\d{2}-\d{2}$/.test(date)){alert('Vérifie le nom et la date de ton événement.');return false}if(duration<0||duration>600){alert('La durée doit être comprise entre 0 et 600 minutes.');return false}if(weekly&&repeatUntil&&repeatUntil<date){alert('La date de fin doit être après la première occurrence.');return false}const overrideDate=String(calendarEditingId||'').startsWith('override:')?String(calendarEditingId).slice(9):'';const ev={id:overrideDate?('cal-override-'+overrideDate):calendarEditingId||('cal-'+Date.now()+'-'+Math.random().toString(36).slice(2,7)),title,type,date,time,duration,weekly,repeatUntil:weekly?repeatUntil:'',overrideDate:overrideDate||''};if(overrideDate){data.calendarHiddenDefaults=data.calendarHiddenDefaults||[];if(!data.calendarHiddenDefaults.includes(overrideDate))data.calendarHiddenDefaults.push(overrideDate);data.calendarEvents.push(ev)}else if(calendarEditingId){const i=data.calendarEvents.findIndex(x=>x.id===calendarEditingId);if(i>=0)data.calendarEvents[i]=ev;else data.calendarEvents.push(ev)}else data.calendarEvents.push(ev);save();calendarWeekStart=calendarMonday(new Date(date+'T12:00:00'));resetCalendarForm();render();return false}
function renderCalendar(){
 const list=document.getElementById('calendarWeekList');if(!list)return;
 const start=calendarWeekStart,end=calendarAddDays(start,6),startKey=localDateKey(start),endKey=localDateKey(end),label=document.getElementById('calendarWeekLabel');
 if(label)label.textContent=calendarDateLabel(startKey,{day:'numeric',month:'short'})+' – '+calendarDateLabel(endKey,{day:'numeric',month:'short',year:'numeric'});
 const occurrences=calendarOccurrences(start,end);
 list.innerHTML=Array.from({length:7},(_,i)=>{
  const key=localDateKey(calendarAddDays(start,i)),items=occurrences.filter(e=>e.occurrenceDate===key);
  const eventHtml=items.length?items.map(ev=>'<div class="calendar-event"><span class="calendar-event-mark"></span><div class="calendar-event-main"><b>'+esc(ev.title)+'</b><span><i class="calendar-type">'+esc(CALENDAR_TYPES[ev.type]||'Autre')+'</i> · '+(ev.time?esc(ev.time)+' · ':'')+(ev.duration?ev.duration+' min · ':'')+(ev.automatic?'Planning ATHLETIX':ev.weekly?'Chaque semaine':'Ponctuel')+'</span></div>'+'<div class="calendar-event-actions"><button class="secondary" onclick="editCalendarEvent(\''+ev.id+'\')">Modifier</button><button class="ghost" onclick="deleteCalendarEvent(\''+ev.id+'\')">×</button></div>'+'</div>').join(''):'<div class="calendar-empty">Rien de prévu</div>';
  return '<div class="calendar-day"><div class="calendar-day-head"><b>'+esc(calendarDateLabel(key,{weekday:'long',day:'numeric',month:'long'}))+'</b>'+(key===localDateKey(new Date())?'<span class="tag">Aujourd’hui</span>':'')+'</div>'+eventHtml+'</div>';
 }).join('');
}

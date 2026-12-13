/* ATHLETIX 5.1 — objectif 10 km 40:00, organisation et rappels course */
const RUN_DB_KEY='athletix_run_data_v1', RUN_PREF_KEY='athletix_run_preferences_v1';
function runLoadData(){try{const d=JSON.parse(localStorage.getItem(RUN_DB_KEY)||'null');if(d&&Array.isArray(d.sessions)&&Array.isArray(d.goals))return d}catch(e){}return{goal:null,goals:[],sessions:[]}}
let runData=runLoadData();
function runSaveData(){localStorage.setItem(RUN_DB_KEY,JSON.stringify(runData))}
function runLoadPrefs(){try{return JSON.parse(localStorage.getItem(RUN_PREF_KEY))||{tuesday:'strength',thursday:'run',wednesday:'off',reminders:false,time:'08:00',sent:[]}}catch(e){return{tuesday:'strength',thursday:'run',wednesday:'off',reminders:false,time:'08:00',sent:[]}}}
let runPrefs=runLoadPrefs();
function runSavePrefs(){localStorage.setItem(RUN_PREF_KEY,JSON.stringify(runPrefs))}
function runTodayKey(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function runFmtDate(key){if(!key)return'Date non définie';return new Date(key+'T12:00:00').toLocaleDateString('fr-BE',{day:'numeric',month:'long',year:'numeric'})}
function runEscape(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toggleMainMenu(force){const menu=document.getElementById('mainMenu'),back=document.getElementById('mainMenuBackdrop');if(!menu||!back)return;const open=typeof force==='boolean'?force:menu.classList.contains('hide');menu.classList.toggle('hide',!open);back.classList.toggle('hide',!open)}
function selectAthletixMode(mode){toggleMainMenu(false);document.getElementById('menuStrength')?.classList.toggle('active',mode==='strength');document.getElementById('menuRunning')?.classList.toggle('active',mode==='running');go(mode==='running'?'running':'home')}
const RUN_PLAN=[
 {title:'Semaines 1–2 · Installer l’habitude',a:'15 à 20 min faciles, marche autorisée.',b:'20 à 25 min faciles, en restant capable de parler.'},
 {title:'Semaines 3–4 · Consolider',a:'20 à 25 min faciles.',b:'25 à 30 min faciles. Semaine 4 plus légère si besoin.'},
 {title:'Semaines 5–6 · Endurance',a:'20 à 30 min faciles.',b:'30 à 35 min faciles, sans chercher le chrono.'},
 {title:'Semaines 7–8 · Assimiler',a:'20 à 25 min faciles.',b:'30 à 35 min confortables. Réduis si le hockey est chargé.'},
 {title:'Semaines 9–10 · Régularité',a:'25 à 30 min faciles.',b:'35 à 40 min faciles uniquement si les semaines précédentes sont bien passées.'},
 {title:'Semaines 11–12 · Bilan',a:'20 à 25 min tranquilles.',b:'Sortie confortable puis bilan avec le coach. Répéter le cycle si nécessaire.'}
];
function runWeekIndex(){const start=runData.planStart||runTodayKey(),weeks=Math.max(0,Math.floor((new Date(runTodayKey()+'T12:00:00')-new Date(start+'T12:00:00'))/604800000));return Math.min(5,Math.floor(weeks/2))}
function runReadiness(){
 const recent=runData.sessions.filter(x=>{const age=(new Date(runTodayKey()+'T12:00:00')-new Date(x.date+'T12:00:00'))/86400000;return age>=0&&age<=10});
 const hard=recent.filter(x=>x.feeling==='hard').length,km=recent.reduce((n,x)=>n+Number(x.distance||0),0);
 const wellness=typeof latestWell==='function'?latestWell():null,hockeyDays=typeof recentHockeyDays==='function'?recentHockeyDays(7):0;
 let level='green',message='Charge récente modérée : garde les sorties faciles et progresse sans te presser.';
 if(wellness&&(wellness.fatigue==='high'||wellness.pain==='yes')){level='amber';message=wellness.pain==='yes'?'Une gêne est signalée : pas de séance de course si elle persiste. Parles-en à ton entraîneur ou à un adulte.':'Fatigue élevée signalée : privilégie le repos ou une activité très légère.'}
 else if(hockeyDays>=3){level='amber';message='Semaine de hockey déjà chargée : garde au maximum une sortie facile en plus, selon ton énergie.'}
 if(hard>0&&level==='green'){level='amber';message='Une sortie récente a été ressentie comme difficile : garde la prochaine sortie courte et facile.'}
 if((km>=12||recent.length>=3)&&level==='green'){level='amber';message='Tu as déjà plusieurs sorties récentes : pas besoin d’en ajouter. Priorité à la récupération et au hockey.'}
 return{level,message,recent,km};
}
function runScheduleAdvice(){
 const r=runReadiness(),t=runPrefs.tuesday||'strength',h=runPrefs.thursday||'run',w=runPrefs.wednesday||'off';
 const doubles=[t,h].filter(x=>x==='both').length,runDays=[t,h].filter(x=>x==='run'||x==='both').length+(w==='short'?1:0);
 let msg='Conseil du coach : '+r.message;
 if(runDays>=3)msg+=' Trois jours de course sont sélectionnés : le footing du mercredi doit rester facultatif et très facile. Si tu as hockey ou fatigue, retire-le.';
 else if(doubles)msg+=' Les journées doubles demandent davantage de récupération. Ne force pas les deux séances si tu es fatigué.';
 else msg+=' Le planning garde de la place pour récupérer entre les séances.';
 if(r.level==='amber')msg+=' Le coach recommande de ne pas ajouter de séance cette semaine.';
 return msg;
}
function saveRunSchedule(){
 runPrefs.tuesday=document.getElementById('runTuesday')?.value||'strength';
 runPrefs.thursday=document.getElementById('runThursday')?.value||'run';
 runPrefs.wednesday=document.getElementById('runWednesday')?.value||'off';
 runSavePrefs();renderRunSchedule();
}
function renderRunSchedule(){
 const t=document.getElementById('runTuesday'),h=document.getElementById('runThursday'),w=document.getElementById('runWednesday');
 if(t)t.value=runPrefs.tuesday||'strength';if(h)h.value=runPrefs.thursday||'run';if(w)w.value=runPrefs.wednesday||'off';
 const advice=document.getElementById('runCoachSchedule');if(advice)advice.textContent=runScheduleAdvice();
 const time=document.getElementById('runReminderTime');if(time)time.value=runPrefs.time||'08:00';
 const btn=document.getElementById('runReminderButton');if(btn)btn.textContent=runPrefs.reminders?'Désactiver les rappels course':'Activer les rappels course';
 const status=document.getElementById('runReminderStatus');
 if(status)status.textContent=!('Notification'in window)?'Notifications non prises en charge sur ce navigateur.':Notification.permission==='denied'?'Notifications bloquées dans les paramètres du navigateur.':runPrefs.reminders&&Notification.permission==='granted'?'Rappels course activés · '+(runPrefs.time||'08:00')+'.':'Rappels course désactivés.';
 const stage=document.getElementById('runPerformanceStage');
 if(stage){const n=runData.sessions.length,km=runData.sessions.reduce((a,x)=>a+Number(x.distance||0),0);stage.textContent=n<6?'Étape actuelle : construire une habitude régulière et enregistrer quelques sorties faciles.':km<40?'Étape actuelle : consolider l’endurance. Le coach attend plus de régularité avant de proposer du travail spécifique.':'Étape actuelle : faire un bilan avec ton entraîneur avant toute préparation orientée chrono.'}
}
async function toggleRunReminders(){
 if(runPrefs.reminders){runPrefs.reminders=false;runSavePrefs();renderRunSchedule();return}
 if(!('Notification'in window)||!window.isSecureContext){alert('Les notifications nécessitent un navigateur compatible et une connexion HTTPS.');return}
 try{const p=await Notification.requestPermission();if(p!=='granted'){renderRunSchedule();alert('Autorisation des notifications non accordée.');return}
 runPrefs.reminders=true;runPrefs.time=document.getElementById('runReminderTime')?.value||'08:00';runPrefs.sent=runPrefs.sent||[];runSavePrefs();renderRunSchedule();checkRunReminders();
 }catch(e){alert('Impossible d’activer les rappels sur cet appareil.')}
}
function updateRunReminderTime(){runPrefs.time=document.getElementById('runReminderTime')?.value||'08:00';runSavePrefs();renderRunSchedule()}
function runReminderDays(){const days=[];if(['run','both'].includes(runPrefs.tuesday))days.push(2);if(runPrefs.wednesday==='short')days.push(3);if(['run','both'].includes(runPrefs.thursday))days.push(4);return days}
function checkRunReminders(){
 if(!runPrefs.reminders||!('Notification'in window)||Notification.permission!=='granted')return;
 const now=new Date(),[hh,mm]=(runPrefs.time||'08:00').split(':').map(Number),target=new Date(now.getFullYear(),now.getMonth(),now.getDate(),hh||0,mm||0);
 if(now<target||now-target>3*3600000)return;
 const day=now.getDay();if(!runReminderDays().includes(day))return;
 const key=runTodayKey()+'@run';runPrefs.sent=runPrefs.sent||[];if(runPrefs.sent.includes(key))return;
 const short=day===3,title=short?'Petit footing ATHLETIX':'Sortie course ATHLETIX';
 const body=short?'Footing facultatif de moins de 4 km, très tranquille.':'Ta sortie est prévue aujourd’hui. Vérifie ton énergie et adapte-la au hockey.';
 try{if(athletixSWRegistration?.showNotification)athletixSWRegistration.showNotification(title,{body,icon:'./athletix-app-38.svg',tag:key,data:{url:'./'}});else new Notification(title,{body,tag:key})}catch(e){console.warn('Rappel course indisponible',e)}
 runPrefs.sent.push(key);runPrefs.sent=runPrefs.sent.slice(-30);runSavePrefs();
}
function renderRunPlan(){const el=document.getElementById('runPlan');if(!el)return;el.innerHTML=RUN_PLAN.map(w=>'<div class="run-week"><b>'+w.title+'</b><div class="run-session"><b>Sortie A · facile</b><small>'+w.a+'</small></div><div class="run-session"><b>Sortie B · endurance</b><small>'+w.b+'</small></div></div>').join('')+'<p class="small muted">Le plan est un cadre de départ, pas une obligation. Il peut être répété ou ralenti. Le mercredi reste facultatif et sous 4 km. Ne cherche pas à rattraper une séance manquée. En cas de douleur, arrête et demande conseil à un adulte et à ton entraîneur.</p>'}
function runGoalExpired(){return!!(runData.goal&&runData.goal.date&&runData.goal.date<runTodayKey())}
function renderRun(){
 const dateInput=document.getElementById('runTargetDate'),nameInput=document.getElementById('runTargetName'),runDate=document.getElementById('runDate');if(!dateInput)return;
 if(runData.goal){dateInput.value=runData.goal.date||'';nameInput.value=runData.goal.name||'10 km en 40 min'}else if(!dateInput.value){dateInput.value='';nameInput.value='10 km en 40 min'}
 if(runDate&&!runDate.value)runDate.value=runTodayKey();
 const total=runData.sessions.reduce((n,x)=>n+Number(x.distance||0),0),minutes=runData.sessions.reduce((n,x)=>n+Number(x.minutes||0),0);
 document.getElementById('runDistanceTotal').textContent=total.toFixed(1)+' km';document.getElementById('runSessionCount').textContent=String(runData.sessions.length);
 document.getElementById('runAvgPace').textContent=total>0&&minutes>0?(()=>{const p=minutes/total;return Math.floor(p)+':'+String(Math.round((p%1)*60)).padStart(2,'0')+' /km'})():'—';
 const expired=runGoalExpired(),transition=document.getElementById('runGoalTransition');transition?.classList.toggle('hide',!expired);
 const title=document.getElementById('runGoalTitle'),status=document.getElementById('runGoalStatus');
 if(runData.goal){title.textContent=runData.goal.name;status.textContent=expired?'Objectif arrivé à échéance le '+runFmtDate(runData.goal.date)+'. Ton bilan est prêt.':'Objectif : 10 km en 40 min · course prévue le '+runFmtDate(runData.goal.date)+'.'}
 else{title.textContent='10 km en 40 min';status.textContent='Objectif de performance à construire progressivement.'}
 const history=document.getElementById('runHistory');history.innerHTML=runData.sessions.length?runData.sessions.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,12).map(x=>'<div class="item"><b>'+runFmtDate(x.date)+' · '+Number(x.distance).toFixed(1)+' km</b><div class="muted">'+x.minutes+' min · '+(x.feeling==='easy'?'facile':x.feeling==='hard'?'difficile':'correct')+' · '+(Number(x.minutes)/Number(x.distance)).toFixed(1)+' min/km</div></div>').join(''):'<div class="run-empty">Aucune sortie enregistrée pour le moment.</div>';
 renderRunPlan();renderRunSchedule();
}
function saveRunGoal(){const date=document.getElementById('runTargetDate').value,name=document.getElementById('runTargetName').value.trim()||'10 km en 40 min';if(!date){alert('Choisis la date de ta course.');return}if(date<=runTodayKey()){alert('Choisis une date future.');return}if(runData.goal&&runGoalExpired())runData.goals.push({...runData.goal,completedAt:runTodayKey(),status:'date passée'});runData.goal={id:'run-goal-'+Date.now(),name,date,createdAt:runTodayKey(),distanceKm:10,targetTime:'00:40:00'};runSaveData();renderRun();alert('Objectif enregistré !')}
function startNewRunGoal(){if(runData.goal&&runGoalExpired()){runData.goals.push({...runData.goal,completedAt:runTodayKey(),status:'date passée'});runData.goal=null;runSaveData()}document.getElementById('runTargetDate').value='';document.getElementById('runTargetName').value='Nouvel objectif de course';document.getElementById('runTargetDate').focus();renderRun()}
function saveRunSession(){const date=document.getElementById('runDate').value,distance=Number(document.getElementById('runDistance').value),minutes=Number(document.getElementById('runMinutes').value),feeling=document.getElementById('runFeeling').value;if(!date||date>runTodayKey()||!Number.isFinite(distance)||distance<=0||distance>30||!Number.isFinite(minutes)||minutes<=0||minutes>300){alert('Vérifie la date, la distance et la durée.');return}runData.sessions.push({id:'run-'+Date.now(),date,distance,minutes,feeling});if(!runData.planStart)runData.planStart=date;runSaveData();document.getElementById('runDistance').value='';document.getElementById('runMinutes').value='';renderRun()}
document.addEventListener('DOMContentLoaded',()=>{renderRun();if(window.sessionReminderTimer){}});

setInterval(checkRunReminders,30000);
renderRun();
/* ATHLETIX 5.2 — programme running personnalisé et calendrier hockey */
const RUN_DB_KEY='athletix_run_data_v1', RUN_PREF_KEY='athletix_run_preferences_v1';
const RUN_PHASE_DATE='2027-03-01';
function runLoadData(){try{const d=JSON.parse(localStorage.getItem(RUN_DB_KEY)||'null');if(d&&Array.isArray(d.sessions)&&Array.isArray(d.goals))return d}catch(e){}return{goal:null,goals:[],sessions:[],planStart:'2026-12-14'}}
let runData=runLoadData();
if(!runData.planStart)runData.planStart='2026-12-14';
function runSaveData(){localStorage.setItem(RUN_DB_KEY,JSON.stringify(runData))}
function runLoadPrefs(){try{return JSON.parse(localStorage.getItem(RUN_PREF_KEY))||null}catch(e){return null}}
let runPrefs=runLoadPrefs()||{tuesday:'strength',wednesday:'strength',thursday:'run',reminders:false,time:'08:00',sent:[]};
if(!runPrefs.wednesday)runPrefs.wednesday='strength';
function runSavePrefs(){localStorage.setItem(RUN_PREF_KEY,JSON.stringify(runPrefs))}
function runTodayKey(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function runFmtDate(key){if(!key)return'Date non définie';return new Date(key+'T12:00:00').toLocaleDateString('fr-BE',{day:'numeric',month:'long',year:'numeric'})}
function runEscape(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toggleMainMenu(force){const menu=document.getElementById('mainMenu'),back=document.getElementById('mainMenuBackdrop');if(!menu||!back)return;const open=typeof force==='boolean'?force:menu.classList.contains('hide');menu.classList.toggle('hide',!open);back.classList.toggle('hide',!open)}
function selectAthletixMode(mode){toggleMainMenu(false);document.getElementById('menuStrength')?.classList.toggle('active',mode==='strength');document.getElementById('menuRunning')?.classList.toggle('active',mode==='running');go(mode==='running'?'running':'home')}
function runCurrentPhase(){return runTodayKey()<RUN_PHASE_DATE?'pre':'post'}
function runPhaseText(){return runCurrentPhase()==='pre'?'Jusqu’au 28 février 2027':'À partir du 1er mars 2027'}
function runWeekNumber(){const start=new Date((runData.planStart||runTodayKey())+'T12:00:00'),today=new Date(runTodayKey()+'T12:00:00');return Math.max(1,Math.min(8,Math.floor((today-start)/604800000)+1))}
const RUN_PLAN=[
 {title:'Semaine 1 · Reprise structurée',kind:'Endurance facile',detail:'30 à 35 min à une allure confortable. Tu dois pouvoir parler.',warm:'Départ très tranquille, puis garde la même aisance.',duration:'30–35 min'},
 {title:'Semaine 2 · Changements de rythme',kind:'Fractionné contrôlé',detail:'10 min faciles, puis 5 × 1 min soutenue avec 2 min très faciles entre chaque, puis 5 à 10 min faciles.',warm:'Les minutes soutenues restent maîtrisées, jamais en sprint.',duration:'30–35 min'},
 {title:'Semaine 3 · Endurance',kind:'Sortie facile',detail:'35 à 40 min faciles, sans chercher à accélérer à la fin.',warm:'Respiration régulière et foulée détendue.',duration:'35–40 min'},
 {title:'Semaine 4 · Fartlek',kind:'Fartlek',detail:'10 min faciles, puis 4 × 2 min soutenues / 2 min faciles, puis 5 à 10 min faciles.',warm:'Reste fluide et termine avec de l’énergie.',duration:'35–40 min'},
 {title:'Semaine 5 · Consolidation',kind:'Endurance',detail:'40 min faciles. Si la semaine de hockey est chargée, reste à 30–35 min.',warm:'L’objectif est la régularité, pas la distance maximale.',duration:'35–40 min'},
 {title:'Semaine 6 · Fractionné léger',kind:'Fractionné contrôlé',detail:'10 min faciles, puis 6 × 1 min soutenue / 2 min faciles, puis 5 à 10 min faciles.',warm:'Aucun sprint maximal et aucune allure cible imposée.',duration:'35–40 min'},
 {title:'Semaine 7 · Endurance prolongée',kind:'Sortie facile',detail:'40 à 45 min faciles uniquement si les semaines précédentes ont été bien récupérées.',warm:'Tu peux raccourcir à 30–35 min sans problème.',duration:'40–45 min'},
 {title:'Semaine 8 · Assimilation et bilan',kind:'Semaine légère',detail:'30 min faciles, puis bilan des sensations et des sorties enregistrées.',warm:'Pas de test maximal. Le cycle peut être répété.',duration:'30 min'}
];
function runWeekIndex(){return runWeekNumber()-1}
function runReadiness(){
 const recent=runData.sessions.filter(x=>{const age=(new Date(runTodayKey()+'T12:00:00')-new Date(x.date+'T12:00:00'))/86400000;return age>=0&&age<=10});
 const hard=recent.filter(x=>x.feeling==='hard').length,km=recent.reduce((n,x)=>n+Number(x.distance||0),0);
 const wellness=typeof latestWell==='function'?latestWell():null,hockeyDays=typeof recentHockeyDays==='function'?recentHockeyDays(7):0;
 let level='green',message='Charge récente modérée : garde ta sortie facile et progresse sans te presser.';
 if(wellness&&(wellness.fatigue==='high'||wellness.pain==='yes')){level='amber';message=wellness.pain==='yes'?'Une gêne est signalée : évite la course si elle persiste et parles-en à un adulte et à ton entraîneur.':'Fatigue élevée : privilégie le repos ou une activité très légère.'}
 else if(hockeyDays>=3){level='amber';message='Le hockey représente déjà une charge importante : garde ta sortie très facile ou reporte-la.'}
 if(hard>0&&level==='green'){level='amber';message='Une sortie récente a été difficile : la prochaine doit être courte et facile.'}
 if((km>=12||recent.length>=2)&&level==='green'){level='amber';message='Tu as déjà une charge de course récente suffisante : priorité à la récupération.'}
 return{level,message,recent,km,hockeyDays};
}
function runScheduleAdvice(){
 const r=runReadiness(),phase=runCurrentPhase(),selected=[runPrefs.tuesday,phase==='pre'?runPrefs.wednesday:null,runPrefs.thursday].filter(Boolean);
 const runDays=selected.filter(x=>x==='run'||x==='both').length,strengthDays=selected.filter(x=>x==='strength'||x==='both').length;
 let msg=runPhaseText()+'. ';
 msg+=phase==='pre'?'Lundi libre · mardi et mercredi disponibles · jeudi disponible · vendredi hockey · samedi match · dimanche récupération. ':'Lundi hockey · mardi disponible · mercredi hockey · jeudi disponible · vendredi hockey · samedi match · dimanche récupération. ';
 msg+='Séances choisies : '+runDays+' jour(s) de course et '+strengthDays+' jour(s) de renforcement. ';
 if(runDays>1)msg+='Tu as sélectionné plusieurs jours de course : ce n’est pas le réglage recommandé pour l’instant. Garde une seule sortie hebdomadaire par défaut.';
 else if(runDays===1)msg+='Une seule sortie running est prévue cette semaine, en complément du hockey.';
 else msg+='Aucune sortie running n’est sélectionnée pour cette semaine.';
 msg+=' '+r.message;
 return msg;
}
function saveRunSchedule(){
 runPrefs.tuesday=document.getElementById('runTuesday')?.value||'strength';
 if(runCurrentPhase()==='pre')runPrefs.wednesday=document.getElementById('runWednesday')?.value||'strength';
 runPrefs.thursday=document.getElementById('runThursday')?.value||'run';
 runSavePrefs();renderRunSchedule();
}
function renderRunSchedule(){
 const t=document.getElementById('runTuesday'),h=document.getElementById('runThursday'),w=document.getElementById('runWednesday');
 if(t)t.value=runPrefs.tuesday||'strength';if(h)h.value=runPrefs.thursday||'run';
 const phase=runCurrentPhase(),wrap=document.getElementById('runWednesdayWrap');
 if(w){w.value=runPrefs.wednesday||'strength';w.disabled=phase==='post'}
 if(wrap){wrap.classList.toggle('hide',phase==='post')}
 const phaseLabel=document.getElementById('runPhaseLabel');if(phaseLabel)phaseLabel.textContent=runPhaseText();
 const advice=document.getElementById('runCoachSchedule');if(advice)advice.textContent=runScheduleAdvice();
 const time=document.getElementById('runReminderTime');if(time)time.value=runPrefs.time||'08:00';
 const btn=document.getElementById('runReminderButton');if(btn)btn.textContent=runPrefs.reminders?'Désactiver les rappels course':'Activer les rappels course';
 const status=document.getElementById('runReminderStatus');
 if(status)status.textContent=!('Notification'in window)?'Notifications non prises en charge sur ce navigateur.':Notification.permission==='denied'?'Notifications bloquées dans les paramètres du navigateur.':runPrefs.reminders&&Notification.permission==='granted'?'Rappels course activés · '+(runPrefs.time||'08:00')+'.':'Rappels course désactivés.';
 const stage=document.getElementById('runPerformanceStage');
 if(stage){const n=runData.sessions.length,km=runData.sessions.reduce((a,x)=>a+Number(x.distance||0),0);stage.textContent=n<4?'Étape actuelle : construire une habitude régulière et noter tes sorties faciles.':km<30?'Étape actuelle : consolider l’endurance et vérifier la récupération avec le hockey.':'Étape actuelle : faire un bilan avec ton entraîneur avant d’ajouter du travail spécifique.'}
}
async function toggleRunReminders(){
 if(runPrefs.reminders){runPrefs.reminders=false;runSavePrefs();renderRunSchedule();return}
 if(!('Notification'in window)||!window.isSecureContext){alert('Les notifications nécessitent un navigateur compatible et une connexion HTTPS.');return}
 try{const p=await Notification.requestPermission();if(p!=='granted'){renderRunSchedule();alert('Autorisation des notifications non accordée.');return}
 runPrefs.reminders=true;runPrefs.time=document.getElementById('runReminderTime')?.value||'08:00';runPrefs.sent=runPrefs.sent||[];runSavePrefs();renderRunSchedule();checkRunReminders();
 }catch(e){alert('Impossible d’activer les rappels sur cet appareil.')}
}
function updateRunReminderTime(){runPrefs.time=document.getElementById('runReminderTime')?.value||'08:00';runSavePrefs();renderRunSchedule()}
function runReminderDays(){
 const days=[];if(['run','both'].includes(runPrefs.tuesday))days.push(2);
 if(runCurrentPhase()==='pre'&&['run','both'].includes(runPrefs.wednesday))days.push(3);
 if(['run','both'].includes(runPrefs.thursday))days.push(4);return days;
}
function checkRunReminders(){
 if(!runPrefs.reminders||!('Notification'in window)||Notification.permission!=='granted')return;
 const now=new Date(),[hh,mm]=(runPrefs.time||'08:00').split(':').map(Number),target=new Date(now.getFullYear(),now.getMonth(),now.getDate(),hh||0,mm||0);
 if(now<target||now-target>3*3600000)return;
 if(!runReminderDays().includes(now.getDay()))return;
 const key=runTodayKey()+'@run';runPrefs.sent=runPrefs.sent||[];if(runPrefs.sent.includes(key))return;
 try{const title='Sortie course ATHLETIX',body='Ta course est prévue aujourd’hui. Vérifie ton énergie et adapte-la au hockey.';if(athletixSWRegistration?.showNotification)athletixSWRegistration.showNotification(title,{body,icon:'./athletix-app-38.svg?v=452',tag:key,data:{url:'./?v=452'}});else new Notification(title,{body,tag:key})}catch(e){console.warn('Rappel course indisponible',e)}
 runPrefs.sent.push(key);runPrefs.sent=runPrefs.sent.slice(-30);runSavePrefs();
}
function renderRunPlan(){
 const el=document.getElementById('runPlan');if(!el)return;
 const active=runWeekIndex();
 el.innerHTML=RUN_PLAN.map((item,i)=>'<div class="run-week" style="'+(i===active?'border:1px solid #6b3036;border-radius:12px;padding:12px;margin:8px 0;background:#191214':'')+'"><b>'+runEscape(item.title)+(i===active?' · EN COURS':'')+'</b><div class="run-session"><b>'+runEscape(item.kind)+' · '+runEscape(item.duration)+'</b><small>'+runEscape(item.detail)+'</small><small>'+runEscape(item.warm)+'</small></div></div>').join('')+'<p class="small muted">Une seule sortie running planifiée par semaine par défaut. Si tu rates une séance, ne la rattrape pas. Le programme peut être répété ou allégé selon ton hockey, ta fatigue et tes sensations. Si tu ressens une douleur, arrête et préviens un adulte et ton entraîneur.</p>';
}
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
 const weekEl=document.getElementById('runWeekStatus');if(weekEl)weekEl.textContent='Semaine '+runWeekNumber()+' sur 8 · '+runPhaseText();
 renderRunPlan();renderRunSchedule();
}
function saveRunGoal(){const date=document.getElementById('runTargetDate').value,name=document.getElementById('runTargetName').value.trim()||'10 km en 40 min';if(!date){alert('Choisis la date de ta course.');return}if(date<=runTodayKey()){alert('Choisis une date future.');return}if(runData.goal&&runGoalExpired())runData.goals.push({...runData.goal,completedAt:runTodayKey(),status:'date passée'});runData.goal={id:'run-goal-'+Date.now(),name,date,createdAt:runTodayKey(),distanceKm:10,targetTime:'00:40:00'};runSaveData();renderRun();alert('Objectif enregistré !')}
function startNewRunGoal(){if(runData.goal&&runGoalExpired()){runData.goals.push({...runData.goal,completedAt:runTodayKey(),status:'date passée'});runData.goal=null;runSaveData()}document.getElementById('runTargetDate').value='';document.getElementById('runTargetName').value='Nouvel objectif de course';document.getElementById('runTargetDate').focus();renderRun()}
function saveRunSession(){const date=document.getElementById('runDate').value,distance=Number(document.getElementById('runDistance').value),minutes=Number(document.getElementById('runMinutes').value),feeling=document.getElementById('runFeeling').value;if(!date||date>runTodayKey()||!Number.isFinite(distance)||distance<=0||distance>30||!Number.isFinite(minutes)||minutes<=0||minutes>300){alert('Vérifie la date, la distance et la durée.');return}runData.sessions.push({id:'run-'+Date.now(),date,distance,minutes,feeling});if(!runData.planStart)runData.planStart=date;runSaveData();document.getElementById('runDistance').value='';document.getElementById('runMinutes').value='';renderRun()}
document.addEventListener('DOMContentLoaded',()=>renderRun());
setInterval(checkRunReminders,30000);
renderRun();

/* ATHLETIX 7.2 — espace course : programme, sorties, objectifs et PR */
const RUN_DB_KEY='athletix_run_data_v1', RUN_PREF_KEY='athletix_run_preferences_v1';
const RUN_PHASE_DATE='2027-03-01';
function runLoadData(){try{const d=JSON.parse(localStorage.getItem(RUN_DB_KEY)||'null');if(d&&Array.isArray(d.sessions)&&Array.isArray(d.goals))return d}catch(e){}return{goal:null,goals:[],sessions:[],planStart:'2026-12-14'}}
let runData=runLoadData();
if(!runData.planStart)runData.planStart='2026-12-14';
function runSaveData(){localStorage.setItem(RUN_DB_KEY,JSON.stringify(runData))}
function runLoadPrefs(){try{return JSON.parse(localStorage.getItem(RUN_PREF_KEY))||null}catch(e){return null}}
let runPrefs=runLoadPrefs()||{tuesday:'rest',wednesday:'rest',thursday:'run',reminders:false,time:'08:00',sent:[]};
// Le planning running ne contient que deux choix : course ou repos.
// Les anciens choix de musculation restent dans les autres espaces ATHLETIX.
['tuesday','wednesday','thursday'].forEach(day=>{runPrefs[day]=runPrefs[day]==='run'?'run':'rest'});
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
 const runDays=selected.filter(x=>x==='run').length;
 let msg=runPhaseText()+'. ';
 msg+=phase==='pre'?'Lundi libre · mardi et mercredi disponibles · jeudi disponible · vendredi hockey · samedi match · dimanche récupération. ':'Lundi hockey · mardi disponible · mercredi hockey · jeudi disponible · vendredi hockey · samedi match · dimanche récupération. ';
 if(runDays>1)msg+='Plusieurs sorties sont sélectionnées. Pour le moment, une seule sortie hebdomadaire suffit en complément du hockey.';
 else if(runDays===1)msg+='Une sortie de course est prévue cette semaine, en complément du hockey.';
 else msg+='Aucune sortie de course n’est sélectionnée cette semaine.';
 msg+=' '+r.message;
 return msg;
}
function saveRunSchedule(){
 runPrefs.tuesday=document.getElementById('runTuesday')?.value==='run'?'run':'rest';
 if(runCurrentPhase()==='pre')runPrefs.wednesday=document.getElementById('runWednesday')?.value==='run'?'run':'rest';
 runPrefs.thursday=document.getElementById('runThursday')?.value==='run'?'run':'rest';
 runSavePrefs();renderRunSchedule();
}
function renderRunSchedule(){
 const t=document.getElementById('runTuesday'),h=document.getElementById('runThursday'),w=document.getElementById('runWednesday');
 if(t)t.value=runPrefs.tuesday==='run'?'run':'rest';if(h)h.value=runPrefs.thursday==='run'?'run':'rest';
 const phase=runCurrentPhase(),wrap=document.getElementById('runWednesdayWrap');
 if(w){w.value=runPrefs.wednesday==='run'?'run':'rest';w.disabled=phase==='post'}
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
 const days=[];if(runPrefs.tuesday==='run')days.push(2);
 if(runCurrentPhase()==='pre'&&runPrefs.wednesday==='run')days.push(3);
 if(runPrefs.thursday==='run')days.push(4);return days;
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
function runGoalExpired(){return!!(runData.goal&&runData.goal.date&&runData.goal.date<runTodayKey())}function runShowTab(tab){
 const allowed=['plan','record','goals'];if(!allowed.includes(tab))tab='plan';
 allowed.forEach(key=>{document.getElementById('runTab'+key[0].toUpperCase()+key.slice(1))?.classList.toggle('hide',key!==tab)});
 document.querySelectorAll('[data-run-tab]').forEach(btn=>btn.classList.toggle('active',btn.dataset.runTab===tab));
}
function runPaceLabel(session){
 const d=Number(session.distance),m=Number(session.minutes);if(!(d>0&&m>0))return'—';
 const pace=m/d,whole=Math.floor(pace),seconds=Math.round((pace-whole)*60);
 return whole+':'+String(seconds).padStart(2,'0')+' /km';
}
function renderRunRecords(){
 const el=document.getElementById('runPersonalRecords');if(!el)return;
 if(!runData.sessions.length){el.innerHTML='<div class="run-empty" style="grid-column:1/-1">Tes records apparaîtront ici après tes premières sorties.</div>';return}
 const sessions=runData.sessions.filter(x=>Number(x.distance)>0&&Number(x.minutes)>0);
 if(!sessions.length){el.innerHTML='<div class="run-empty" style="grid-column:1/-1">Ajoute une distance et une durée valides pour calculer tes records.</div>';return}
 const longest=sessions.reduce((a,b)=>Number(b.distance)>Number(a.distance)?b:a);
 const longestTime=sessions.reduce((a,b)=>Number(b.minutes)>Number(a.minutes)?b:a);
 const fastest=sessions.reduce((a,b)=>(Number(b.minutes)/Number(b.distance))<(Number(a.minutes)/Number(a.distance))?b:a);
 const records=[
  {value:Number(longest.distance).toFixed(1)+' km',label:'Plus longue distance',date:runFmtDate(longest.date)},
  {value:runPaceLabel(fastest),label:'Meilleure allure enregistrée',date:runFmtDate(fastest.date)},
  {value:Number(longestTime.minutes)+' min',label:'Sortie la plus longue',date:runFmtDate(longestTime.date)},
  {value:String(sessions.length),label:'Sorties enregistrées',date:'Depuis le début'}
 ];
 el.innerHTML=records.map(x=>'<div class="run-pr"><b>'+runEscape(x.value)+'</b><span>'+runEscape(x.label)+'</span><small class="muted">'+runEscape(x.date)+'</small></div>').join('');
}
function renderRunGoalHistory(){
 const el=document.getElementById('runGoalHistory');if(!el)return;
 const goals=[...(runData.goals||[])];if(runData.goal)goals.push(runData.goal);
 el.innerHTML=goals.length?goals.slice().reverse().map(g=>'<div class="run-goal-history-item"><b>'+runEscape(g.name||'Objectif course')+'</b><div class="muted">'+(g.date?'Date cible : '+runEscape(runFmtDate(g.date)):'Sans date cible')+(g.status?' · '+runEscape(g.status):'')+'</div></div>').join(''):'<p class="muted">Tes anciens objectifs apparaîtront ici quand tu les modifieras.</p>';
}
function renderRun(){
 const dateInput=document.getElementById('runTargetDate'),nameInput=document.getElementById('runTargetName'),runDate=document.getElementById('runDate');if(!dateInput)return;
 if(runData.goal){dateInput.value=runData.goal.date||'';nameInput.value=runData.goal.name||''}
 else if(!nameInput.value)nameInput.value='';
 if(runDate&&!runDate.value)runDate.value=runTodayKey();
 const total=runData.sessions.reduce((n,x)=>n+Number(x.distance||0),0),minutes=runData.sessions.reduce((n,x)=>n+Number(x.minutes||0),0);
 const totalEl=document.getElementById('runDistanceTotal'),countEl=document.getElementById('runSessionCount'),paceEl=document.getElementById('runAvgPace');
 if(totalEl)totalEl.textContent=total.toFixed(1)+' km';if(countEl)countEl.textContent=String(runData.sessions.length);
 if(paceEl)paceEl.textContent=total>0&&minutes>0?(()=>{const p=minutes/total;return Math.floor(p)+':'+String(Math.round((p%1)*60)).padStart(2,'0')+' /km'})():'—';
 const expired=runGoalExpired(),transition=document.getElementById('runGoalTransition');transition?.classList.toggle('hide',!expired);
 const title=document.getElementById('runGoalTitle'),status=document.getElementById('runGoalStatus');
 if(title)title.textContent=runData.goal?.name||'Aucun objectif défini';
 if(status)status.textContent=runData.goal?(expired?'La date cible est passée. Tu peux modifier ou remplacer cet objectif.':runData.goal.date?'Objectif enregistré · date cible : '+runFmtDate(runData.goal.date)+'.':'Objectif enregistré · sans date cible.'):'Définis un objectif adapté à tes envies. Tu pourras le modifier à tout moment.';
 const history=document.getElementById('runHistory');
 if(history)history.innerHTML=runData.sessions.length?runData.sessions.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,20).map(x=>'<div class="item"><b>'+runFmtDate(x.date)+' · '+Number(x.distance).toFixed(1)+' km</b><div class="muted">'+x.minutes+' min · '+(x.feeling==='easy'?'facile':x.feeling==='hard'?'difficile':'correct')+' · '+runPaceLabel(x)+'</div></div>').join(''):'<div class="run-empty">Aucune sortie enregistrée pour le moment.</div>';
 const weekEl=document.getElementById('runWeekStatus');if(weekEl)weekEl.textContent='Semaine '+runWeekNumber()+' sur 8 · '+runPhaseText();
 renderRunPlan();renderRunSchedule();renderRunRecords();renderRunGoalHistory();
}function saveRunGoal(){
 const date=document.getElementById('runTargetDate').value,name=document.getElementById('runTargetName').value.trim();
 if(!name){alert('Donne un nom à ton objectif.');return}
 if(date&&date<runTodayKey()){alert('Choisis une date future ou laisse le champ vide.');return}
 if(runData.goal){runData.goals=runData.goals||[];runData.goals.push({...runData.goal,updatedAt:runTodayKey(),status:'modifié'})}
 runData.goal={id:'run-goal-'+Date.now(),name,date:date||'',createdAt:runTodayKey()};
 runSaveData();renderRun();alert('Objectif enregistré !');
}function startNewRunGoal(){
 if(runData.goal){runData.goals=runData.goals||[];runData.goals.push({...runData.goal,completedAt:runTodayKey(),status:'remplacé'});runData.goal=null;runSaveData()}
 document.getElementById('runTargetDate').value='';
 document.getElementById('runTargetName').value='';
 renderRun();
 document.getElementById('runTargetName').focus();
}function saveRunSession(){
 const date=document.getElementById('runDate').value,distance=Number(document.getElementById('runDistance').value),minutes=Number(document.getElementById('runMinutes').value),feeling=document.getElementById('runFeeling').value;
 if(!date||date>runTodayKey()||!Number.isFinite(distance)||distance<=0||distance>30||!Number.isFinite(minutes)||minutes<=0||minutes>300){alert('Vérifie la date, la distance et la durée.');return}
 runData.sessions.push({id:'run-'+Date.now(),date,distance,minutes,feeling});
 if(!runData.planStart)runData.planStart=date;
 runSaveData();document.getElementById('runDistance').value='';document.getElementById('runMinutes').value='';
 renderRun();runShowTab('record');
}document.addEventListener('DOMContentLoaded',()=>renderRun());
setInterval(checkRunReminders,30000);
renderRun();

/* ATHLETIX 5.0 — course à pied et objectifs */
const RUN_DB_KEY='athletix_run_data_v1';
function runLoadData(){
 try{
  const d=JSON.parse(localStorage.getItem(RUN_DB_KEY)||'null');
  if(d&&Array.isArray(d.sessions)&&Array.isArray(d.goals))return d;
 }catch(e){}
 return {goal:null,goals:[],sessions:[]};
}
let runData=runLoadData();
function runSaveData(){localStorage.setItem(RUN_DB_KEY,JSON.stringify(runData))}
function runTodayKey(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function runFmtDate(key){if(!key)return 'Date non définie';return new Date(key+'T12:00:00').toLocaleDateString('fr-BE',{day:'numeric',month:'long',year:'numeric'})}
function runEscape(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toggleMainMenu(force){
 const menu=document.getElementById('mainMenu'),back=document.getElementById('mainMenuBackdrop');
 if(!menu||!back)return;
 const open=typeof force==='boolean'?force:menu.classList.contains('hide');
 menu.classList.toggle('hide',!open);back.classList.toggle('hide',!open);
}
function selectAthletixMode(mode){
 toggleMainMenu(false);
 document.getElementById('menuStrength')?.classList.toggle('active',mode==='strength');
 document.getElementById('menuRunning')?.classList.toggle('active',mode==='running');
 go(mode==='running'?'running':'home');
}
const RUN_PLAN=[
 {title:'Semaine 1 · Prendre ses repères',a:'15 à 20 min très faciles en alternant marche et course si nécessaire.',b:'20 à 25 min faciles, sans chercher la vitesse.'},
 {title:'Semaine 2 · Installer l’habitude',a:'20 à 25 min faciles. Marche possible dès que nécessaire.',b:'25 à 30 min à une allure permettant de parler.'},
 {title:'Semaine 3 · Être régulier',a:'20 à 25 min faciles.',b:'30 min faciles, en alternant course et marche si besoin.'},
 {title:'Semaine 4 · Semaine légère',a:'15 à 20 min très faciles.',b:'20 à 25 min tranquilles. On laisse le corps assimiler.'},
 {title:'Semaine 5 · Allonger doucement',a:'25 min faciles.',b:'30 à 35 min faciles.'},
 {title:'Semaine 6 · Construire l’endurance',a:'25 à 30 min faciles.',b:'35 à 40 min faciles.'},
 {title:'Semaine 7 · Consolider',a:'25 à 30 min faciles.',b:'40 à 45 min faciles.'},
 {title:'Semaine 8 · Semaine légère',a:'20 à 25 min faciles.',b:'30 à 35 min tranquilles.'},
 {title:'Semaine 9 · Endurance',a:'30 min faciles.',b:'45 à 50 min faciles, en restant à l’aise.'},
 {title:'Semaine 10 · Bilan et adaptation',a:'20 à 25 min très faciles.',b:'Sortie confortable. Ne tente le 10 km que si la progression a été régulière et que tu te sens prêt.'}
];
function renderRunPlan(){
 const el=document.getElementById('runPlan');if(!el)return;
 const schedule='<div class="notice"><b>Organisation de la semaine</b><br>Les créneaux du mardi et du jeudi sont partagés entre musculation et course : alterne les deux activités, sans faire les deux le même jour. Le mercredi matin, tu peux ajouter une petite sortie facultative de moins de 4 km, uniquement si tu es reposé et sans conflit avec le hockey.</div>';
 el.innerHTML=schedule+RUN_PLAN.map((w,i)=>'<div class="run-week"><b>'+w.title+'</b><div class="run-session"><b>Sortie 1 · Endurance facile</b><small>'+w.a+'</small></div><div class="run-session"><b>Sortie 2 · Sortie un peu plus longue</b><small>'+w.b+'</small></div></div>').join('')+'<p class="small muted">Ce modèle est un point de départ, pas une échéance obligatoire. Répète une semaine ou réduis la durée si tu débutes, si tu es fatigué ou si ton hockey est chargé. Garde des jours de repos entre les sorties. En cas de douleur, arrête la séance et parles-en à un adulte et à ton entraîneur.</p>';
}
function runGoalExpired(){return !!(runData.goal&&runData.goal.date&&runData.goal.date<runTodayKey())}
function renderRun(){
 const dateInput=document.getElementById('runTargetDate'),nameInput=document.getElementById('runTargetName'),runDate=document.getElementById('runDate');
 if(!dateInput)return;
 if(runData.goal){dateInput.value=runData.goal.date||'';nameInput.value=runData.goal.name||'Finir mon premier 10 km'}
 else if(!dateInput.value){dateInput.value='';nameInput.value='Finir mon premier 10 km'}
 if(runDate&&!runDate.value)runDate.value=runTodayKey();
 const total=runData.sessions.reduce((n,x)=>n+Number(x.distance||0),0),minutes=runData.sessions.reduce((n,x)=>n+Number(x.minutes||0),0);
 document.getElementById('runDistanceTotal').textContent=total.toFixed(1)+' km';
 document.getElementById('runSessionCount').textContent=String(runData.sessions.length);
 document.getElementById('runAvgPace').textContent=total>0&&minutes>0?(()=>{const p=minutes/total;return Math.floor(p)+':'+String(Math.round((p%1)*60)).padStart(2,'0')+' /km'})():'—';
 const expired=runGoalExpired(),transition=document.getElementById('runGoalTransition');
 transition?.classList.toggle('hide',!expired);
 const title=document.getElementById('runGoalTitle'),status=document.getElementById('runGoalStatus');
 if(runData.goal){title.textContent=runData.goal.name;status.textContent=expired?'Objectif arrivé à échéance le '+runFmtDate(runData.goal.date)+'. Ton bilan est prêt.':'Course prévue le '+runFmtDate(runData.goal.date)+'. Continue progressivement.'}
 else{title.textContent='Finir mon premier 10 km';status.textContent='Choisis une date cible pour organiser ta préparation.'}
 const history=document.getElementById('runHistory');
 history.innerHTML=runData.sessions.length?runData.sessions.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,12).map(x=>'<div class="item"><b>'+runFmtDate(x.date)+' · '+Number(x.distance).toFixed(1)+' km</b><div class="muted">'+x.minutes+' min · '+(x.feeling==='easy'?'facile':x.feeling==='hard'?'difficile':'correct')+' · '+(Number(x.minutes)/Number(x.distance)).toFixed(1)+' min/km</div></div>').join(''):'<div class="run-empty">Aucune sortie enregistrée pour le moment.</div>';
 renderRunPlan();
}
function saveRunGoal(){
 const date=document.getElementById('runTargetDate').value,name=document.getElementById('runTargetName').value.trim()||'Finir mon premier 10 km';
 if(!date){alert('Choisis la date de ta course.');return}
 if(date<=runTodayKey()){alert('Choisis une date future pour ton nouvel objectif.');return}
 if(runData.goal&&runData.goal.date<runTodayKey()){runData.goals.push({...runData.goal,completedAt:runTodayKey(),status:'date passée'});}
 runData.goal={id:'run-goal-'+Date.now(),name,date,createdAt:runTodayKey(),distanceKm:10};
 runSaveData();renderRun();alert('Objectif enregistré ! ATHLETIX suivra ta préparation.');
}
function startNewRunGoal(){
 if(runData.goal&&runGoalExpired()){runData.goals.push({...runData.goal,completedAt:runTodayKey(),status:'date passée'});runData.goal=null;runSaveData()}
 document.getElementById('runTargetDate').value='';document.getElementById('runTargetName').value='Nouvel objectif de course';
 document.getElementById('runTargetDate').focus();renderRun();
}
function saveRunSession(){
 const date=document.getElementById('runDate').value,distance=Number(document.getElementById('runDistance').value),minutes=Number(document.getElementById('runMinutes').value),feeling=document.getElementById('runFeeling').value;
 if(!date||date>runTodayKey()||!Number.isFinite(distance)||distance<=0||distance>30||!Number.isFinite(minutes)||minutes<=0||minutes>300){alert('Vérifie la date, la distance et la durée de ta sortie.');return}
 runData.sessions.push({id:'run-'+Date.now(),date,distance,minutes,feeling});
 runSaveData();document.getElementById('runDistance').value='';document.getElementById('runMinutes').value='';renderRun();
}
document.addEventListener('DOMContentLoaded',renderRun);
renderRun();

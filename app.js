const $=id=>document.getElementById(id),cfg=window.APP_CONFIG||{};let db=null,shifts=[],events=[];if(cfg.SUPABASE_URL&&cfg.SUPABASE_ANON_KEY&&!cfg.SUPABASE_URL.includes("DEIN-")){db=supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY);$("status").textContent="Live-Verbindung"}const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])),date=d=>new Date(d+"T12:00:00").toLocaleDateString("de-DE",{weekday:"short",day:"2-digit",month:"short"}),time=t=>String(t||"").slice(0,5);function toast(t){$("toast").textContent=t;$("toast").style.display="block";setTimeout(()=>$("toast").style.display="none",2400)}function render(){let room=$("filterRoom").value,from=$("filterDate").value,ss=shifts.filter(x=>(!room||x.room===room)&&(!from||x.shift_date>=from)).sort((a,b)=>(a.shift_date+a.start_time).localeCompare(b.shift_date+b.start_time));$("shiftList").innerHTML=ss.length?ss.map(x=>'<article class="shift"><div><b>'+esc(x.employee)+'</b><p>'+date(x.shift_date)+' · '+time(x.start_time)+'–'+time(x.end_time)+' Uhr · '+esc(x.note||"")+'</p></div><span class="tag">'+esc(x.room)+'</span><div><button onclick="editShift('+x.id+')">Bearbeiten</button> <button class="secondary" onclick="removeRow(\'shifts\','+x.id+')">×</button></div></article>').join(""):'<p>Noch keine Schichten eingetragen.</p>';$("eventList").innerHTML=events.length?events.sort((a,b)=>a.event_date.localeCompare(b.event_date)).map(x=>'<article class="event"><div><span class="tag">'+esc(x.room)+'</span><h3>'+esc(x.name)+'</h3><p>'+date(x.event_date)+' · '+time(x.start_time)+'–'+time(x.end_time)+' Uhr</p><p>'+esc(x.staff||"")+' '+esc(x.note||"")+'</p></div><div><button onclick="editEvent('+x.id+')">Bearbeiten</button> <button class="secondary" onclick="removeRow(\'events\','+x.id+')">×</button></div></article>').join(""):'<p>Noch keine Veranstaltungen eingetragen.</p>';$("sc").textContent=shifts.length;$("ec").textContent=events.length;$("tc").textContent=shifts.filter(x=>x.shift_date===new Date().toISOString().slice(0,10)).length}async function load(){if(!db){render();return}let [s,e]=await Promise.all([db.from("shifts").select("*"),db.from("events").select("*")]);if(s.error||e.error){toast("Datenbankfehler – Einrichtung prüfen.");return}shifts=s.data||[];events=e.data||[];render()}document.querySelectorAll("nav button").forEach(b=>b.onclick=()=>{document.querySelectorAll("nav button").forEach(x=>x.classList.toggle("active",x===b));$("shifts").classList.toggle("hidden",b.dataset.tab!=="shifts");$("events").classList.toggle("hidden",b.dataset.tab!=="events")});document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>b.closest("dialog").close());$("filterRoom").onchange=render;$("filterDate").onchange=render;$("newShift").onclick=()=>{$("shiftForm").reset();$("sid").value="";$("sdate").value=new Date().toISOString().slice(0,10);$("shiftModal").showModal()};$("newEvent").onclick=()=>{$("eventForm").reset();$("eid").value="";$("edate").value=new Date().toISOString().slice(0,10);$("eventModal").showModal()};window.editShift=id=>{let x=shifts.find(v=>v.id===id);$("sid").value=id;$("employee").value=x.employee;$("sdate").value=x.shift_date;$("sroom").value=x.room;$("start").value=time(x.start_time);$("end").value=time(x.end_time);$("snote").value=x.note||"";$("shiftModal").showModal()};window.editEvent=id=>{let x=events.find(v=>v.id===id);$("eid").value=id;$("ename").value=x.name;$("edate").value=x.event_date;$("eroom").value=x.room;$("estart").value=time(x.start_time);$("eend").value=time(x.end_time);$("estaff").value=x.staff||"";$("enote").value=x.note||"";$("eventModal").showModal()};window.removeRow=async(t,id)=>{if(!db)return toast("Bitte Supabase verbinden.");if(confirm("Eintrag löschen?")){let {error}=await db.from(t).delete().eq("id",id);if(error)toast(error.message);else load()}};$("shiftForm").onsubmit=async ev=>{ev.preventDefault();if(!db)return toast("Bitte Supabase einrichten (README).");let id=$("sid").value,row={employee:$("employee").value,shift_date:$("sdate").value,room:$("sroom").value,start_time:$("start").value,end_time:$("end").value,note:$("snote").value};let q=id?db.from("shifts").update(row).eq("id",id):db.from("shifts").insert(row),{error}=await q;if(error)return toast(error.message);$("shiftModal").close();await revealCalendarFor(row.shift_date)};$("eventForm").onsubmit=async ev=>{ev.preventDefault();if(!db)return toast("Bitte Supabase einrichten (README).");let id=$("eid").value,row={name:$("ename").value,event_date:$("edate").value,room:$("eroom").value,start_time:$("estart").value,end_time:$("eend").value,staff:$("estaff").value,note:$("enote").value};let q=id?db.from("events").update(row).eq("id",id):db.from("events").insert(row),{error}=await q;if(error)return toast(error.message);$("eventModal").close();await revealCalendarFor(row.event_date)};if(db)db.channel("updates").on("postgres_changes",{event:"*",schema:"public",table:"shifts"},load).on("postgres_changes",{event:"*",schema:"public",table:"events"},load).subscribe();load();
/* Monatskalender: zeigt Schichten und Veranstaltungen aus denselben Teamdaten. */
let calMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1);
let calSelected=localDate(new Date());
function localDate(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function renderCalendar(){
 const title=$("calTitle"),grid=$("calendarGrid"); if(!title||!grid)return;
 title.textContent=calMonth.toLocaleDateString("de-DE",{month:"long",year:"numeric"});
 const first=new Date(calMonth.getFullYear(),calMonth.getMonth(),1);
 const offset=(first.getDay()+6)%7;
 const start=new Date(first);start.setDate(first.getDate()-offset);
 const weekdays=["Mo","Di","Mi","Do","Fr","Sa","So"];
 let out=weekdays.map(d=>'<div class="weekday">'+d+'</div>').join("");
 for(let i=0;i<42;i++){
  const day=new Date(start);day.setDate(start.getDate()+i);
  const key=localDate(day),inMonth=day.getMonth()===calMonth.getMonth();
  const ss=shifts.filter(x=>x.shift_date===key),ee=events.filter(x=>x.event_date===key);
  out+='<button class="calendar-day'+(inMonth?'':' outside')+(key===calSelected?' selected':'')+(key===localDate(new Date())?' today':'')+'" data-day="'+key+'"><span class="day-number">'+day.getDate()+'</span><span class="day-markers">'+(ss.length?'<i class="dot shift-dot"></i>':'')+(ee.length?'<i class="dot event-dot"></i>':'')+'</span><small>'+((ss.length+ee.length)||'')+'</small></button>';
 }
 grid.innerHTML=out;
 const chosen=new Date(calSelected+"T12:00:00");
 $("dayTitle").textContent=chosen.toLocaleDateString("de-DE",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
 const ss=shifts.filter(x=>x.shift_date===calSelected).sort((a,b)=>a.start_time.localeCompare(b.start_time));
 const ee=events.filter(x=>x.event_date===calSelected).sort((a,b)=>a.start_time.localeCompare(b.start_time));
 let entries=[];
 ss.forEach(x=>entries.push('<article class="calendar-entry"><span class="tag">Schicht · '+esc(x.room)+'</span><b>'+esc(x.employee)+'</b><small>'+time(x.start_time)+'–'+time(x.end_time)+' Uhr</small></article>'));
 ee.forEach(x=>entries.push('<article class="calendar-entry"><span class="tag event-tag">Event · '+esc(x.room)+'</span><b>'+esc(x.name)+'</b><small>'+time(x.start_time)+'–'+time(x.end_time)+' Uhr · '+esc(x.staff||"")+'</small></article>'));
 $("dayEntries").innerHTML=entries.length?entries.join(""):'<p class="empty-day">Für diesen Tag sind noch keine Termine eingetragen.</p>';
}
const renderBeforeCalendar=render;
render=function(){renderBeforeCalendar();renderCalendar()};
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{
 document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('active',x===b));
 ["shifts","events","calendar"].forEach(id=>$(id).classList.toggle("hidden",b.dataset.tab!==id));
 if(b.dataset.tab==="calendar")renderCalendar();
});
$("calendarGrid").addEventListener("click",ev=>{const b=ev.target.closest("[data-day]");if(!b)return;calSelected=b.dataset.day;const d=new Date(calSelected+"T12:00:00");calMonth=new Date(d.getFullYear(),d.getMonth(),1);renderCalendar()});
$("calPrev").onclick=()=>{calMonth.setMonth(calMonth.getMonth()-1);renderCalendar()};
$("calNext").onclick=()=>{calMonth.setMonth(calMonth.getMonth()+1);renderCalendar()};
$("calToday").onclick=()=>{calMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1);calSelected=localDate(new Date());renderCalendar()};
$("calAddShift").onclick=()=>$("newShift").click();
$("calAddEvent").onclick=()=>$("newEvent").click();

async function revealCalendarFor(dateValue){
 const d=new Date(dateValue+"T12:00:00");
 calSelected=dateValue;
 calMonth=new Date(d.getFullYear(),d.getMonth(),1);
 await load();
 const calendarTab=document.querySelector('[data-tab="calendar"]');
 if(calendarTab)calendarTab.click();
 renderCalendar();
}

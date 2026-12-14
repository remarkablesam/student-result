const STORAGE_KEY='ebsu-course-registration-v3';
const STUDENT_SESSION_KEY='ebsu-registration-student-v3';
const ADMIN_SESSION_KEY='ebsu-registration-admin-v3';
const REGISTRATIONS_API=window.EBSU_REGISTRATIONS_API_URL||'./api/registrations';
const CURRENT_SESSION='2026/2027';
const SEMESTERS=['1','2'];
const CREDIT_LIMIT=24;
const DEMO_STUDENT_PASSWORD='Student@123';
const DEMO_ADMIN={email:'registrar@ebsu.edu.ng',password:'Registrar@123'};
const COURSES=[
  {code:'CSC 201',title:'Programming Fundamentals',department:'Computer Science',level:200,credits:3,type:'Compulsory',seats:14200,enrolled:12640,description:'Structured programming concepts, algorithms and problem-solving.'},
  {code:'CSC 203',title:'Discrete Structures',department:'Computer Science',level:200,credits:3,type:'Compulsory',seats:9800,enrolled:8410,description:'Logic, sets, relations, graphs and discrete mathematical models.'},
  {code:'CSC 205',title:'Computer Organization',department:'Computer Science',level:200,credits:3,type:'Compulsory',seats:9200,enrolled:8260,description:'Digital representation, processor organization and memory systems.'},
  {code:'CSC 301',title:'Data Structures and Algorithms',department:'Computer Science',level:300,credits:3,type:'Compulsory',seats:7800,enrolled:6810,description:'Core data structures, algorithm analysis and implementation.'},
  {code:'CSC 303',title:'Database Management Systems',department:'Computer Science',level:300,credits:3,type:'Compulsory',seats:7400,enrolled:6570,description:'Relational databases, SQL, normalization and transaction concepts.'},
  {code:'CSC 305',title:'Software Engineering',department:'Computer Science',level:300,credits:3,type:'Compulsory',seats:7600,enrolled:6930,description:'Requirements, design, testing and maintenance of software systems.'},
  {code:'CSC 307',title:'Operating Systems',department:'Computer Science',level:300,credits:3,type:'Compulsory',seats:7200,enrolled:6460,description:'Processes, memory, file systems, concurrency and scheduling.'},
  {code:'CSC 309',title:'Computer Networks',department:'Computer Science',level:300,credits:2,type:'Elective',seats:6400,enrolled:5390,description:'Network models, routing, protocols and secure communication.'},
  {code:'CSC 401',title:'Artificial Intelligence',department:'Computer Science',level:400,credits:3,type:'Elective',seats:5800,enrolled:4710,description:'Knowledge representation, search, learning and intelligent agents.'},
  {code:'CSC 403',title:'Information Security',department:'Computer Science',level:400,credits:3,type:'Compulsory',seats:6100,enrolled:5240,description:'Security principles, threat modelling and defensive controls.'},
  {code:'MTH 201',title:'Linear Algebra',department:'Computer Science',level:200,credits:3,type:'Compulsory',seats:10200,enrolled:9150,description:'Vectors, matrices, linear systems and transformations.'},
  {code:'MTH 307',title:'Numerical Methods',department:'Computer Science',level:300,credits:2,type:'Compulsory',seats:6400,enrolled:5360,description:'Numerical techniques for equations, interpolation and integration.'},
  {code:'GST 201',title:'Communication in English',department:'University-wide',level:200,credits:2,type:'University requirement',shared:true,seats:28000,enrolled:24120,description:'Academic writing, oral communication and information literacy.'},
  {code:'GST 301',title:'Research Methods',department:'University-wide',level:300,credits:2,type:'University requirement',shared:true,seats:23500,enrolled:19180,description:'Research questions, methods, ethics and academic referencing.'},
  {code:'GST 401',title:'Entrepreneurship Studies',department:'University-wide',level:400,credits:2,type:'University requirement',shared:true,seats:21000,enrolled:16240,description:'Enterprise planning, opportunity assessment and business models.'},
  {code:'BUS 201',title:'Principles of Management',department:'Business Administration',level:200,credits:3,type:'Compulsory',seats:8500,enrolled:7260,description:'Management functions, organizational structures and leadership.'},
  {code:'ECO 203',title:'Microeconomic Theory',department:'Business Administration',level:200,credits:3,type:'Compulsory',seats:8000,enrolled:6920,description:'Consumer, producer and market behaviour.'},
  {code:'ACC 205',title:'Financial Accounting',department:'Business Administration',level:200,credits:3,type:'Compulsory',seats:7900,enrolled:6690,description:'Accounting concepts, statements and transaction recording.'},
  {code:'BIO 204',title:'Genetics and Evolution',department:'Biological Sciences',level:200,credits:3,type:'Compulsory',seats:5700,enrolled:4540,description:'Inheritance, variation, gene expression and evolutionary processes.'},
  {code:'AGR 301',title:'Crop Production Systems',department:'Agricultural Science',level:300,credits:3,type:'Elective',seats:4900,enrolled:3760,description:'Agronomy, crop management and sustainable production systems.'},
];
const DEMO_STUDENTS=[
  {id:'EBSU/2022/0418',name:'EGWU RUTH ORIEOMA',department:'Computer Science',level:300,programme:'B.Sc. Computer Science',password:DEMO_STUDENT_PASSWORD},
  {id:'EBSU/2022/0392',name:'Kwame Asante',department:'Computer Science',level:300,programme:'B.Sc. Computer Science',password:DEMO_STUDENT_PASSWORD},
  {id:'EBSU/2023/1027',name:'Lina Mensah',department:'Business Administration',level:200,programme:'B.Sc. Business Administration',password:DEMO_STUDENT_PASSWORD},
  {id:'EBSU/2023/0753',name:'Zara Bello',department:'Biological Sciences',level:200,programme:'B.Sc. Biological Sciences',password:DEMO_STUDENT_PASSWORD},
  {id:'EBSU/2022/0861',name:'David Osei',department:'Agricultural Science',level:300,programme:'B.Agric. Agricultural Science',password:DEMO_STUDENT_PASSWORD},
];

const page=document.body.dataset.page;
let student=null;
let currentSession=CURRENT_SESSION;
let currentSemester='1';
let selectedCodes=new Set();
let reviewRequestId=null;
let draftSaveTimer=null;

function escapeHtml(value){return String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]))}
function normalizeStudentId(value){const id=String(value||'').trim().toUpperCase();const match=id.match(/^EBSU\/(\d{4})\/(\d+)$/);return match?`EBSU/${match[1]}/${match[2].padStart(4,'0')}`:id}
function loadStore(){try{const saved=JSON.parse(localStorage.getItem(STORAGE_KEY));if(saved&&Array.isArray(saved.registrations))return{...saved,courses:COURSES,students:DEMO_STUDENTS}}catch{}return{students:DEMO_STUDENTS,courses:COURSES,registrations:[]}}
function saveStore(store){localStorage.setItem(STORAGE_KEY,JSON.stringify({registrations:store.registrations}))}
async function refreshSharedStore(){const response=await fetch(REGISTRATIONS_API,{cache:'no-store'});if(!response.ok)throw new Error(`Registration service returned ${response.status}.`);const data=await response.json();if(!Array.isArray(data.registrations))throw new Error('Registration service returned invalid data.');const changed=JSON.stringify(loadStore().registrations)!==JSON.stringify(data.registrations);if(changed)saveStore({registrations:data.registrations});const notice=document.getElementById('adminServiceNotice');if(notice){notice.textContent='';notice.className='notice hidden'}return changed}
async function saveSharedRegistration(registration){const response=await fetch(`${REGISTRATIONS_API}/${encodeURIComponent(registration.id)}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(registration)});if(!response.ok)throw new Error(`Registration could not be saved (HTTP ${response.status}).`);const store=loadStore();store.registrations=[registration,...store.registrations.filter(item=>item.id!==registration.id)];saveStore(store)}
function showAdminServiceError(error){const notice=document.getElementById('adminServiceNotice');if(notice){notice.textContent=`Could not sync registration requests: ${error.message} Check that the portal server is running.`;notice.className='notice error'}}
function scheduleDraftSave(){window.clearTimeout(draftSaveTimer);draftSaveTimer=window.setTimeout(()=>saveDraft(false,true),400)}
function studentSession(){try{return JSON.parse(sessionStorage.getItem(STUDENT_SESSION_KEY))}catch{return null}}
function initials(name){return String(name||'').split(/\s+/).map(part=>part[0]||'').join('').slice(0,2).toUpperCase()}
function creditsFor(codes){return [...codes].reduce((sum,code)=>sum+Number(COURSES.find(course=>course.code===code)?.credits||0),0)}
function periodKey(){return`${currentSession}-S${currentSemester}`}
function currentRegistration(){return loadStore().registrations.find(item=>item.studentId===student.id&&item.period===periodKey())||null}
function statusName(status){return({draft:'Draft',pending:'Pending review',approved:'Approved',returned:'Returned for correction'})[status]||'Draft'}
function renderIcons(){window.lucide?.createIcons()}
function setMessage(id,text){const node=document.getElementById(id);if(node)node.textContent=text}

function initLogin(){
  document.getElementById('studentLoginForm').addEventListener('submit',event=>{event.preventDefault();const id=normalizeStudentId(document.getElementById('studentId').value);const password=document.getElementById('studentPassword').value;const account=DEMO_STUDENTS.find(record=>normalizeStudentId(record.id)===id&&record.password===password);if(!account){setMessage('studentLoginMessage','Student ID or password is incorrect.');return}sessionStorage.setItem(STUDENT_SESSION_KEY,JSON.stringify({studentId:id}));window.location.href='./student.html'});
}

function eligible(course){return course.level<=Number(student.level)&&(course.shared||course.department===student.department)}
function statusNotice(request){const box=document.getElementById('requestNotice');if(!request){box.className='notice hidden';box.textContent='';return}if(request.status==='pending'){box.className='notice';box.textContent='Your request is in the registrar queue. Course changes are locked while it is under review.'}else if(request.status==='approved'){box.className='notice approved';box.textContent=`Approved by ${request.reviewedBy||'EBSU registrar'} on ${new Date(request.updatedAt).toLocaleString()}. Your registration is confirmed.`}else if(request.status==='returned'){box.className='notice returned';box.textContent=`Returned for correction: ${request.feedback||'Review your selection and submit again.'}`}else{box.className='notice';box.textContent='Your draft is saved and visible to the registrar. Submit it when your course selection is ready.'}}

function renderCourses(){
  const request=currentRegistration();
  const scope=document.getElementById('courseScope').value;const query=document.getElementById('courseSearch').value.trim().toLowerCase();
  const visible=COURSES.filter(course=>(scope==='all'||eligible(course))&&(!query||`${course.code} ${course.title} ${course.department}`.toLowerCase().includes(query)));
  const lock=request?.status==='pending'||request?.status==='approved';
  document.getElementById('courseRows').innerHTML=visible.map(course=>{
    const allowed=eligible(course);const checked=selectedCodes.has(course.code);const left=Math.max(0,course.seats-course.enrolled);const full=left===0;
    const disabled=lock||!allowed||full;
    const category=course.shared?'University requirement':course.type;
    return `<tr class="${allowed?'':'row-disabled'}"><td><input type="checkbox" data-course="${escapeHtml(course.code)}" ${checked?'checked':''} ${disabled?'disabled':''} aria-label="Select ${escapeHtml(course.code)} ${escapeHtml(course.title)}"></td><td><div class="course-title"><strong>${escapeHtml(course.title)}</strong><small><span class="course-code">${escapeHtml(course.code)}</span> · ${escapeHtml(category)}</small></div></td><td><span class="programme-label">${escapeHtml(course.department)}</span></td><td class="course-code">${course.level} level</td><td class="course-code">${course.credits}</td><td class="seat-value ${left<100?'low':''}">${left.toLocaleString()} left</td><td><span class="course-state ${!allowed||full?'ineligible':''}">${!allowed?'Not eligible':full?'Full':'Open'}</span></td></tr>`;
  }).join('')||'<tr><td colspan="7"><div class="empty-state">No offerings match your search.</div></td></tr>';
  document.getElementById('courseResultCount').textContent=`Showing ${visible.length} of ${COURSES.length} offerings`;
  document.getElementById('offeringCount').textContent=String(COURSES.length);
  document.getElementById('eligibilitySummary').textContent=`${student.programme} · Level ${student.level}. Eligible selections are enabled.`;
  document.getElementById('selectedCount').textContent=String(selectedCodes.size);
  const credits=creditsFor(selectedCodes);document.getElementById('creditCount').innerHTML=`${credits} <small>/ ${CREDIT_LIMIT}</small>`;document.getElementById('creditMeterText').textContent=`${credits} / ${CREDIT_LIMIT}`;
  document.getElementById('creditMeterFill').style.width=`${Math.min(100,credits/CREDIT_LIMIT*100)}%`;document.getElementById('creditMeterFill').classList.toggle('over-limit',credits>CREDIT_LIMIT);
  document.getElementById('builderPeriod').textContent=`${currentSession} · Semester ${currentSemester}`;
  document.getElementById('selectionList').innerHTML=selectedCodes.size?[...selectedCodes].map(code=>{const course=COURSES.find(item=>item.code===code);return course?`<div class="selected-line"><span><strong>${escapeHtml(course.code)}</strong><small>${escapeHtml(course.title)}</small></span><span>${course.credits} cr</span>${lock?'':`<button type="button" data-remove="${escapeHtml(course.code)}" aria-label="Remove ${escapeHtml(course.code)}"><i data-lucide="x"></i></button>`}</div>`:''}).join(''):'<p class="empty-state">Choose eligible courses to begin.</p>';
  const requestStatus=request?.status||'draft';document.getElementById('requestStatus').textContent=statusName(requestStatus);document.getElementById('statusSubtext').textContent=request?`Updated ${new Date(request.updatedAt).toLocaleDateString()}`:'Not submitted';
  const submit=document.getElementById('submitRegistration');submit.disabled=lock;submit.innerHTML=requestStatus==='approved'?'<i data-lucide="badge-check"></i> Approved':requestStatus==='pending'?'<i data-lucide="clock-3"></i> Awaiting review':requestStatus==='returned'?'<i data-lucide="rotate-cw"></i> Resubmit for approval':'<i data-lucide="send"></i> Submit for approval';
  document.getElementById('saveDraft').disabled=lock;statusNotice(request);renderIcons();
}

async function saveDraft(submit=false,allowEmpty=false){
  const codes=[...selectedCodes].filter(code=>eligible(COURSES.find(course=>course.code===code)));const credits=creditsFor(codes);
  if(!codes.length&&!allowEmpty){setMessage('requestNotice','Select at least one eligible course before saving.');document.getElementById('requestNotice').className='notice error';return}
  if(credits>CREDIT_LIMIT){setMessage('requestNotice',`Your selection is ${credits} credits. The maximum allowed load is ${CREDIT_LIMIT}.`);document.getElementById('requestNotice').className='notice error';return}
  const store=loadStore();const existing=store.registrations.find(item=>item.studentId===student.id&&item.period===periodKey());if(existing&&['pending','approved'].includes(existing.status))return;
  const now=new Date().toISOString();const record={id:existing?.id||`EBSU-REG-${Date.now()}`,studentId:student.id,studentName:student.name,programme:student.programme,department:student.department,level:student.level,session:currentSession,semester:currentSemester,period:periodKey(),courseCodes:codes,totalCredits:credits,status:submit?'pending':'draft',feedback:'',submittedAt:submit?now:(existing?.submittedAt||null),updatedAt:now,reviewedBy:'',history:[...(existing?.history||[]),{status:submit?'pending':'draft',at:now,by:student.id,note:submit?'Submitted for registrar approval.':'Draft saved.'}]};
  try{await saveSharedRegistration(record);renderCourses()}catch(error){setMessage('requestNotice',`Could not save your registration: ${error.message} Check that the portal server is running.`);document.getElementById('requestNotice').className='notice error'}
}

async function initStudent(){
  const session=studentSession();if(!session){window.location.replace('./student-login.html');return}student=DEMO_STUDENTS.find(item=>item.id===normalizeStudentId(session.studentId));if(!student){sessionStorage.removeItem(STUDENT_SESSION_KEY);window.location.replace('./student-login.html');return}
  try{await refreshSharedStore()}catch(error){setMessage('requestNotice',`Could not connect to the registration service: ${error.message} Your changes cannot be submitted until the server is available.`);document.getElementById('requestNotice').className='notice error'}
  document.getElementById('signedStudent').textContent=`${student.name} · ${student.id}`;document.getElementById('studentGreeting').textContent=`Welcome, ${student.name}. Build and track your course request.`;
  const sessionSelect=document.getElementById('sessionSelect');sessionSelect.innerHTML=['2026/2027','2025/2026','2024/2025'].map(year=>`<option value="${year}">${year}</option>`).join('');sessionSelect.value=CURRENT_SESSION;
  function resetForPeriod(){currentSession=sessionSelect.value;currentSemester=document.getElementById('semesterSelect').value;const request=currentRegistration();selectedCodes=new Set(request?.courseCodes||[]);renderCourses()}
  sessionSelect.addEventListener('change',resetForPeriod);document.getElementById('semesterSelect').addEventListener('change',resetForPeriod);
  document.getElementById('courseSearch').addEventListener('input',renderCourses);document.getElementById('courseScope').addEventListener('change',renderCourses);
  document.getElementById('courseRows').addEventListener('change',event=>{const input=event.target.closest('[data-course]');if(!input)return;if(input.checked)selectedCodes.add(input.dataset.course);else selectedCodes.delete(input.dataset.course);if(creditsFor(selectedCodes)>CREDIT_LIMIT){selectedCodes.delete(input.dataset.course);setMessage('requestNotice',`This selection would exceed the ${CREDIT_LIMIT}-credit limit.`);document.getElementById('requestNotice').className='notice error';renderCourses();return}renderCourses();scheduleDraftSave()});
  document.getElementById('selectionList').addEventListener('click',event=>{const button=event.target.closest('[data-remove]');if(!button)return;selectedCodes.delete(button.dataset.remove);renderCourses();scheduleDraftSave()});
  document.getElementById('saveDraft').addEventListener('click',()=>{window.clearTimeout(draftSaveTimer);saveDraft(false)});document.getElementById('submitRegistration').addEventListener('click',()=>{window.clearTimeout(draftSaveTimer);saveDraft(true)});
  document.getElementById('studentSignOut').addEventListener('click',()=>{sessionStorage.removeItem(STUDENT_SESSION_KEY);window.location.href='./student-login.html'});
  window.addEventListener('storage',event=>{if(event.key===STORAGE_KEY)renderCourses()});resetForPeriod();window.setInterval(async()=>{try{if(await refreshSharedStore())renderCourses()}catch(error){setMessage('requestNotice',`Could not sync with the registration service: ${error.message}`);document.getElementById('requestNotice').className='notice error'}},5000);
}

function initAdmin(){
  const login=document.getElementById('adminLogin'),consolePanel=document.getElementById('adminConsole');
  async function showConsole(){login.classList.add('hidden');consolePanel.classList.remove('hidden');try{await refreshSharedStore()}catch(error){showAdminServiceError(error)}renderAdmin()}
  document.getElementById('adminLoginForm').addEventListener('submit',event=>{event.preventDefault();const email=document.getElementById('adminEmail').value.trim().toLowerCase();const password=document.getElementById('adminPassword').value;if(email!==DEMO_ADMIN.email||password!==DEMO_ADMIN.password){setMessage('adminLoginMessage','Registrar email or password is incorrect.');return}sessionStorage.setItem(ADMIN_SESSION_KEY,'true');showConsole()});
  document.getElementById('adminSignOut').addEventListener('click',()=>{sessionStorage.removeItem(ADMIN_SESSION_KEY);consolePanel.classList.add('hidden');login.classList.remove('hidden')});
  for(const id of ['requestSearch','statusFilter','yearFilter'])document.getElementById(id).addEventListener(id==='requestSearch'?'input':'change',renderAdmin);
  document.getElementById('adminRequestList').addEventListener('click',adminAction);document.getElementById('reviewForm').addEventListener('submit',returnRequest);document.getElementById('cancelReview').addEventListener('click',()=>document.getElementById('reviewDialog').close());
  window.addEventListener('storage',event=>{if(event.key===STORAGE_KEY&&sessionStorage.getItem(ADMIN_SESSION_KEY)==='true')renderAdmin()});
  window.setInterval(async()=>{if(sessionStorage.getItem(ADMIN_SESSION_KEY)!=='true')return;try{if(await refreshSharedStore())renderAdmin()}catch(error){showAdminServiceError(error)}},5000);
  if(sessionStorage.getItem(ADMIN_SESSION_KEY)==='true')showConsole();
}

function renderAdmin(){
  const registrations=loadStore().registrations;const counts={pending:0,approved:0,returned:0};registrations.forEach(item=>{if(counts[item.status]!==undefined)counts[item.status]++});
  document.getElementById('pendingCount').textContent=String(counts.pending);document.getElementById('approvedCount').textContent=String(counts.approved);document.getElementById('returnedCount').textContent=String(counts.returned);document.getElementById('adminCourseCount').textContent=String(COURSES.length);
  const yearFilter=document.getElementById('yearFilter'),selectedYear=yearFilter.value||'all',sessions=[...new Set(registrations.map(item=>item.session).filter(Boolean))].sort((a,b)=>b.localeCompare(a));
  yearFilter.innerHTML=`<option value="all">All sessions</option>${sessions.map(session=>`<option value="${escapeHtml(session)}">${escapeHtml(session)}</option>`).join('')}`;yearFilter.value=sessions.includes(selectedYear)?selectedYear:'all';
  const search=document.getElementById('requestSearch').value.trim().toLowerCase();const filter=document.getElementById('statusFilter').value;const year=yearFilter.value;
  const all=registrations.filter(item=>(filter==='all'||item.status===filter)&&(year==='all'||item.session===year)&&(!search||`${item.studentName} ${item.studentId} ${item.department}`.toLowerCase().includes(search))).sort((a,b)=>(a.status==='pending'?-1:0)-(b.status==='pending'?-1:0)||new Date(b.updatedAt)-new Date(a.updatedAt));
  const list=document.getElementById('adminRequestList');
  if(!all.length){list.innerHTML='<div class="queue-empty"><i data-lucide="inbox"></i>No registration requests match this view.</div>';document.getElementById('queueCount').textContent='0 requests';renderIcons();return}
  list.innerHTML=all.map(request=>{const badge=`badge-${request.status}`;const courseList=(request.courseCodes||[]).map(code=>{const course=COURSES.find(item=>item.code===code);return course?`<span class="request-course"><strong>${escapeHtml(course.code)}</strong>${escapeHtml(course.title)} · ${course.credits} cr</span>`:''}).join('');const actions=request.status==='pending'?`<div class="request-actions"><button class="button button-quiet" data-action="return" data-id="${escapeHtml(request.id)}"><i data-lucide="undo-2"></i> Return with feedback</button><button class="button button-primary" data-action="approve" data-id="${escapeHtml(request.id)}"><i data-lucide="check"></i> Approve registration</button></div>`:'';return `<article class="request-card"><div class="request-top"><div class="request-person"><strong>${escapeHtml(request.studentName)}</strong><small>${escapeHtml(request.studentId)} · ${escapeHtml(request.programme)}</small></div><span class="request-badge ${badge}">${escapeHtml(request.status.toUpperCase())}</span></div><div class="request-meta"><span><i data-lucide="calendar-days"></i>${escapeHtml(request.session)} · Semester ${escapeHtml(request.semester)}</span><span><i data-lucide="book-open-check"></i>${request.courseCodes.length} courses</span><span><i data-lucide="layers-3"></i>${request.totalCredits} credits</span><span><i data-lucide="clock-3"></i>${new Date(request.updatedAt).toLocaleString()}</span></div><div class="request-course-list">${courseList}</div>${request.feedback?`<div class="request-feedback"><strong>Student feedback:</strong> ${escapeHtml(request.feedback)}</div>`:''}${actions}</article>`}).join('');
  document.getElementById('queueCount').textContent=`${all.length} request${all.length===1?'':'s'}`;renderIcons();
}

async function adminAction(event){const button=event.target.closest('[data-action]');if(!button)return;const registration=loadStore().registrations.find(item=>item.id===button.dataset.id);if(!registration||registration.status!=='pending')return;if(button.dataset.action==='approve'){const now=new Date().toISOString();const approved={...registration,status:'approved',feedback:'',reviewedBy:DEMO_ADMIN.email,updatedAt:now,history:[...registration.history,{status:'approved',at:now,by:DEMO_ADMIN.email,note:'Registration approved.'}]};try{await saveSharedRegistration(approved);renderAdmin()}catch(error){showAdminServiceError(error)}}if(button.dataset.action==='return'){reviewRequestId=registration.id;document.getElementById('reviewStudent').textContent=`${registration.studentName} · ${registration.studentId} · ${registration.session} Semester ${registration.semester}`;document.getElementById('reviewFeedback').value='';document.getElementById('reviewDialog').showModal()}}
async function returnRequest(event){event.preventDefault();const feedback=document.getElementById('reviewFeedback').value.trim();if(!reviewRequestId||!feedback)return;const registration=loadStore().registrations.find(item=>item.id===reviewRequestId);if(!registration)return;const now=new Date().toISOString();const returned={...registration,status:'returned',feedback,reviewedBy:DEMO_ADMIN.email,updatedAt:now,history:[...registration.history,{status:'returned',at:now,by:DEMO_ADMIN.email,note:feedback}]};try{await saveSharedRegistration(returned);reviewRequestId=null;document.getElementById('reviewDialog').close();renderAdmin()}catch(error){showAdminServiceError(error)}}

if(page==='student-login')initLogin();if(page==='student')initStudent();if(page==='admin')initAdmin();renderIcons();
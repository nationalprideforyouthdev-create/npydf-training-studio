const $=id=>document.getElementById(id);let auth=null,db=null,currentUser=null,currentDoc=null,docs=[],notes=[];const courseData={"Pride Pathways":["Tailoring and Fashion Design","Carpentry and Joinery","Electrical Installation","Plumbing","Welding and Metal Fabrication","Catering and Food Production","Entrepreneurship and Business Management"],"Pride Lady":["Financial Literacy","Business and Entrepreneurship","Leadership and Personal Development","Life Skills and Confidence Building","Digital Skills for Women"],"Pride Farms":["Climate-Smart Agriculture","Poultry Farming","Fish Farming","Vegetable Production","Goat and Livestock Production","Agribusiness Management"],"Innovation Hub":["Basic Computer Literacy","Microsoft Word and Excel","Graphic Design","Website Development","Digital Marketing","Artificial Intelligence Fundamentals","Coding and Programming"],"Pride Works":["Community Leadership","Environmental Conservation","Community Project Management","Volunteerism and Civic Responsibility","Monitoring and Evaluation"]};const allCourses=Object.entries(courseData).flatMap(([p,cs])=>cs.map(c=>({programme:p,title:c})));
function showView(name){document.querySelectorAll(".view").forEach(v=>v.classList.add("hidden"));$("view-"+name).classList.remove("hidden");document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===name));$("pageName").textContent=({overview:"Dashboard",generator:"Material Generator",courses:"Course Catalogue",learnerNotebook:"Learner Notebook",trainerNotes:"Trainer Notes",library:"My Documents",settings:"Settings"})[name];$("sidebar").classList.remove("open");if(name==="library")renderLibrary();if(name==="courses")renderCourses();if(name==="learnerNotebook")renderNotes("learner");if(name==="trainerNotes")renderNotes("trainer")}
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.goto)));$("menuToggle").onclick=()=>$("sidebar").classList.toggle("open");$("year").textContent=new Date().getFullYear();$("courseCount").textContent=allCourses.length;
function firebaseReady(){return !!(window.NPYDF_FIREBASE_CONFIG&&window.NPYDF_FIREBASE_CONFIG.apiKey&&window.NPYDF_FIREBASE_CONFIG.projectId)}function initFirebase(){if(!firebaseReady())return false;try{firebase.initializeApp(window.NPYDF_FIREBASE_CONFIG);auth=firebase.auth();db=firebase.firestore();auth.onAuthStateChanged(async user=>{if(user){currentUser=user;enterApp()}else{currentUser=null;$("app").classList.add("hidden");$("loginScreen").classList.remove("hidden")}});$("configNotice").classList.add("hidden");$("connectionLabel").textContent="Firebase connected";$("firebaseStatus").textContent="Firebase project connected.";return true}catch(e){$("loginError").textContent="Firebase configuration error: "+e.message;return false}}
function enterApp(){$("loginScreen").classList.add("hidden");$("app").classList.remove("hidden");$("userLabel").textContent=currentUser.displayName||currentUser.email||"Trainer";loadDocuments();showView("overview")}
$("loginForm").addEventListener("submit",async e=>{e.preventDefault();$("loginError").textContent="";if(!auth){$("loginError").textContent="Firebase is not configured yet. Complete the Firebase setup before signing in.";return}try{await auth.signInWithEmailAndPassword($("email").value.trim(),$("password").value)}catch(err){$("loginError").textContent=err.message}});
$("signOut").onclick=()=>auth&&auth.signOut();initFirebase();
function makeContent(d){
  const programmeContext={
    "Pride Pathways":"vocational skills, employability, workplace readiness and small-enterprise opportunities",
    "Pride Lady":"women's and girls' empowerment, confidence, financial inclusion, leadership and safe participation",
    "Pride Farms":"climate-smart agriculture, food security, farm productivity and agribusiness",
    "Innovation Hub":"digital literacy, creative technology, responsible innovation and practical problem-solving",
    "Pride Works":"community participation, volunteerism, local development and accountable project delivery"
  };
  const context=programmeContext[d.programme]||"practical skills and community development";
  const duration=d.duration||"To be agreed";
  const course=d.course;
  const objectives=[
    "Explain the purpose, key concepts and relevance of "+course+".",
    "Identify the tools, resources, people and safe working practices needed for the subject.",
    "Demonstrate or describe the core process using a guided practical task.",
    "Apply learning to a realistic household, community, farm, training or workplace situation.",
    "Evaluate results, identify improvement areas and prepare a next-step action plan."
  ];
  const modules=[
    {h:"Module 1 — Foundations, purpose and local context",time:"Suggested time: 15% of course time",out:["Define the subject and explain why it matters.","Describe how the subject relates to "+context+".","Identify learner expectations, prior knowledge and local opportunities."],steps:["Welcome learners and agree respectful group-learning expectations.","Use a short opening question: where do people already encounter this subject in daily life?","Explain key terms and introduce a locally relevant example.","Ask learners to map existing knowledge, opportunities and challenges."],activity:"In pairs, identify one real situation in the learners' community where "+course+" could be useful. Present the need, who is affected and what a positive result would look like.",evidence:"Learner contribution to discussion and a short written or drawn context map."},
    {h:"Module 2 — Principles, standards and responsible practice",time:"Suggested time: 20% of course time",out:["Describe core principles and good practice.","Recognise quality, inclusion, safeguarding and safety considerations.","Distinguish reliable information from assumptions."],steps:["Introduce the principles that guide competent practice in this subject.","Discuss respect, inclusion, accessibility and protection of participants.","Identify relevant Zambian laws, technical standards or professional guidance that the trainer must verify for this course.","Use a short case study to identify good practice and risks."],activity:"Review a trainer-prepared case study. Learners identify at least three good practices, two possible risks and appropriate prevention measures.",evidence:"Completed case-study worksheet with reasons for each recommendation."},
    {h:"Module 3 — Tools, resources and preparation",time:"Suggested time: 15% of course time",out:["List the resources required for a basic task.","Prepare a safe, organised learning or work area.","Plan the sequence of a task before beginning."],steps:["Show the relevant tools, materials, software, equipment or information sources.","Explain selection, care, safe handling and responsible use.","Demonstrate a preparation checklist.","Ask learners to prepare a task plan and identify resource gaps."],activity:"Small groups prepare a resource list and step-by-step preparation checklist for a beginner-level task related to "+course+".",evidence:"A realistic checklist showing resources, quantities where known, responsibilities and safety checks."},
    {h:"Module 4 — Demonstration and guided practical skills",time:"Suggested time: 25% of course time",out:["Follow a clear sequence for a core task.","Practise the skill with guidance and feedback.","Check the quality of the result against agreed criteria."],steps:["Trainer explains and demonstrates a suitable beginner task from start to finish.","Repeat the demonstration in smaller steps, explaining common mistakes.","Learners practise individually or in small groups with supervision.","Use a skills checklist to give specific, respectful feedback."],activity:"Learners complete a supervised practical task selected by the trainer for the course. Record the steps followed, tools used, result and one improvement for the next attempt.",evidence:"Trainer observation checklist, learner work sample or practical demonstration."},
    {h:"Module 5 — Problem-solving, quality and application",time:"Suggested time: 15% of course time",out:["Identify common challenges and possible causes.","Select a practical solution and explain the choice.","Apply simple quality checks and improve a result."],steps:["Present a realistic problem scenario relevant to the course.","Ask learners to identify causes before proposing solutions.","Compare options using cost, safety, inclusion, time and sustainability.","Learners revise their work after peer and trainer feedback."],activity:"Teams solve a local scenario involving limited resources or an unexpected challenge. Each team presents its chosen response and explains its trade-offs.",evidence:"Group solution, reasons for the selected approach and quality-check notes."},
    {h:"Module 6 — Review, assessment and next steps",time:"Suggested time: 10% of course time",out:["Summarise the most important learning points.","Demonstrate achievement through an appropriate assessment.","Set a realistic plan for continued learning or application."],steps:["Review the learning outcomes using learner examples.","Administer the knowledge and practical assessments in this package.","Provide feedback that identifies strengths and next steps.","Support each learner to complete an action plan."],activity:"Each learner completes a short personal action plan stating one skill to apply, where it will be used, support required and a date to review progress.",evidence:"Completed assessment record and learner action plan."}
  ];
  const sections=[
    {h:"1. Course profile and document purpose",p:"Programme: "+d.programme+". Course: "+course+". Resource requested: "+d.resourceType+". Intended participants: "+d.audience+". Level: "+d.level+". Duration: "+duration+". Training language: "+d.language+". Prepared by: "+d.trainer+". This professional working draft is designed around "+context+". Adapt examples, terminology, activities and technical content to the learners and delivery setting."},
    {h:"2. Course rationale and overview",p:"This course provides a structured learning pathway in "+course+". It combines guided explanation, demonstration, discussion, supervised practice, reflection and assessment. Delivery should move from foundational understanding to practical application and an achievable next step. Trainers should use examples that are familiar to learners in Chipata and other relevant Zambian communities. "+(d.topics?"Priority topics and trainer notes: "+d.topics:"The trainer should confirm the most relevant local topics before delivery.")},
    {h:"3. Overall aim and measurable learning outcomes",p:"Aim: enable participants to build useful knowledge and apply introductory skills in "+course+" in a safe, inclusive and responsible way.",list:objectives},
    {h:"4. Target group, entry guidance and inclusion",p:"Target group: "+d.audience+". Level: "+d.level+". No entry requirement should be imposed unless the trainer or an approved curriculum specifies one. Check literacy, language, disability access, digital access and prior experience before training. Explain how learners can ask questions or request reasonable support. Use respectful, non-discriminatory examples and protect personal information shared during activities."},
    {h:"5. Course structure and suggested delivery plan",list:modules.map((m,i)=>"Day/session "+(i+1)+": "+m.h.replace(/^Module \d+ — /,"")+" — "+m.time).concat(["Opening and orientation: confirm expectations, baseline knowledge and safety arrangements.","Closing and evaluation: review outcomes, collect feedback and agree follow-up."])},
    {h:"6. Detailed teaching modules and facilitator notes",p:"The times below are proportions of the total course duration, not fixed clock hours. The trainer should convert them into a timetable appropriate to the agreed duration, learner needs, breaks and practical requirements."},
    ...modules.map((m,i)=>({h:m.h+" ("+m.time+")",list:["Learning outcomes: "+m.out.join(" ") ,"Facilitator sequence: "+m.steps.join(" "),"Practical learner activity: "+m.activity,"Evidence of learning: "+m.evidence]})),
    {h:"7. Facilitator preparation and delivery checklist",list:["Review this resource and verify all technical content against current, authoritative subject-specific sources.","Confirm the venue, accessibility, seating, lighting, ventilation and safe movement arrangements.","Prepare a session timetable, attendance register and learner contact or referral procedure where appropriate.","Check tools, materials, equipment, devices, connectivity and consumables before the session.","Prepare demonstrations in advance and identify tasks that require supervision or protective equipment.","Agree ground rules covering respect, confidentiality, safeguarding and inclusive participation.","Explain assessment criteria before learners begin assessed activities.","Keep attendance and assessment records securely and share results only with authorised people.","Collect feedback and record improvements for the next delivery."]},
    {h:"8. Learner workbook — guided notes and reflection",list:["Before training: What do I already know about "+course+"? What would I like to learn?","Key terms: write five important words from the course and explain each in your own words.","Module reflection: record one important idea, one question and one way to apply each module.","Practical record: describe the task, preparation, steps followed, resources used, safety checks and result.","Problem-solving: describe a challenge, possible causes, options considered and the solution selected.","Personal reflection: identify a strength, a skill to practise further and support that would help."]},
    {h:"9. Practical exercises and case-study bank",list:["Exercise A — Community needs scan: identify a local need connected to "+course+" and describe who would benefit from addressing it.","Exercise B — Demonstration and practice: complete a trainer-selected beginner task using a checklist and appropriate supervision.","Exercise C — Resource planning: prepare a list of materials, people, estimated costs where known and possible resource alternatives.","Exercise D — Problem-solving case: respond to a realistic challenge involving time, cost, access, quality or safety. Explain the reasons for the solution.","Exercise E — Application pitch: present a simple plan showing how the learner or group will use the skill after training."]},
    {h:"10. Knowledge assessment — questions",list:["1. Explain "+course+" in your own words and give one example of its use.","2. Identify three important principles or good practices relevant to this subject.","3. List four resources or preparation steps needed before a practical task.","4. Explain two safety, inclusion, safeguarding or quality considerations relevant to the activity.","5. Describe the main steps you would follow to complete a beginner-level task.","6. A problem occurs during the task. Explain how you would identify the cause and choose a response.","7. Give two ways to check whether the result meets the required standard.","8. Describe one way you will apply the learning after the course."]},
    {h:"11. Suggested answers and marking guide",list:["1. Award up to 2 marks: a clear explanation of the subject and a relevant example.","2. Award up to 3 marks: one mark for each relevant principle, such as quality, safety, inclusion, accuracy or responsible practice.","3. Award up to 4 marks: one mark for each suitable resource or preparation step appropriate to the selected course.","4. Award up to 2 marks: one mark for each relevant consideration with a brief explanation.","5. Award up to 3 marks: credit a logical sequence of preparation, task completion and checking, adapted to the subject.","6. Award up to 2 marks: identify a plausible cause and a safe, practical response.","7. Award up to 2 marks: identify two suitable quality checks or success criteria.","8. Award up to 2 marks: a specific and realistic application plan. Total: 20 marks. Trainers should adapt the marking guide to the actual practical skill and approved curriculum." ]},
    {h:"12. Practical competency assessment rubric",list:["Not yet demonstrated (0): learner cannot yet complete the task or explain the key steps, even with guidance.","Developing (1): learner completes some steps but needs regular prompts or correction.","Competent with support (2): learner completes the main task safely with occasional guidance.","Competent independently (3): learner completes the task accurately, safely and independently to the agreed standard.","Suggested criteria: preparation; correct sequence; safe and responsible practice; quality of output; explanation of decisions. Record evidence and feedback for each criterion. Do not certify a learner solely from attendance." ]},
    {h:"13. Training evaluation and learner feedback form",list:["Course title: "+course+". Date: __________. Trainer: __________.","Rate the relevance of the course: Excellent / Good / Fair / Needs improvement.","Rate the clarity of explanations and demonstrations: Excellent / Good / Fair / Needs improvement.","Were the practical activities useful? Yes / Partly / No. Please explain.","Did the training venue, language and materials support your participation? Please explain.","What is the most useful skill or idea you gained?","What should be improved in future delivery?","What support or follow-up would help you apply the learning?"]},
    {h:"14. Learner action plan and follow-up",list:["Skill or knowledge I will apply: ______________________________","Where and when I will apply it: ______________________________","Resources, equipment or support needed: ______________________________","Possible challenge and how I will respond: ______________________________","Person or group who can support me: ______________________________","Target date and evidence of progress: ______________________________","Follow-up review date: ______________________________"]},
    {h:"15. Attendance, records and quality assurance",p:"Maintain an attendance register and retain assessment evidence in line with NPYDF record-keeping procedures. Obtain consent before collecting or sharing identifiable learner photographs, stories or personal details. Store learner records securely and restrict access to authorised personnel. Trainers should document reasonable adjustments, incidents requiring follow-up, assessment outcomes and improvements to the resource."},
    {h:"16. References, technical verification and disclaimer",p:"Before delivery, the trainer must add current references from relevant Zambian government departments, recognised training or professional bodies, approved technical standards and reputable subject-specific sources. Verify any legal, health, financial, agricultural, electrical, construction or safety advice with a qualified source before teaching it. This is an editable training framework, not an accredited qualification, technical certification or substitute for expert instruction. Course-specific procedures, local regulations and assessment standards must be checked and approved by the responsible NPYDF programme lead."}
  ];
  const resourceSections={
    "Complete training manual":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21],
    "Trainer's guide":[0,1,2,3,4,5,6,7,8,9,10,11,12,15,20,21],
    "Student workbook":[0,2,3,6,7,8,9,10,11,13,14,18,19],
    "Daily lesson plans":[0,4,5,6,7,8,9,10,11,12,18,20,21],
    "Assessment and examination":[0,2,6,7,8,9,10,11,15,16,17,18,19,21],
    "Practical exercises":[0,2,5,6,7,8,9,10,11,12,14,17,19,21],
    "Complete training package":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21]
  };
  const selected=resourceSections[d.resourceType];
  const outputSections=Array.isArray(selected)?selected.map(i=>sections[i]).filter(Boolean):sections;
  return {title:course,programme:d.programme,meta:d,sections:outputSections};
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function renderDoc(doc){currentDoc=doc;$("previewTitle").textContent=doc.title;$("previewActions").classList.remove("hidden");$("preview").className="generated";$("preview").innerHTML='<h1>'+escapeHtml(doc.title)+'</h1><p><b>'+escapeHtml(doc.programme)+'</b> · '+escapeHtml(doc.meta.duration)+' · '+escapeHtml(doc.meta.level)+'</p><p><b>Prepared by:</b> '+escapeHtml(doc.meta.trainer)+'</p>'+doc.sections.map(s=>'<h2>'+escapeHtml(s.h)+'</h2>'+(s.p?'<p>'+escapeHtml(s.p)+'</p>':'')+(s.list?'<ul>'+s.list.map(x=>'<li>'+escapeHtml(x)+'</li>').join('')+'</ul>':'')).join('')}
$("generatorForm").addEventListener("submit",e=>{
 e.preventDefault();
 const btn=$("generatorForm").querySelector('button[type="submit"]');
 const original=btn.textContent;
 btn.disabled=true;btn.textContent="Building your training package…";
 try{
  const d={programme:$("programme").value,course:$("courseTitle").value.trim(),duration:$("duration").value.trim(),level:$("level").value,audience:$("audience").value.trim(),resourceType:$("resourceType").value,language:$("language").value,trainer:$("trainer").value.trim(),topics:$("topics").value.trim()};
  if(!d.course)throw new Error("Please enter a course title.");
  if(d.topics)d.course+=". Focus: "+d.topics;
  const doc=makeContent(d);
  doc.title=d.course;doc.createdAt=new Date().toISOString();
  if(!doc.sections||!doc.sections.length)throw new Error("The training package could not be assembled. Please try again.");
  renderDoc(doc);
  $("previewTitle").textContent="Training package ready";
 }catch(err){
  console.error("NPYDF generator error:",err);
  $("preview").className="empty-preview";
  $("preview").innerHTML='<div>⚠️</div><b>Could not generate the training package</b><span>'+escapeHtml(err&&err.message?err.message:"Unexpected error. Please refresh and try again.")+'</span>';
  $("previewActions").classList.add("hidden");
 }finally{btn.disabled=false;btn.textContent=original}
});
function pdf(){
 if(!currentDoc)return;
 if(!window.jspdf||!window.jspdf.jsPDF){alert("PDF service is not available. Please check your internet connection and try again.");return}
 const {jsPDF}=window.jspdf;
 const doc=new jsPDF({orientation:"portrait",unit:"mm",format:"a4"});
 const pageW=210,pageH=297,left=18,right=18,contentW=pageW-left-right;
 const green=[10,92,46],gold=[245,197,24],ink=[35,45,38],muted=[105,116,108];
 const meta=currentDoc.meta||{};
 const safe=(v)=>String(v??"").replace(/\s+/g," ").trim();
 const title=safe(currentDoc.title)||"NPYDF Training Resource";
 const programme=safe(currentDoc.programme);
 const resource=safe(meta.resourceType)||"Training resource";
 const date=new Date().toLocaleDateString("en-ZM",{year:"numeric",month:"long",day:"numeric"});
 doc.setProperties({title:title,subject:resource+" - "+programme,author:"National Pride for Youth Development Foundation",creator:"NPYDF Training Studio"});
 // Professional cover page
 doc.setFillColor(...green);doc.rect(0,0,pageW,88,"F");
 doc.setFillColor(...gold);doc.rect(0,88,pageW,3,"F");
 doc.setTextColor(255,255,255);doc.setFont("helvetica","bold");doc.setFontSize(11);
 doc.text("NATIONAL PRIDE FOR YOUTH DEVELOPMENT FOUNDATION",left,25);
 doc.setFontSize(22);doc.text("NPYDF TRAINING STUDIO",left,42);
 doc.setFont("helvetica","normal");doc.setFontSize(10);
 doc.text("BUILDING A PRIDE OF EMPOWERED YOUTHS",left,54);
 doc.setTextColor(...green);doc.setFont("helvetica","bold");doc.setFontSize(21);
 const titleLines=doc.splitTextToSize(title,contentW);
 doc.text(titleLines,left,119);
 let cy=119+titleLines.length*10+8;
 doc.setFont("helvetica","bold");doc.setFontSize(12);doc.text(resource.toUpperCase(),left,cy);cy+=13;
 doc.setDrawColor(...gold);doc.setLineWidth(1);doc.line(left,cy,left+45,cy);cy+=12;
 doc.setFont("helvetica","normal");doc.setFontSize(11);doc.setTextColor(...ink);
 [["Programme",programme],["Duration",safe(meta.duration)],["Level",safe(meta.level)],["Target participants",safe(meta.audience)],["Training language",safe(meta.language)],["Prepared by",safe(meta.trainer)]].forEach(([k,v])=>{
   if(v){doc.setFont("helvetica","bold");doc.text(k+":",left,cy);doc.setFont("helvetica","normal");const lines=doc.splitTextToSize(v,contentW-43);doc.text(lines,left+43,cy);cy+=Math.max(7,lines.length*5.5)}
 });
 doc.setTextColor(...muted);doc.setFontSize(9);doc.text("Chipata, Zambia",left,270);doc.text("Generated "+date,left,277);
 // Content pages
 doc.addPage();let y=22;
 const addPageHeader=()=>{doc.setFillColor(...green);doc.rect(0,0,pageW,12,"F");doc.setTextColor(255,255,255);doc.setFont("helvetica","bold");doc.setFontSize(8);doc.text("NPYDF TRAINING STUDIO",left,8);doc.setTextColor(...ink);y=23};
 const ensure=(height)=>{if(y+height>278){doc.addPage();addPageHeader()}};
 addPageHeader();
 (Array.isArray(currentDoc.sections)?currentDoc.sections:[]).forEach(section=>{
   const heading=safe(section.h);
   const paragraph=safe(section.p);
   const items=Array.isArray(section.list)?section.list:[];
   const headingLines=doc.splitTextToSize(heading,contentW);
   ensure(headingLines.length*7+10);
   doc.setFont("helvetica","bold");doc.setFontSize(13);doc.setTextColor(...green);
   doc.text(headingLines,left,y);y+=headingLines.length*6.5+3;
   if(paragraph){
     doc.setFont("helvetica","normal");doc.setFontSize(10);doc.setTextColor(...ink);
     const lines=doc.splitTextToSize(paragraph,contentW);
     lines.forEach(line=>{ensure(5.4);doc.text(line,left,y);y+=5.2});
     y+=3;
   }
   items.forEach(item=>{
     const lines=doc.splitTextToSize("- "+safe(item),contentW-4);
     lines.forEach((line,index)=>{ensure(5.4);doc.setFont("helvetica","normal");doc.setFontSize(10);doc.setTextColor(...ink);doc.text(line,left+(index?4:0),y);y+=5.2});
     y+=1.2;
   });
   y+=5;
 });
 // Consistent footer and page numbers on all content pages
 const total=doc.getNumberOfPages();
 for(let p=2;p<=total;p++){
   doc.setPage(p);doc.setDrawColor(220,226,221);doc.line(left,284,pageW-right,284);
   doc.setFont("helvetica","normal");doc.setFontSize(8);doc.setTextColor(...muted);
   doc.text("NPYDF | Chipata, Zambia",left,290);
   doc.text("Page "+(p-1)+" of "+(total-1),pageW-right,290,{align:"right"});
 }
 const filename=title.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"npydf-training-resource";
 doc.save(filename+".pdf");
}$("downloadPdf").onclick=pdf;$("printDocument").onclick=()=>window.print();$("saveDocument").onclick=async()=>{if(!currentDoc)return;const saved={...currentDoc,id:Date.now().toString()};try{if(db&&currentUser){await db.collection("users").doc(currentUser.uid).collection("trainingDocuments").doc(saved.id).set(saved)}else{docs.push(saved);localStorage.setItem("npydfTrainingDocs",JSON.stringify(docs))}$("docCount").textContent=docs.length+(currentUser&&db?1:0);alert("Document saved to your library.") ;loadDocuments()}catch(e){alert("Could not save: "+e.message)}};
async function loadDocuments(){try{let records;if(db&&currentUser){const snap=await db.collection("users").doc(currentUser.uid).collection("trainingDocuments").orderBy("createdAt","desc").get();records=snap.docs.map(x=>x.data())}else records=JSON.parse(localStorage.getItem("npydfTrainingDocs")||"[]");docs=records.filter(x=>x.recordType!=="note");notes=records.filter(x=>x.recordType==="note")}catch(e){docs=[];notes=[]} $("docCount").textContent=docs.length;renderLibrary();if(!$("view-learnerNotebook").classList.contains("hidden"))renderNotes("learner");if(!$("view-trainerNotes").classList.contains("hidden"))renderNotes("trainer")}
function renderLibrary(){const host=$("libraryList");if(!docs.length){host.innerHTML='<div class="empty-preview"><div>▣</div><b>No documents saved yet</b><span>Generate a training resource and save it here.</span></div>';return}host.innerHTML=docs.map((d,i)=>'<div class="document-row"><div class="doc-icon">📄</div><div><b>'+escapeHtml(d.title)+'</b><span>'+escapeHtml(d.programme)+' · '+new Date(d.createdAt).toLocaleDateString()+'</span></div><button data-open="'+i+'">Open</button></div>').join("");host.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>{renderDoc(docs[Number(b.dataset.open)]);showView("generator")})}

function renderNotes(type){const host=$(type==="learner"?"learnerNotesList":"trainerNotesList");const items=notes.filter(n=>n.noteType===type).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));if(!items.length){host.innerHTML='<div class="notes-empty">No notes saved yet. Add your first note using the form.</div>';return}host.innerHTML=items.map(n=>'<article class="note-card"><div class="note-card-top"><div><h3>'+escapeHtml(n.title)+'</h3><span>'+escapeHtml(n.course||"General")+' · '+new Date(n.createdAt).toLocaleDateString()+'</span></div><div class="note-card-actions"><button type="button" data-edit-note="'+escapeHtml(n.id)+'">Edit</button><button type="button" data-delete-note="'+escapeHtml(n.id)+'">Delete</button></div></div><p>'+escapeHtml(n.body).replace(/\n/g,"<br>")+'</p></article>').join("");host.querySelectorAll("[data-edit-note]").forEach(b=>b.onclick=()=>editNote(type,b.dataset.editNote));host.querySelectorAll("[data-delete-note]").forEach(b=>b.onclick=()=>deleteNote(b.dataset.deleteNote))}
function editNote(type,id){const n=notes.find(x=>x.id===id);if(!n)return;const prefix=type==="learner"?"learner":"trainer";$(prefix+"NoteId").value=n.id;$(prefix+"NoteTitle").value=n.title;$(prefix+"NoteCourse").value=n.course||"";$(prefix+"NoteBody").value=n.body;$(prefix+"NoteTitle").focus();window.scrollTo({top:0,behavior:"smooth"})}
function clearNoteForm(type){const prefix=type==="learner"?"learner":"trainer";$(prefix+"NoteForm").reset();$(prefix+"NoteId").value=""}
async function saveNote(type,e){e.preventDefault();const prefix=type==="learner"?"learner":"trainer";const id=$(prefix+"NoteId").value||Date.now().toString();const old=notes.find(n=>n.id===id);const note={id,recordType:"note",noteType:type,title:$(prefix+"NoteTitle").value.trim(),course:$(prefix+"NoteCourse").value.trim(),body:$(prefix+"NoteBody").value.trim(),createdAt:old?old.createdAt:Date.now(),updatedAt:Date.now()};try{if(db&&currentUser){await db.collection("users").doc(currentUser.uid).collection("trainingDocuments").doc(id).set(note)}else{const all=JSON.parse(localStorage.getItem("npydfTrainingDocs")||"[]");const index=all.findIndex(x=>x.id===id);if(index>=0)all[index]=note;else all.push(note);localStorage.setItem("npydfTrainingDocs",JSON.stringify(all))}await loadDocuments();clearNoteForm(type);renderNotes(type);alert("Note saved successfully.")}catch(err){alert("Could not save note: "+err.message)}}
async function deleteNote(id){if(!confirm("Delete this note? This cannot be undone."))return;try{if(db&&currentUser){await db.collection("users").doc(currentUser.uid).collection("trainingDocuments").doc(id).delete()}else{const all=JSON.parse(localStorage.getItem("npydfTrainingDocs")||"[]").filter(x=>x.id!==id);localStorage.setItem("npydfTrainingDocs",JSON.stringify(all))}await loadDocuments()}catch(err){alert("Could not delete note: "+err.message)}}
$("learnerNoteForm").addEventListener("submit",e=>saveNote("learner",e));$("trainerNoteForm").addEventListener("submit",e=>saveNote("trainer",e));$("learnerNoteCancel").onclick=()=>clearNoteForm("learner");$("trainerNoteCancel").onclick=()=>clearNoteForm("trainer");

function showCourseDetails(course){
 const panel=$("courseDetails");
 const descriptions={
  "Pride Pathways":"A practical, work-oriented course designed to strengthen vocational competence, employability and pathways to self-employment.",
  "Pride Lady":"A learner-centred course supporting women's and girls' confidence, economic participation, leadership and practical life skills.",
  "Pride Farms":"A practical course focused on productive, resilient and climate-aware farming practices and agribusiness opportunities.",
  "Innovation Hub":"A hands-on course that builds digital confidence, creativity and responsible use of technology to solve everyday problems.",
  "Pride Works":"A community-focused course that develops participation, leadership, volunteer practice and skills for local development."
 };
 const title=course.title, programme=course.programme;
 const objectives=[
  "Explain the key concepts and importance of "+title+".",
  "Identify the tools, resources and safe practices needed for beginner-level work.",
  "Demonstrate core skills through guided practice and feedback.",
  "Apply learning to a realistic Zambian community or workplace situation.",
  "Prepare a personal action plan for continued learning and application."
 ];
 const skills=["Subject knowledge and practical application","Planning and responsible use of resources","Problem-solving and decision-making","Communication, teamwork and reflection","Setting goals and evaluating progress"];
 const duration=programme==="Pride Pathways"||programme==="Pride Farms"?"5 days (suggested)":programme==="Innovation Hub"?"3–5 days (suggested)":"2–3 days (suggested)";
 panel.innerHTML='<div class="course-detail-head"><div><span class="tag">'+escapeHtml(programme)+'</span><h2>'+escapeHtml(title)+'</h2></div><button class="detail-close" id="closeCourseDetails" aria-label="Close course details">✕</button></div><p>'+escapeHtml(descriptions[programme]||"A practical learning course for NPYDF participants.")+'</p><div class="course-detail-meta"><span><b>Suggested duration</b>'+duration+'</span><span><b>Recommended level</b>Beginner (adaptable)</span><span><b>Delivery approach</b>Facilitated learning and practical activities</span></div><div class="course-detail-columns"><div><h3>Learning objectives</h3><ul>'+objectives.map(x=>'<li>'+escapeHtml(x)+'</li>').join("")+'</ul></div><div><h3>Skills to be developed</h3><ul>'+skills.map(x=>'<li>'+escapeHtml(x)+'</li>').join("")+'</ul></div></div><p class="detail-note">This is a suggested course outline. The trainer should adapt the duration, technical content and assessment to learner needs and any applicable Zambian standards.</p><button class="btn primary" id="createFromDetails">Create training material →</button>';
 panel.classList.remove("hidden");
 $("closeCourseDetails").onclick=()=>panel.classList.add("hidden");
 $("createFromDetails").onclick=()=>{$("courseTitle").value=title;$("programme").value=programme;$("duration").value=duration.replace(" (suggested)","");showView("generator")};
 panel.scrollIntoView({behavior:"smooth",block:"start"});
}
function renderCourses(){const host=$("courseGrid");const query=($("courseSearch").value||"").trim().toLowerCase();const programme=$("programmeFilter").value||"";const filtered=allCourses.filter(c=>(!programme||c.programme===programme)&&(!query||(c.title+" "+c.programme).toLowerCase().includes(query)));$("courseResultCount").textContent="Showing "+filtered.length+" of "+allCourses.length+" courses";if(!filtered.length){host.innerHTML='<div class="course-empty">No courses match your search. Try another keyword or choose All programmes.</div>';$("courseDetails").classList.add("hidden");return}host.innerHTML=filtered.map(c=>'<article class="course-card"><span class="tag">'+escapeHtml(c.programme)+'</span><h3>'+escapeHtml(c.title)+'</h3><p>Explore the course overview, learning objectives, skills and suggested duration.</p><div class="course-card-actions"><button class="btn outline" data-details="'+escapeHtml(c.title)+'" data-programme="'+escapeHtml(c.programme)+'">Course details</button><button class="btn primary" data-course="'+escapeHtml(c.title)+'" data-programme="'+escapeHtml(c.programme)+'">Create material →</button></div></article>').join("");host.querySelectorAll("[data-details]").forEach(b=>b.onclick=()=>showCourseDetails({title:b.dataset.details,programme:b.dataset.programme}));host.querySelectorAll("[data-course]").forEach(b=>b.onclick=()=>{$("courseTitle").value=b.dataset.course;$("programme").value=b.dataset.programme;showView("generator")})}
$("courseSearch").addEventListener("input",renderCourses);$("programmeFilter").addEventListener("change",renderCourses);
renderCourses();
(() => {
'use strict';
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const features = [
 ['CRM & pipelines','tool','JAWSAI911_Pipeline_CRM.html','Contacts, stages and follow-up records.','Configure the client workspace and import approved contacts. Unlimited capacity has not been validated.'],
 ['Website & funnel builder','tool','JAWSAI911_Site_Builder.html','Generate, customize, save and export a website draft.','Publish the reviewed site, connect its domain, and verify intake before delivery. Multi-step funnel automation is not connected.'],
 ['Invoices & sales documents','tool','Sales_Documents.html','Save proposals, estimates, invoices, receipts and orders.','Customize the document and download or print it. Payment collection is separate.'],
 ['Booking calendars & appointments','tool','Demo_Desk.html','Save requests, schedule demos, detect host overlaps and download calendar events.','Paste a meeting link and send the invitation. Public self-booking and calendar sync still need connection.'],
 ['Forms & surveys','tool','JAWSAI911_Form_Builder.html','Create forms and review internal submissions.','Public intake needs a scoped submission endpoint before client deployment.'],
 ['Workflow automation builder','tool','JAWSAI911_Workflow_Builder.html','Save playbooks and create follow-up tasks.','Task planning exists; automatic messaging, triggers and external actions need an execution service.'],
 ['Social planner & scheduler','tool','JAWSAI911_Content_Planner.html','Plan posts and track content status.','Connect social accounts and a publishing service for automatic scheduled delivery.'],
 ['Reputation & review requests','tool','JAWSAI911_Reputation_Manager.html','Prepare review templates and track requests.','Connect a sending provider and verify actual delivery before offering automatic requests.'],
 ['Email & SMS drafts','tool','Sales_Documents.html','Customize saved message templates and open a draft in your own app.','The rep reviews and sends it. This is not automated delivery.'],
 ['Calling & call tracking','tool','JAWSAI911_Call_Tracker.html','Record call outcomes and follow-up activity.','Provider-backed calls, durations, voicemail drops and event tracking need a telephony connection.'],
 ['Industry website templates','tool','JAWSAI911_Site_Builder.html','Choose a niche and personalize a website draft.','Check the client copy, images, forms and hosting before handoff.'],
 ['Shark SuperSite deployment','tool','JAWSAI911_Site_Builder.html','Build and export the site draft.','Hosting, domain and end-to-end lead capture must be configured and tested for each client.'],
 ['Email marketing & automation','gap',null,'No verified sending service in this console.','Connect a provider, sender domain, consent/suppression handling and delivery reporting.'],
 ['Two-way SMS / MMS','gap',null,'No verified two-way messaging integration.','Connect client numbers, inbound webhooks, sending and opt-out handling.'],
 ['Missed-call text back','gap',null,'No verified missed-call trigger and SMS sender.','Connect calling events to a tested, duplicate-safe message workflow.'],
 ['Payments & subscriptions','gap',null,'Invoices record amounts; they do not charge a customer.','Connect a payment processor, checkout, payment webhooks and client billing records.'],
 ['Chat widget','gap',null,'No verified client chat service.','Connect a conversation backend and client routing; test website installation.'],
 ['Conversation AI · chat & SMS','gap',null,'No verified client-ready AI conversation endpoint.','Connect the model, client knowledge, channels, handoff and conversation records.'],
 ['Voice AI · inbound & outbound','gap',null,'No verified voice agent connected to this console.','Connect voice provider, numbers, client instructions, handoff and call records.'],
 ['Agentic AI workflow engine','gap',null,'No verified deployed execution engine for these offers.','Connect the agent runtime, tools, approval boundaries and run history.'],
 ['Multi-LLM orchestration & MCP','gap',null,'No verified orchestration endpoint for client delivery.','Configure provider access, tool permissions, routing and traceable results.'],
 ['Custom AI agent builds','gap',null,'Requires an implemented client-specific agent.','Agree the task, configure client knowledge and integrations, and test the delivered agent.'],
 ['Compliance Lock & starter kit','gap',null,'Packaged deliverables and executable controls have not been verified.','Verify the actual scripts, checkpoints, scorecards and audit workflow before offering delivery.'],
 ['Courses & membership communities','gap',null,'No verified course or community module.','Connect content hosting, member access, enrollment and billing.'],
 ['Mobile operator app','gap',null,'No verified mobile app delivery.','Identify the supported app and test authentication, notifications and client access.'],
 ['Sub-accounts & user provisioning','gap',null,'Team workspaces exist; client tenant provisioning is not verified.','Implement isolated client access, roles and provisioning before selling sub-account limits.'],
 ['API access & webhooks','gap',null,'No verified customer-facing API and webhook product.','Define client-scoped credentials, supported operations and webhook delivery tracking.'],
 ['SaaS mode & usage rebilling','gap',null,'No verified metered billing or reseller provisioning.','Connect usage metering, billing rules and agreed client rates.'],
 ['Partner network & marketplace','gap',null,'No verified marketplace delivery workflow.','Define the actual partner catalog, access and fulfillment process.'],
 ['Migration from GHL / HubSpot / Zoho','gap',null,'No verified migration pipeline.','Map an actual export, validate consent and fields, import, and reconcile counts.'],
 ['Onboarding & support','gap',null,'Staffing, support hours and service commitments need confirmation.','Define ownership and the onboarding process before promising 24/7 support or a dedicated manager.'],
 ['Hosting & SSL','gap',null,'Existing JAWS hosting does not establish hosting for every client.','Provision each client domain, certificate, deployment and operational ownership.'],
 ['Insurance operations expertise','gap',null,'Staff-led consultation, not an automated software module.','Agree the client scope with the responsible team member.']
];
let db, user, leadRows = [], appointments = [], saved = null, editId = crypto.randomUUID(), revision = 0, busy = false;
const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
const message = text => { $('deskMessage').textContent = text; };
const time = value => value ? new Date(value).toLocaleString(undefined,{timeZoneName:'short'}) : 'Time to arrange';
function localInput(value) { if(!value) return ''; const d=new Date(value); return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16); }
function safeMeeting(value) { if(!value) return ''; const u=new URL(value); if(u.protocol!=='https:' || u.username || u.password) throw new Error('Use an HTTPS meeting link without embedded credentials.'); return u.href; }
function renderFeatures() {
 const q=$('featureSearch').value.toLowerCase(), filter=$('featureFilter').value;
 const rows=features.filter(f=>(filter==='all'||f[1]===filter)&&f.join(' ').toLowerCase().includes(q));
 $('featureCount').textContent=rows.length+' of '+features.length+' capabilities';
 $('featureCatalog').innerHTML=rows.map(f=>'<article class="feature-card"><div class="feature-status">'+(f[1]==='tool'?'Existing tool · see delivery requirements':'Integration / setup needed')+'</div><h3>'+esc(f[0])+'</h3><p>'+esc(f[3])+'</p><p><strong>Delivery:</strong> '+esc(f[4])+'</p>'+(f[2]?'<a class="btn" href="'+f[2]+'?client_id='+encodeURIComponent($('deskClient').value)+'&lead_id='+encodeURIComponent($('deskLead').value)+'">Open tool</a>':'')+'</article>').join('');
}
function reset() {
 saved=null;editId=crypto.randomUUID();revision=0;
 $('deskStatus').value='requested';$('deskStart').value='';$('deskDuration').value=30;$('deskMeeting').value='';$('deskNotes').value='';$('deskTopic').value='JAWSAI911 live walkthrough';
 $('deskClient').disabled=false;$('deskLead').disabled=false;$('saveAppointment').disabled=false;
 $('calendarDownload').disabled=true;$('copyInvite').disabled=true;
}
async function loadWorkspace(preferredLead) {
 const client=$('deskClient').value;reset();
 if(!client)return;
 const [l,a]=await Promise.all([db.from('crm_leads').select('id,full_name,company,email,phone').eq('client_id',client).order('full_name'),db.from('hub_demo_appointments').select('*').eq('client_id',client).order('created_at',{ascending:false})]);
 if(l.error||a.error)throw l.error||a.error;
 if(client!==$('deskClient').value)return;
 leadRows=l.data||[];appointments=a.data||[];
 $('deskLead').innerHTML='<option value="">Select a lead</option>'+leadRows.map(l=>'<option value="'+esc(l.id)+'">'+esc(l.company||l.full_name||'Unnamed lead')+'</option>').join('');
 if(leadRows.some(l=>l.id===preferredLead))$('deskLead').value=preferredLead;
 renderQueue();renderFeatures();message('Ready. Appointment records are shared with the approved team.');
}
function openAppointment(a) {
 saved=a;editId=a.id;revision=a.revision;$('deskLead').value=a.lead_id;$('deskTopic').value=a.topic;$('deskStatus').value=a.status;$('deskStart').value=localInput(a.starts_at);$('deskDuration').value=a.duration_minutes;$('deskMeeting').value=a.meeting_url;$('deskNotes').value=a.notes;
 $('deskClient').disabled=true;$('deskLead').disabled=true;$('saveAppointment').disabled=a.host_id!==user.id;
 $('calendarDownload').disabled=!a.starts_at||a.status!=='scheduled';$('copyInvite').disabled=a.status!=='scheduled'||!a.meeting_url;
 message(a.host_id===user.id?'Appointment opened. Changes require Save.':'Viewing another host’s appointment. Only its host can edit it.');renderFeatures();
}
function renderQueue() {
 const rows=appointments.filter(a=>$('queueFilter').value==='all'||['requested','scheduled'].includes(a.status)).sort((a,b)=>(a.starts_at||'9999').localeCompare(b.starts_at||'9999'));
 $('appointmentQueue').replaceChildren();
 if(!rows.length){$('appointmentQueue').textContent='No appointments in this view.';return;}
 rows.forEach(a=>{const lead=leadRows.find(l=>l.id===a.lead_id)||{};const el=document.createElement('article');el.className='appointment-card';el.innerHTML='<strong>'+esc(lead.company||lead.full_name||'Lead')+'</strong><p>'+esc(a.topic)+'<br>'+esc(time(a.starts_at))+'<br>'+esc(a.status.replace('_',' '))+(a.host_id===user.id?' · You are hosting':' · Team host')+'</p>';const b=document.createElement('button');b.className='btn';b.textContent='Open appointment';b.onclick=()=>openAppointment(a);el.append(b);if(a.meeting_url&&a.status==='scheduled'){try{const link=document.createElement('a');link.className='btn';link.href=safeMeeting(a.meeting_url);link.textContent='Open meeting';link.target='_blank';link.rel='noopener noreferrer';el.append(link);}catch{}}$('appointmentQueue').append(el);});
}
async function save(event) {
 event.preventDefault();if(busy)return;
 try {
  const status=$('deskStatus').value,start=$('deskStart').value?new Date($('deskStart').value).toISOString():null;
  if(['scheduled','completed','no_show'].includes(status)&&!start)throw new Error('Enter the appointment date and time.');
  const payload={p_id:editId,p_revision:revision,p_client_id:$('deskClient').value,p_lead_id:$('deskLead').value,p_topic:$('deskTopic').value.trim(),p_status:status,p_starts_at:start,p_duration:Number($('deskDuration').value),p_meeting_url:safeMeeting($('deskMeeting').value.trim()),p_notes:$('deskNotes').value.trim()};
  busy=true; document.querySelectorAll('#appointmentForm input, #appointmentForm select, #appointmentForm textarea, #appointmentForm button, #newAppointment').forEach(el=>el.disabled=true); message('Saving appointment…');
  const result=await db.rpc('hub_save_demo_appointment',payload);if(result.error)throw result.error;
  const row=Array.isArray(result.data)?result.data[0]:result.data;if(!row?.id)throw new Error('No saved record was returned. Your draft is still here.');
  appointments=appointments.filter(a=>a.id!==row.id);appointments.unshift(row);openAppointment(row);renderQueue();
  message('Appointment saved. '+(row.status==='scheduled'?'The lead is marked booked. Send the invitation from your own email app.':'No invitation has been sent.'));
 }catch(e){message('Not saved: '+(e.message||'Please retry.')+' Your entries are still here.');}
 finally{busy=false;document.querySelectorAll('#appointmentForm input, #appointmentForm select, #appointmentForm textarea, #appointmentForm button, #newAppointment').forEach(el=>el.disabled=false);$('deskClient').disabled=!!saved;$('deskLead').disabled=!!saved;$('saveAppointment').disabled=!!saved&&saved.host_id!==user.id;$('calendarDownload').disabled=!saved?.starts_at||saved?.status!=='scheduled';$('copyInvite').disabled=saved?.status!=='scheduled'||!saved?.meeting_url;}
}
function invite() { return 'You’re invited to a live JAWSAI911 walkthrough.\n\nTopic: '+saved.topic+'\nWhen: '+time(saved.starts_at)+'\nDuration: '+saved.duration_minutes+' minutes\nJoin: '+saved.meeting_url+'\n\nWe’ll demonstrate the workflow together on Zoom.'; }
function calendar() {
 const escapeICal=s=>String(s).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
 const stamp=d=>new Date(d).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//JAWSAI911//Demo Desk//EN','BEGIN:VEVENT','UID:'+saved.id+'@jawsai911.com','DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(saved.starts_at),'DTEND:'+stamp(new Date(saved.starts_at).getTime()+saved.duration_minutes*60000),'SUMMARY:'+escapeICal(saved.topic),'DESCRIPTION:'+escapeICal('Live JAWSAI911 walkthrough. '+(saved.meeting_url||'Meeting link to follow.')),'LOCATION:'+escapeICal(saved.meeting_url||'Online'),'END:VEVENT','END:VCALENDAR'];
 // Fold by UTF-8 octet count (RFC 5545); internal notes never leave the console.
 const folded=lines.map(line=>{let out='',part='',bytes=0;for(const c of line){const n=new TextEncoder().encode(c).length;if(bytes+n>74){out+=part+'\r\n';part=' ';bytes=1;}part+=c;bytes+=n;}return out+part;}).join('\r\n')+'\r\n';
 const url=URL.createObjectURL(new Blob([folded],{type:'text/calendar;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='jaws-demo-'+saved.id+'.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
$('deskTimezone').textContent='Times are entered and displayed in '+zone+'. Calendar downloads preserve the exact time across time zones.';
$('appointmentForm').addEventListener('submit',save);
$('newAppointment').onclick=()=>{reset();message('New appointment. Select a lead and save.');};
$('deskClient').onchange=()=>loadWorkspace().catch(e=>message(e.message));
$('deskLead').onchange=renderFeatures;
$('queueFilter').onchange=renderQueue;
$('featureSearch').oninput=renderFeatures;$('featureFilter').onchange=renderFeatures;
$('calendarDownload').onclick=()=>{if(saved?.starts_at&&saved.status==='scheduled')calendar();};
$('copyInvite').onclick=async()=>{try{if(!saved?.meeting_url||saved.status!=='scheduled')return;await navigator.clipboard.writeText(invite());message('Invitation copied. Review and send it from your email app.');}catch{message('Clipboard unavailable. Copy the saved time and meeting link manually.');}};
renderFeatures();
(async()=>{
 // hub-auth loads the shared session asynchronously.
 const deadline=Date.now()+15000;while(!window.JAWSHubReady){if(Date.now()>deadline)throw new Error('Sign-in service did not load. Reload to retry.');await new Promise(r=>setTimeout(r,30));}
 db=await window.JAWSHubReady;const auth=await db.auth.getUser();if(auth.error||!auth.data.user)throw new Error('Sign in to continue.');user=auth.data.user;
 const c=await db.from('clients').select('id,name').order('name');if(c.error)throw c.error;
 $('deskClient').innerHTML=(c.data||[]).map(c=>'<option value="'+esc(c.id)+'">'+esc(c.name)+'</option>').join('');
 if(!c.data?.length){message('Create a workspace and lead in the CRM first.');return;}
 const params=new URLSearchParams(location.search);if(c.data.some(c=>c.id===params.get('client_id')))$('deskClient').value=params.get('client_id');
 await loadWorkspace(params.get('lead_id'));
})().catch(e=>message(e.message||'Unable to connect.'));
})();

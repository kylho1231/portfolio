'use strict';
const programs = [["CAS","College-Assisted Students","SAC lists tuition assistance with work and grade requirements. Confirm the current intake and placement with ISPSO."],["ENTRANCE","Entrance / Academic Scholarship","SAC lists this for the top graduate of a class of at least 40, with certification from the former school's principal."],["DEAN","Dean’s List Scholarship","SAC considers program ranking and grades. Ask whether awardees are identified by the school or must file a request."],["ORG","Student organization incentives","SAC lists tuition incentives for selected leadership roles and performing groups. Confirm whether your role qualifies."],["TES","Tertiary Education Subsidy","SAC facilitates this government subsidy. Check the current agency call and confirm the submission route with ISPSO."],["TDP","Tulong Dunong Program","Look for a new application call. Existing grantees should use their specific batch notice for renewals or payout instructions."],["CSP","CHED Scholarship Program","Confirm the current CHED application window and official submission route before preparing documents."],["PESFA · SSP · CoScho","Other government assistance","SAC lists these programs; verify the current eligibility and requirements for your specific program with ISPSO."],["CARITAS","Caritas Manila Youth Servant Leadership","SAC lists service and grade requirements. Confirm current slots and the official application route."],["AZURIN","Raymundo and Consuelo Azurin Scholarship","SAC says qualifications and slots are announced when available. Ask the office for the current call."]];
const node = (tag, text, cls) => { const el = document.createElement(tag); if(text) el.textContent=text; if(cls)el.className=cls; return el; };
const get = (id) => document.getElementById(id);
const submit=get('submit'), review=get('review'), reset=get('reset');
let selected=null, phase='empty';
function paint(){
  get('chosen').textContent=selected ? selected[1]+' · Sample Student' : 'Choose a program in the directory to start.';
  get('queue').textContent=phase==='submitted' ? '1 sample application awaiting review: '+selected[1] : phase==='reviewed' ? 'Sample review complete. No scholarship was awarded.' : 'No sample applications awaiting review.';
  get('outcome').textContent=phase==='submitted' ? 'Sample submitted for staff review. Nothing was sent to SAC.' : phase==='reviewed' ? 'Sample marked reviewed. Nothing was sent to SAC.' : '';
  submit.disabled=phase!=='chosen';review.disabled=phase!=='submitted';reset.disabled=phase==='empty';
}
for (const program of programs) {
  const [code,name,description]=program;
  const article=node('article',null,'entry');
  article.append(node('p',code,'kicker'),node('h3',name));
  const details=node('details');const summary=node('summary','View requirements');summary.append(node('span',' for '+name,'skip'));details.append(summary);
  const panel=node('div',null,'details');
  const steps=node('ol');
  for(const step of ['Check the official call for this intake.','Confirm the required documents and deadline with ISPSO.','Follow the official submission channel in that call.'])steps.append(node('li',step));
  const button=node('button','Try with sample data','button outline');button.type='button';
  button.onclick=()=>{selected=program;phase='chosen';paint();get('practice').focus();};
  panel.append(node('p',description),steps,button); details.append(panel);article.append(details);get('programs').append(article);
}
submit.onclick=()=>{if(phase==='chosen'){phase='submitted';paint();review.focus();}};
review.onclick=()=>{if(phase==='submitted'){phase='reviewed';paint();reset.focus();}};
reset.onclick=()=>{selected=null;phase='empty';paint();get('directory').querySelector('summary').focus();};
paint();
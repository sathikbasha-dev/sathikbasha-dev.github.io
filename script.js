// Calculate completed professional experience from the earliest role listed in the timeline.
// The timeline gives October 2021 as the start month; using the first day keeps the calculation month-based.
const experienceStartDate = new Date(2021, 9, 1);
function updateExperienceYears() {
  const today = new Date();
  let years = today.getFullYear() - experienceStartDate.getFullYear();
  const anniversaryThisYear = new Date(today.getFullYear(), experienceStartDate.getMonth(), experienceStartDate.getDate());
  if (today < anniversaryThisYear) years--;
  const label = String(Math.max(0, years)) + '+';
  document.querySelectorAll('[data-experience-years]').forEach(node => { node.textContent = label; });
}
updateExperienceYears();
const toggle=document.querySelector('.menu-toggle');const nav=document.querySelector('.nav');toggle?.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));});nav?.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{nav.classList.remove('open');toggle?.setAttribute('aria-expanded','false');}));document.getElementById('year').textContent=new Date().getFullYear();
const roleNode=document.querySelector('.typed-role');const roles=['Java Full Stack Developer','Java Backend Developer','AI Coding & Evaluation'];if(roleNode&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){let ri=0,ci=roles[0].length,del=false;const tick=()=>{const s=roles[ri];if(!del){ci++;roleNode.textContent=s.slice(0,ci);if(ci>=s.length){del=true;setTimeout(tick,1500);return;}}else{ci--;roleNode.textContent=s.slice(0,ci);if(ci<=0){del=false;ri=(ri+1)%roles.length;}}setTimeout(tick,del?38:72);};setTimeout(tick,1600);}
const targets=document.querySelectorAll('.content-section,.stats,.timeline-item,.skill-card,.project-card,.contact-section');targets.forEach((el,i)=>{el.classList.add('reveal');el.style.transitionDelay=((i%4)*70)+'ms';});if('IntersectionObserver'in window&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){const ob=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');ob.unobserve(e.target);}}),{threshold:.12});targets.forEach(el=>ob.observe(el));}else{targets.forEach(el=>el.classList.add('is-visible'));}
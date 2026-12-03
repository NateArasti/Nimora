import { fitCards } from '../lib/fit.js';
import { t } from '../lib/i18n.js';
const escape=(value)=>String(value).replace(/[&<>"']/g,(character)=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));

const data=JSON.parse(document.querySelector('#rules-data').textContent);
const views=new Map(data.views.map((view)=>[view.key,view]));
const templates=new Map([...document.querySelectorAll('[data-rule-view]')].map((template)=>[template.dataset.ruleView,template]));
const host=document.querySelector('[data-rule-content]');
const toc=document.querySelector('[data-rule-toc]');
const pageSelect=document.querySelector('[data-rule-select]');
const sectionSelect=document.querySelector('[data-local-select]');
const languageLink=document.querySelector('[data-language]');
let current=null,observer;
history.scrollRestoration='manual';

function targetFromHash(hash) {
  try { return decodeURIComponent(hash.slice(1)) || data.defaultKey; }
  catch { return ''; }
}
const resolveTarget = (target) => Object.hasOwn(data.aliases,target) ? data.aliases[target] : target;
function viewNodes(view) {
  if (!view.cardAnchor) return [templates.get(view.key).content.cloneNode(true)];
  const example = templates.get(view.parent).content.getElementById(view.cardAnchor);
  const title = document.createElement('h1');
  title.id = view.key;
  title.className = 'rule-asset-title';
  title.textContent = view.cardName;
  const card = example.firstElementChild.cloneNode(true);
  card.classList.add('rule-asset-card');
  card.classList.toggle('is-wide', example.classList.contains('is-wide'));
  const description = example.querySelector(':scope > .character-description')?.cloneNode(true);
  if (!description) return [title, card];
  description.classList.remove('character-description');
  return [title, card, description];
}
function navigate(target,push=false) {
  const view=views.get(data.targets[target]);
  const nextHash=`#${encodeURIComponent(target)}`;
  if(push&&location.hash!==nextHash)history.pushState(null,'',nextHash);
  languageLink.hash=data.anchorMap[target]||data.anchorMap[view.key]||'';
  const changed=current!==view.key;
  if(changed) {
    host.replaceChildren(...viewNodes(view));
    current=view.key;
    document.title=`${view.title} · Nimora`;
    const chapter = view.parent || view.key;
    for(const link of document.querySelectorAll('[data-rule-nav]')) {
      const active=link.dataset.ruleNav===chapter;
      link.classList.toggle('is-active',active);
      if(active)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
    }
    pageSelect.value=chapter;
    toc.innerHTML=view.headings.map((heading)=>`<a href="#${heading.id}" style="--level:${heading.level}">${escape(heading.title)}</a>`).join('');
    toc.closest('aside').hidden=!view.headings.length;
    sectionSelect.innerHTML=`<option value="">${escape(view.title)}</option>`+view.headings.map((heading)=>`<option value="${heading.id}">${escape(heading.title)}</option>`).join('');
    sectionSelect.closest('label').hidden=!view.headings.length;
    const position=data.reading.indexOf(view.key),previous=data.reading[position-1],next=data.reading[position+1];
    document.querySelector('[data-rule-pagination]').innerHTML=position<0?'':`${previous?`<a href="#${previous}"><small>${t('previous',data.locale)}</small>${escape(views.get(previous).title)}</a>`:''}${next?`<a class="pagination-next" href="#${next}"><small>${t('next',data.locale)}</small>${escape(views.get(next).title)}</a>`:''}`;
    observer?.disconnect();
    observer=new IntersectionObserver((entries)=>{for(const entry of entries)if(entry.isIntersecting)for(const link of toc.querySelectorAll('a'))link.toggleAttribute('data-active',decodeURIComponent(link.hash.slice(1))===entry.target.id);},{rootMargin:'-15% 0px -60% 0px'});
    for(const heading of view.headings){const element=document.getElementById(heading.id);if(element)observer.observe(element);}
    toc.parentElement.scrollTop=0;
  }
  requestAnimationFrame(()=>{
    fitCards(host);
    if(target===view.key)scrollTo({top:0,behavior:'instant'});
    else document.getElementById(target)?.scrollIntoView();
    sectionSelect.value=target===view.key?'':target;
  });
}
function navigateHash() {
  const requested=targetFromHash(location.hash);
  if(requested==='main'&&current)return;
  const target=resolveTarget(requested);
  if(!Object.hasOwn(data.targets,target)) { navigate(data.defaultKey); return; }
  if(target!==requested)history.replaceState(null,'',`#${encodeURIComponent(target)}`);
  navigate(target);
}
document.addEventListener('click',(event)=>{
  const link=event.target.closest('a[href]');
  if(!link||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||link.target==='_blank')return;
  const url=new URL(link.href,location.href);
  if(url.origin!==location.origin||url.pathname!==location.pathname||!url.hash)return;
  const target=resolveTarget(targetFromHash(url.hash));
  if(!Object.hasOwn(data.targets,target))return;
  event.preventDefault();navigate(target,true);
});
pageSelect.addEventListener('change',()=>navigate(pageSelect.value,true));
sectionSelect.addEventListener('change',()=>{if(sectionSelect.value)navigate(sectionSelect.value,true);});
addEventListener('hashchange',navigateHash);
navigateHash();
document.fonts.ready.then(()=>{
  fitCards(host);
  const target=targetFromHash(location.hash);
  if(Object.hasOwn(data.targets,target)&&target!==current)document.getElementById(target)?.scrollIntoView();
});

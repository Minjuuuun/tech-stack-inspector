'use strict';
const el=id=>document.getElementById(id);
const {kind,cats,name:monitor}=document.body.dataset;
let actor=kind||'stack',mode=actor;
const tabs=document.querySelectorAll('[data-mode]');
for(const a of document.querySelectorAll('[data-actor]')){
  const url=new URL(inspector[a.dataset.actor]);
  url.searchParams.set('fpr',inspector.affiliateRef);
  a.href=url.href;
}
function normalize(raw){
  if(/^[^/?#]*@|\\|^(?!https?:)[a-z]+:\/\//i.test(raw))return '';
  try{
    const u=new URL(/^https?:\/\//i.test(raw)?raw:'https://'+raw);
    const host=u.hostname.toLowerCase().replace(/\.$/,'').replace(/^www\.(?=.*\.)/,'');
    if(u.username||u.password||host.length>253||!/^([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+([a-z]{2,63}|xn--[a-z0-9-]{1,59})$/.test(host)||/\.(local|internal|localhost|lan|corp|intranet|localdomain|home\.arpa)$/.test(host))return '';
    return host;
  }catch{return '';}
}
function update(){
  const raw=el('domains').value.split(/[\s,;]+/).filter(Boolean);
  const parsed=raw.map(normalize),domains=[...new Set(parsed.filter(Boolean))];
  const error=raw.length>20?'Enter at most 20 domains.':!raw.length?'Enter a domain to begin.':parsed.includes('')?'Check entry '+(parsed.indexOf('')+1)+'. Use a domain or HTTP(S) URL.':'';
  el('limit').textContent=raw.length+' / 20';
  el('clean').textContent=error||domains.join('\n');
  el('copyList').disabled=el('copy').disabled=!!error;
  for(const tab of tabs)tab.setAttribute('aria-pressed',tab.dataset.mode===mode);
  const isStack=actor==='stack',cmd=mode==='curl';
  const data=isStack?{sites:domains,includeDns:false}:{companies:domains,skipPersonalEmails:true};
  if(monitor){
    if(isStack)data.categories=cats.split(',');
    data.monitorName=kind+'-'+monitor;
  }
  el('caption').textContent=isStack?'Tech stack monitor':'Contact enrichment';
  el('copy').textContent=cmd?'Copy cURL':'Copy JSON';
  el('copyList').textContent='Copy list';
  const path=new URL(inspector[actor]).pathname.slice(1).replace('/','~');
  const snippet='curl -sS "https://api.apify.com/v2/acts/'+path+'/run-sync-get-dataset-items" -H "Authorization: Bearer $APIFY_TOKEN" -H "Content-Type: application/json" --data '+String.fromCharCode(39)+JSON.stringify(data)+String.fromCharCode(39);
  el('json').textContent=error?'Waiting for valid domains…':cmd?snippet:JSON.stringify(data,null,2);
}
for(const t of tabs)t.onclick=()=>{mode=t.dataset.mode;if(mode!=='curl')actor=mode;update()};
el('domains').oninput=update;
el('clear').onclick=()=>{el('domains').value='';update();el('domains').focus()};
function wireCopy(button,id){
  const b=el(button),target=el(id);
  let timer;
  b.onclick=async()=>{
    const value=target.textContent;
    clearTimeout(timer);
    try{await navigator.clipboard.writeText(value)}
    catch{
      const range=document.createRange(),s=getSelection();
      range.selectNodeContents(target);s.removeAllRanges();s.addRange(range);
      if(!document.execCommand('copy')){b.textContent='Select & copy';return}
      s.removeAllRanges();
    }
    b.textContent='Copied';
    timer=setTimeout(update,1600);
  };
}
wireCopy('copy','json');wireCopy('copyList','clean');
update();
if(el('query')){
  function filter(){
    let count=0;
    const q=el('query').value.trim().toLowerCase(),type=el('filter').value;
    for(const a of document.querySelectorAll('[data-type]')){
      a.hidden=!!((type&&type!==a.dataset.type)||!a.textContent.toLowerCase().includes(q));
      if(!a.hidden)count++;
    }
    el('count').textContent=count+(count===1?' guide':' guides');
    el('empty').hidden=!!count;
  }
  el('query').oninput=el('filter').onchange=filter;
}

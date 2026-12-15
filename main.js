'use strict';

const el = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const papers = new Map(studies.map(p => [p.id,p]));
const icon = name => '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';
const link = (paper, label) => '<a href="' + paper.url + '" target="_blank" rel="noopener noreferrer">' +
  (label || paper.name) + icon('ext') + '</a>';
const links = ids => ids.map(id => link(papers.get(id))).join('');
const pad = n => String(n).padStart(2,'0');
const topics = {A:'全部', V:'视频生成', L:'潜空间预测', I:'交互式环境', E:'具身仿真', B:'评测研究'};

all('[data-refs]').forEach(box => {
  box.innerHTML = box.dataset.refs.split(',').map(id=>link(papers.get(id),box.dataset.label)).join('');
});

// Small original diagrams show how visual information is represented at each step.
const graphic = content => '<svg class="drawing" aria-hidden="true" viewBox="0 0 120 70">' + content + '</svg>';
function tiles(cols,rows,step,x0,y0,mode) {
  let result='';
  for(let i=0;i<rows;i++) for(let j=0;j<cols;j++){
    const opacity=.22+.73*((17*j+11*i+(i*j*7))%13)/12;
    const x=x0+j*step, y=y0+i*step;
    if(mode==='dot'){
      result+='<circle cx="'+x+'" cy="'+y+'" r="2.8" opacity="'+opacity+'" fill="currentColor" stroke="none"/>';
    } else {
      result+='<rect x="'+x+'" y="'+y+'" width="'+(step-2)+'" height="'+(step-2)+'" rx=".8" opacity="'+opacity+'" fill="currentColor" stroke="none"/>';
    }
  }
  return result;
}
function frame(x,y,move,alpha){
  return '<g transform="translate('+x+' '+y+')" opacity="'+alpha+'"><rect width="62" height="38" rx="3" fill="var(--surface)"/>'+
  '<path d="M1 28h60M15 37l11-15h8l12 15M3 22h56" opacity=".5"/><path d="M30 25v3m0 3v3"/>'+
  '<circle cx="'+move+'" cy="12" r="4" fill="currentColor" stroke="none"/></g>';
}
const frames = frame(12,7,15,.4)+frame(27,16,30,.65)+frame(42,25,47,1);
const brain = '<path d="M20 34 49 11 74 27 53 55 20 34 74 27 101 43 53 55 49 11 101 43" opacity=".73"/>'+
  [[20,34],[49,11],[74,27],[53,55],[101,43]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="4.5" fill="var(--surface)"/>').join('');
const branch = '<path d="M13 35h31q11 0 16-10t16-10h26m-58 20h58M42 35q13 0 18 11t16 11h26"/><circle cx="14" cy="35" r="4" fill="var(--surface)"/><path d="m96 9 7 6-7 6m0 8 7 6-7 6m0 10 7 6-7 6"/>';
const panorama = '<path d="m22 45 29 14 44-20-30-14z" fill="currentColor" fill-opacity=".1"/><path d="m22 45V22l29 13v24m44-20V16L51 35M22 22 65 4l30 12M65 4v21" stroke-dasharray="3 3"/><ellipse cx="60" cy="37" rx="53" ry="13" transform="rotate(-16 60 37)" opacity=".63"/><circle cx="95" cy="39" r="3" fill="currentColor"/>';
const padKeys = '<path d="M10 34h100" opacity=".25"/>' + [[43,5,'M52 20l5-5 5 5'],[43,36,'M52 46l5 5 5-5'],[11,36,'M27 44l-5 5 5 5'],[75,36,'M85 44l5 5-5 5']].map(([x,y,d],i)=>
  '<rect x="'+x+'" y="'+y+'" width="28" height="26" rx="4" fill="'+(i===3?'currentColor':'var(--surface)')+'"/><path d="'+d+'" stroke="'+(i===3?'var(--surface)':'currentColor')+'"/>').join('');
const goal = '<circle cx="60" cy="35" r="27" opacity=".3"/><circle cx="60" cy="35" r="18" opacity=".6"/><circle cx="60" cy="35" r="10"/><path d="m55 35 4 4 7-9M60 1v12m0 44v12M25 35h12m46 0h12"/>';
const memory = '<path d="M30 34C25 8 75 0 89 21l4 7m1-11-1 12-12-2M90 37c1 27-45 32-60 12l-4-8m0 11V40l12 2"/>'+tiles(4,3,8,45,24);
const hand = '<path d="M12 58h98M23 55v-6h29v6m-23-6L19 24q-2-9 6-12L64 7q10 0 13 7l8 12m-43 22L32 25l32-5 8 11m-2 1 19-9 4 8-19 9zM76 40v7l4 3m10-17 7 7-2 5"/><circle cx="26" cy="19" r="4"/><circle cx="67" cy="14" r="3"/><rect x="83" y="45" width="10" height="12" rx="1" fill="currentColor" opacity=".8"/>';
const imageGrid = tiles(8,5,10,21,11);
const dots = tiles(8,5,10,25,15,'dot');
const art = [
  [frames, imageGrid, dots, frame(28,14,49,1)],
  [frames, brain, branch, goal],
  [panorama,padKeys,frames,memory],
  [frame(28,14,18,1),branch,panorama,hand]
];
el('#clips').innerHTML=graphic(frames);
el('#hand').innerHTML=graphic(hand);

// Each period and track has a shared, keyboard-navigable detail panel.
function tabset(kind,data,makeLabel,show){
  const bar=el('#'+kind+'-tabs');
  const panel=el('#'+kind+'-panel');
  let active=0;
  const buttons=data.map((obj,i)=>{
    const b=document.createElement('button');
    b.type='button'; b.id=kind+'-'+i; b.setAttribute('role','tab');
    b.setAttribute('aria-controls',panel.id);
    b.innerHTML=makeLabel(obj,i);
    b.addEventListener('click',()=>choose(i));
    bar.append(b); return b;
  });
  function choose(i){
    active=i;
    buttons.forEach((button,k)=>{
      button.tabIndex=i===k?0:-1;
      button.setAttribute('aria-selected',String(i===k));
    });
    panel.setAttribute('aria-labelledby',buttons[i].id);
    show(data[i],i,panel);
  }
  bar.addEventListener('keydown',event=>{
    const len=buttons.length;
    const keys={ArrowRight:1,ArrowLeft:-1,ArrowDown:1,ArrowUp:-1};
    let next;
    if(event.key==='Home')next=0;
    else if(event.key==='End')next=len-1;
    else if(Object.hasOwn(keys,event.key)) next=(active+len+keys[event.key])%len;
    else return;
    event.preventDefault(); choose(next);
    buttons[next].focus({preventScroll:true});
  });
  choose(0);
}

tabset('period',periods,period=>
  '<span class="period-years mono">'+period.years+'</span><span class="rail"><i></i></span><strong>'+period.label+'</strong>',
  (period,i,panel)=>{
    const examples=period.samples.map(id=>{
      const work=papers.get(id);
      return '<a class="example" target="_blank" rel="noopener noreferrer" href="'+work.url+'"><time>'+work.date.slice(0,4)+'</time><div><strong>'+work.name+'</strong><p>'+work.summary+'</p></div>'+icon('ext')+'</a>';
    }).join('');
    panel.innerHTML='<article class="brief"><div class="era-no mono">阶段 '+pad(i+1)+' / 05</div><h3>'+period.title+'</h3><p>'+period.text+
      '</p><p class="limit"><b>主要难点</b>'+period.limit+'</p></article><div class="examples">'+examples+'</div>';
  });

tabset('track',tracks,(track,i)=>'<span class="mono">'+pad(i+1)+'</span>'+track.name,
  (track,i)=>{
    el('#process').innerHTML=track.nodes.map(([title,sub],j)=>
      '<div class="process-node">'+graphic(art[i][j])+'<h3>'+title+'</h3><p>'+sub+'</p></div>'
    ).join('<span class="flow-arrow">'+icon('arrow')+'</span>');
    el('#explanation').innerHTML='<div><h3>'+track.question+'</h3><p>'+track.example+'</p><div class="refs">'+links(track.refs)+'</div></div>'+
      '<dl><dt>预测目标</dt><dd>'+track.goal+'</dd><dt>技术方法</dt><dd>'+track.method+'</dd><dt>主要局限</dt><dd>'+track.risk+'</dd></dl>';
  });
function direction(){
  el('#period-tabs').setAttribute('aria-orientation',innerWidth<=630?'vertical':'horizontal');
}
direction();
window.addEventListener('resize',direction);

let filter='A',descending=false,openAll=false;
const search=el('#search'), more=el('#more'), limit=8;
const entries=studies.map(paper=>{
  const row=document.createElement('a');
  row.className='publication';
  row.href=paper.url;row.target='_blank';row.rel='noopener noreferrer';
  row.innerHTML='<time>'+paper.date.replace('.', ' / ')+'</time><strong>'+paper.name+'</strong><span>'+paper.summary+'</span>'+icon('ext');
  const terms=[paper.date,paper.name,paper.summary,paper.id,...Array.from(paper.tags,t=>topics[t])].join(' ').toLowerCase();
  return {row,paper,terms};
});
const filters=Object.entries(topics).map(([key,name])=>{
  const b=document.createElement('button');
  b.type='button';b.textContent=name;b.dataset.key=key;
  b.addEventListener('click',()=>{filter=key;openAll=false;updateResults()});
  el('#topics').append(b);
  return b;
});
function updateResults(){
  const words=search.value.trim().toLowerCase().split(/\s+/);
  const list=descending?entries.slice().reverse():entries;
  let count=0;
  for(const {paper,row,terms} of list){
    const match=(filter==='A'||paper.tags.includes(filter))&&words.every(w=>terms.includes(w));
    if(match) count++;
    row.hidden=!match||(!openAll&&count>limit);
  }
  filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.key===filter)));
  el('#count').textContent=count;
  el('#results').replaceChildren(...list.map(item=>item.row));
  el('.no-match').hidden=count!==0;
  el('#order span').textContent=descending?'从晚到早':'从早到晚';
  el('#order svg').classList.toggle('up',descending);
  more.hidden=count<=limit;
  more.setAttribute('aria-expanded',String(openAll));
  more.innerHTML=(openAll?'收起文献':'显示全部 '+count+' 项')+icon('chevron');
}
search.addEventListener('input',()=>{openAll=false;updateResults()});
el('#order').addEventListener('click',()=>{descending=!descending;updateResults()});
more.addEventListener('click',()=>{
  openAll=!openAll;updateResults();
  if(!openAll) el('#library').scrollIntoView();
});
updateResults();

const toggle=el('#toggle'),nav=el('#sections');
function menu(open){
  toggle.setAttribute('aria-expanded',String(open));
  toggle.setAttribute('aria-label',open?'收起导航':'打开导航');
  nav.classList.toggle('visible',open);
}
toggle.addEventListener('click',()=>menu(!nav.classList.contains('visible')));
document.addEventListener('click',event=>{if(!toggle.contains(event.target))menu(false)});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&nav.classList.contains('visible')){menu(false);toggle.focus()}
});
const chapters=all('#sections a').map(a=>[a,el(a.hash)]);
function highlight(){
  let id='';
  for(const [a,section] of chapters)if(section.getBoundingClientRect().top<Math.min(220,innerHeight*.32))id=a.hash;
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-2)id='#library';
  for(const [a] of chapters){
    if(a.hash===id)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll',highlight,{passive:true});
highlight();

// Original perspective illustration. Branches are preset paths, not model output.
(() => {
  const canvas = document.querySelector('#junction');
  const ctx = canvas.getContext('2d');
  const background = document.createElement('canvas');
  const city = background.getContext('2d');
  const width = 800, height = 506;
  const scale = 2;
  for (const surface of [canvas, background]) {
    surface.width = width*scale; surface.height = height*scale;
    surface.getContext('2d').scale(scale, scale);
  }

  // World coordinates use X across the road, Z along the road, H up.
  function project([x,z,h=0]){
    const s = 13/(1+.017*z-.012*h);
    return [400+s*x, 226-s*(.615*z+.81*h)];
  }
  let c = city;
  function shape(points,fill,stroke,weight=1,loop=true){
    c.beginPath();
    for(const [i,point] of points.entries()){
      const [x,y] = project(point);
      if(i===0)c.moveTo(x,y); else c.lineTo(x,y);
    }
    if(loop)c.closePath();
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=weight;c.stroke()}
  }
  const line=(points,color,weight=1)=>shape(points,null,color,weight,false);
  const flat=(x,z,w,d,h,fill,edge,weight)=>shape([[x,z,h],[x+w,z,h],[x+w,z+d,h],[x,z+d,h]],fill,edge,weight);
  function glow([x,y],radius,color){
    const g=c.createRadialGradient(x,y,0,x,y,radius);
    g.addColorStop(0,color);g.addColorStop(1,'transparent');
    c.fillStyle=g;c.fillRect(x-radius,y-radius,radius*2,radius*2);
  }
  function point(xy,r,color) {
    c.fillStyle=color;c.beginPath();c.arc(...xy,r,0,Math.PI*2);c.fill();
  }
  let seed = 7429;
  function rng(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  const pick=a=>a[Math.floor(rng()*a.length)];
  function prism(x,z,w,d,h,top,side,front,edge,base=0){
    const far=x+w,back=z+d;
    const nearX=x<0?far:x;
    shape([[nearX,z,base],[nearX,back,base],[nearX,back,h],[nearX,z,h]],side,edge,.65);
    shape([[x,z,base],[far,z,base],[far,z,h],[x,z,h]],front,edge,.65);
    flat(x,z,w,d,h,top,edge,.7);
  }
  function building(x,z,w,d,h) {
    const inward=x<0?x+w:x;
    const edge='#4674858c';
    prism(x,z,w,d,h,pick(['#172d3c','#193545','#1e394a']),'#122633','#0b1b26',edge);
    flat(x+.34,z+.34,w-.68,d-.68,h+.06,'#102532','#4065768c');
    for(let k=0;k<4;k++){
      const a=x+.65+rng()*(w-2.7), b=z+.8+rng()*(d-2.5);
      prism(a,b,1.4,1,h+.35,'#1e404f','#102737','#0d192c','#37616d',h);
    }
    for(let y=.6;y<h-.6;y+=1.12){
      for(let u=.32;u<w-.6;u+=.79) {
        const bright = rng()>.74;
        const tone=bright?pick(['#5db1c7aa','#ffce8387','#f7c77576','#9bdadebd']):'#2f566570';
        shape([[x+u,z,y],[x+u+.5,z,y],[x+u+.5,z,y+.5],[x+u,z,y+.5]],tone);
      }
      for(let u=.37;u<d-.65;u+=.85){
        const tint=rng()>.68?pick(['#86bbc0b0','#f6b478c2','#82c5dd90']):'#416d8059';
        shape([[inward,z+u,y],[inward,z+u+.58,y],[inward,z+u+.58,y+.52],[inward,z+u,y+.52]],tint);
      }
    }
    for(let k=0;k<=w;k+=1.6)line([[x+k,z,0],[x+k,z,h]],'#5c93b025',.65);
  }
  function tree(x,z,r){
    const [px,py]=project([x,z,1.7]);
    const u=13*r/(1+.017*z);
    point([px+1,py+6],u,'#08181db5');
    for(let i=0;i<42;i++){
      const a=rng()*Math.PI*2, v=Math.sqrt(rng());
      const dx=Math.cos(a)*v, dy=Math.sin(a)*v;
      point([px+dx*u,py+dy*u*.84],u*(.11+.2*rng()),
        dy<-.25?pick(['#31737b','#29575e','#23636c']):pick(['#0c2930','#163f44','#103740']));
    }
  }
  function lamp(x,z){
    const p=project([x,z,2.45]);
    line([[x,z,0],[x,z,2.45]],'#829a9c',1.2);
    glow(project([x,z,.1]),33,'#ffce681e');
    glow(p,13,'#ffa856a6');
    point(p,1.6,'#fff3d0');
  }
  function streetCorner(sign,front) {
    const z=front?-28:7.5;
    const len=front?20.5:75;
    const x=sign<0?-64:7.5;
    const side=(a,b)=>sign<0?-a-b:a;
    flat(x,z,56.5,len,.11,'#1b3540','#417586');
    flat(side(9.6,54),front?z:-z+17.1,54,len-2.1,.17,'#0b1b23','#34606b');
    for(let i=z;i<z+len;i+=1.7)line([[sign*7.55,i,.13],[sign*9.4,i,.13]],'#4f8ba148',.63);
    for(let i=8;i<50;i+=1.7)line([[i*sign,(front?-1:1)*7.55,.13],[i*sign,(front?-1:1)*9.45,.13]],'#58839a44',.65);
    const blocks=front?[-17,-26]:[56,43,32,21,10.6];
    for(const b of blocks){
      for(const [a,w] of [[41,10],[31,8.7],[21.1,8.5],[10.8,8.6]]){
        const h=front?(a<18?2.3:3.5+rng()*4):4+rng()*8;
        const depth=front?6:8.4;
        if(front && a<18 && b===-17 || (!front && a===21.1 && b===10.6 && sign===1)) {
          flat(side(a,w),b,w,depth,.2,'#112f35','#31717a');
          for(let i=0;i<10;i++)tree(sign*(a+.6+rng()*6),b+1+rng()*(depth-1.4),.7+rng()*.5);
        }else building(side(a,w),b,w,depth,h);
      }
    }
    for(let i=11;i<39;i+=4.7){
      if(!front||i<25)tree(sign*9,front?-i:i,.6+rng()*.45);
      tree(i*sign,(front?-1:1)*9,.6+rng()*.4);
    }
    lamp(8.25*sign,front?-8.4:8.4);
    for(const i of [15.2,24.7,33.4]){
      lamp(i*sign,front?-8.25:8.25);
      if(!front||i<20)lamp(8.25*sign,front?-i:i);
    }
  }
  function roads(){
    c.fillStyle='#09161e';c.fillRect(0,0,width,height);
    flat(-7.5,-27,15,120,0,'#19303c');
    flat(-90,-7.5,180,15,0,'#19303c');
    for(let i=-39;i<=38;i+=1.5) {
      line([[i,-24],[i,86]],'#91dcfe0b',.75);
      line([[-65,i],[65,i]],'#91dcfe0b',.75);
    }
    for(let i=0;i<17000;i++)point([rng()*width,rng()*height],rng()*.75,'#addcf421');
    for(let quadrant=0;quadrant<4;quadrant++){
      const rotate=(x,z)=>[[x,z],[z,-x],[-x,-z],[-z,x]][quadrant];
      const rule=(x,z,a,b,color,weight)=>line([rotate(x,z),rotate(a,b)],color,weight);
      const box=(x,z,w,d,colour)=>shape([rotate(x,z),rotate(x+w,z),rotate(x+w,z+d),rotate(x,z+d)],colour);
      for(let x=-6.98;x<6.8;x+=.82) box(x,6.55,.41,1.95,'#afc4c88a');
      for(const x of [-7.25,7.25])rule(x,8,x,68,'#839aa8c9',1.2);
      for(const x of [-.13,.13])rule(x,8.8,x,65,'#e09b54aa',1.35);
      for(const x of [-3.68,3.68]){
        for(let z=10.7;z<65;z+=3.8)box(x,z,.1,1.65,'#d6eaf3a6');
      }
      box(-7,9,6.9,.19,'#bfcbcebd');
      for(const x of [1.9,5.45]) {
        box(x-.09,13,.18,1.8,'#a2bec68d');
        shape([rotate(x-.5,14.6),rotate(x,15.5),rotate(x+.5,14.6)],'#a2bec68d');
      }
    }
    for(const side of [-1,1])streetCorner(side,false);
    for(const side of [-1,1])streetCorner(side,true);
  }

  // A compact vehicle built from projected 3D faces. Heading 0 points along Z.
  function vehicle(x,z,angle,style='now',size=1){
    const sin=Math.sin(angle), cos=Math.cos(angle);
    const move=([u,v,h=0])=>[x+size*(u*cos+v*sin),z+size*(v*cos-u*sin),size*h];
    const ghost=style==='ghost', live=style==='future';
    const edge=ghost?'#a1d9edbd':live?'#b7ffed':'#b6d9e1';
    const paint=ghost?'#45708377':live?'#47e6c0':'#e9f3f9';
    const glass=ghost?'#1c3948bb':live?'#0b5e5b':'#162e3b';
    const trim=ghost?'#365d70':live?'#138775':'#7a9aaa';
    const outline=(w,a,b,h,r=.32)=>[[-w+r,a,h],[w-r,a,h],[w,a+r,h],[w,b-r,h],[w-r,b,h],[-w+r,b,h],[-w,b-r,h],[-w,a+r,h]];
    const poly=(p,f,s,t)=>shape(p.map(move),f,s,t);
    const rect=(x0,z0,w,d,h,f)=>poly([[x0,z0,h],[x0+w,z0,h],[x0+w,z0+d,h],[x0,z0+d,h]],f);
    if(!ghost){
      poly(outline(1.36,-2.75,2.76,0),'#00091390');
      for(const u of [-1.18,1.18])for(const v of [-1.7,1.55])rect(u-.16,v-.5,.32,1,.4,'#020c13');
    }
    const bottom=outline(1.16,-2.5,2.5,.28), rim=outline(1.21,-2.5,2.5,.96);
    poly(bottom,trim,edge,.7);
    for(let i=0;i<8;i++){
      const n=(i+1)%8;
      if((rim[n][0]-rim[i][0])*cos+(rim[n][1]-rim[i][1])*sin>0)poly([bottom[i],bottom[n],rim[n],rim[i]],i===0?glass:trim);
    }
    poly(rim,paint,edge,.95);
    poly(outline(1.07,-1.97,1.61,1.09,.25),glass,edge,.5);
    poly(outline(.86,-1.07,.76,1.59,.19),paint,trim,.65);
    for(const u of [-1,1]){
      if(!ghost){
        const [lx,ly]=project(move([u*.79,-2.5,.8]));
        glow([lx,ly],9*size,live?'#6fffeebb':'#ff553ba8');
        line([move([u*.41,-2.5,.76]),move([u*.94,-2.5,.76])],live?'#c8ffed':'#ff7156',2.8*size);
        line([move([u*.52,2.46,.91]),move([u*.95,2.46,.91])],'#dbffff',2.4*size);
        rect(u*1.2-.16,.4,.32,.31,1.1,trim);
      }
    }
    if(style==='now'){
      rect(-.6,-2.52,1.2,.07,.53,'#839caa');
      rect(-.27,-2.56,.54,.08,.55,'#fff');
    }
  }
  roads();
  for(const [x,z,a] of [[-5.6,28,Math.PI],[5.6,33,0],[-29,-5.5,Math.PI/2],[29,5.5,-Math.PI/2],[-5.5,-24,Math.PI]]){
    c.save();c.globalAlpha=.46;vehicle(x,z,a,'now',.8);c.restore();
  }
  for(const [x,z] of [[-5.6,28],[5.6,33],[3.2,48],[-1.9,40],[-24,6]])glow(project([x,z]),25,'#83e5ff16');
  // Cubic paths connect the same observation to three possible outcomes.
  const routes=[
    [[1.8,-13.2],[1.8,4.9],[-2,1.8],[-22,1.8]],
    [[1.8,-13.2],[1.8,-2],[1.8,10],[1.8,24]],
    [[1.8,-13.2],[1.8,.2],[6,-1.8],[20.5,-1.8]]
  ];
  function pathPoint(route,t){
    const [a,b,d,e]=routes[route],s=1-t;
    return [0,1].map(k=>s**3*a[k]+3*s*s*t*b[k]+3*s*t*t*d[k]+t**3*e[k]);
  }
  function pose(route,t){
    const p=pathPoint(route,t),q=pathPoint(route,t+.0001);
    return [...p,Math.atan2(q[0]-p[0],q[1]-p[1])];
  }
  const path=(route,t)=>Array.from({length:85},(_,k)=>pathPoint(route,t*k/84));
  let labelSize=13;
  function label(coords, text, color, offset, onLeft=false){
    const [x,y]=project(coords);
    const a=onLeft?-1:1;
    c.beginPath();c.moveTo(x+13*a,y+offset*.5);c.lineTo(x+28*a,y+offset);c.lineTo(x+38*a,y+offset);
    c.strokeStyle=color;c.lineWidth=.8;c.stroke();
    c.fillStyle=color;c.font='bold '+labelSize+'px ui-monospace, monospace';
    c.textAlign=onLeft?'right':'left';c.textBaseline='middle';c.fillText(text,x+43*a,y+offset);
  }
  c=ctx;
  c.lineCap='round';c.lineJoin='round';
  const buttons=Array.from(document.querySelectorAll('[data-turn]'));
  const status=document.querySelector('#scene-state');
  let branch=2, start=0, animation=0;
  const motions=matchMedia('(prefers-reduced-motion: reduce)');
  function draw(progress){
    c.drawImage(background,0,0,width,height);
    for(let i=0;i<3;i++){
      if(i===branch) continue;
      c.setLineDash([6,7]);line(path(i,1),'#a3cfe1a8',2.4);c.setLineDash([]);
      vehicle(...pose(i,1),'ghost',.94);
    }
    const trail=path(branch,progress);
    line(path(branch,1),'#5bfff054',3);
    c.save();c.shadowBlur=22;c.shadowColor='#00fbd2';
    line(trail,'#0adebb55',14);
    line(trail,'#32ffd2',4);
    c.restore();
    line(trail,'#d6fff3',1);
    for(const k of [.245,.46,.68,.89]){
      if(k>progress)break;
      const p=project(pathPoint(branch,k));
      point(p,4.2,'#004f4d');point(p,2.6,'#c3fff1');
    }
    const end=pose(branch,progress);
    const xy=project(end);
    glow(xy,57,'#48f6bb66');
    if(progress>.09)vehicle(...end,'future');
    glow(project(routes[0][0]),70,'#69d8ff33');
    vehicle(...pose(1,0),'now',1.13);
    label([1.8,-13.2,1.6],'T + 0 s','#e4f2ff',27,true);
    if(progress===1) label(end.slice(0,2),'T + 3 s','#6dffdb',branch===1?22:-41,branch===2);
  }
  function tick(now){
    const progress=Math.min(1,Math.max(0,(now-start)/1250));
    draw(progress);
    if(progress<1)animation=requestAnimationFrame(tick);
  }
  function select(i,play){
    branch=i;
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===branch)));
    status.textContent='从同一个路口出发，选择'+['左转','直行','右转'][i]+'，高亮显示三秒内的预设路径。';
    cancelAnimationFrame(animation);
    if(play&&!motions.matches){start=performance.now(); tick(start)}
    else draw(1);
  }
  function adjustLabels(){
    labelSize=Math.min(26,Math.max(13,Math.round(11*width/canvas.clientWidth)));
    cancelAnimationFrame(animation);
    draw(1);
  }
  window.addEventListener('resize',adjustLabels);
  adjustLabels();
  buttons.forEach((b,i)=>b.addEventListener('click',()=>select(i,true)));
  select(branch,false);
})();

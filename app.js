/* ============================================================
   峡谷秘境 · 生日闯关   [配置文件在顶部，改这里即可定制]
   ============================================================ */
const CONFIG = {
  password: '1121',                    // 进入口令
  giftWish: 'TO亲爱的卜继宇：\n30大寿快乐呀！\n希望所有的祝福语都在你身上应验。\n人生这么辽阔，除了往高处走，也可以四处走。\n祝愿我们越来越来好，有幸与你相伴，我们向明天走远。', // 贺卡祝福语（首句名称与祝福分两行）
  tftTarget: '坚定之心',                // 目标成装
  tftRecipe: ['armor','fist'],         // 配方：锁子甲 + 拳套（界面不提示，寿星自己知道）
  tftNeed: 3,                          // 需要合成的成装数量
  tftTime: 10                          // 合成限时（秒）
};

/* ---------- 全局工具 ---------- */
const $ = (s,root=document)=>root.querySelector(s);
const $$ = (s,root=document)=>[...root.querySelectorAll(s)];
const TOTAL_STAGES = 7;
let currentStage = 0;

const progressed = new Set([0]);

function buildProgress(){
  const nav = $('#progress'); nav.innerHTML='';
  for(let i=0;i<TOTAL_STAGES;i++){
    if(i>0){const l=document.createElement('span');l.className='prog-line';nav.appendChild(l);}
    const n=document.createElement('span');
    n.className='prog-node'+(i===currentStage?' current':'')+(progressed.has(i)&&i!==currentStage?' done':'');
    n.textContent=i+1; nav.appendChild(n);
  }
}
function goStage(n){
  $$('.screen').forEach(s=>s.classList.remove('active'));
  const map=['screen-gate','screen-verify','screen-puzzle','screen-tft','screen-werewolf','screen-gashapon','screen-candle'];
  $('#'+map[n]).classList.add('active');
  currentStage=n; progressed.add(n); buildProgress();
  window.scrollTo({top:0,behavior:'smooth'});
  if(n===1) buildVerifyGrid();                // 进入验证关才生成九宫格/加载九张图（密码门首屏不预拉）
  if(n===3) startTFT();                       // 进入装备关自动开始计时
  if(n===5 && window.__gashaponReset) window.__gashaponReset(); // 进入扭蛋关重置
  if(n===6) initCandles();                    // 进入终幕蜡烛关（旋转星空蛋糕）初始化
}
$$('[data-next]').forEach(b=>b.addEventListener('click',()=>goStage(+b.dataset.next)));
buildProgress();

/* ---------- 环境背景粒子：蓝白星尘 + 十字星芒 + 呼吸闪烁 ---------- */
(function particles(){
  const c=$('#fx-canvas'),ctx=c.getContext('2d');
  let w,h,pts=[];
  function resize(){w=c.width=innerWidth;h=c.height=innerHeight;}
  resize();addEventListener('resize',resize);
  for(let i=0;i<86;i++)pts.push({x:Math.random()*innerWidth,y:Math.random()*innerHeight,
    r:Math.random()*1.7+.4,s:Math.random()*.4+.1,a:Math.random()*.5+.18,
    big:Math.random()<.16,t:Math.random()*6.28});
  function loop(){
    const now=performance.now();
    ctx.clearRect(0,0,w,h);
    pts.forEach(p=>{
      p.y-=p.s;if(p.y<-5){p.y=h+5;p.x=Math.random()*w;}
      const tw=.55+.45*Math.sin(now/380+p.t);   // 呼吸闪烁
      const alpha=p.a*tw;
      if(p.big){                                 // 十字星芒
        ctx.save();
        ctx.shadowColor='rgba(150,220,255,.9)';ctx.shadowBlur=9;
        ctx.strokeStyle=`rgba(200,240,255,${alpha*.85})`;ctx.lineWidth=.9;
        const g=p.r*3.6;
        ctx.beginPath();
        ctx.moveTo(p.x-g,p.y);ctx.lineTo(p.x+g,p.y);
        ctx.moveTo(p.x,p.y-g);ctx.lineTo(p.x,p.y+g);
        ctx.stroke();
        ctx.restore();
      }
      ctx.save();                                // 星点本体
      ctx.shadowColor=p.big?'rgba(160,225,255,.9)':'transparent';
      ctx.shadowBlur=p.big?10:0;
      ctx.beginPath();ctx.arc(p.x,p.y,p.r*(p.big?1.2:1),0,7);
      ctx.fillStyle=p.big?`rgba(224,246,255,${alpha})`:`rgba(165,215,255,${alpha})`;
      ctx.fill();
      ctx.restore();
    });
    requestAnimationFrame(loop);
  }
  loop();
})();

/* ---------- 密码门主标题：字形星空粒子（真正沿笔画流动的星尘） ---------- */
(function titleStarDust(){
  const wrap=$('#screen-gate .title-fx'), cv=$('#gate-title-fx'), h1=$('#screen-gate .title');
  if(!wrap||!cv||!h1) return;
  const ctx=cv.getContext('2d');
  let parts=[],w=0,h=0,raf=0,first=true,lastW=0,lastH=0;

  function build(){
    const box=wrap.getBoundingClientRect();
    w=cv.width=Math.max(1,Math.round(box.width));
    h=cv.height=Math.max(1,Math.round(box.height));
    lastW=w;lastH=h;
    const cs=getComputedStyle(h1);
    const off=document.createElement('canvas');off.width=w;off.height=h;
    const o=off.getContext('2d');
    o.font=`${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    try{o.letterSpacing=cs.letterSpacing;}catch{}
    o.textAlign='center';o.textBaseline='alphabetic';o.fillStyle='#fff';
    const lh=parseFloat(cs.lineHeight)||parseFloat(cs.fontSize)*1.2;
    const text=h1.textContent.trim();
    const lines=[];let line='';
    for(const ch of text){
      if(o.measureText(line+ch).width>w-4 && line){lines.push(line);line=ch;}
      else line+=ch;
    }
    if(line)lines.push(line);
    const startY=(h-lines.length*lh)/2+lh*.82;
    lines.forEach((ln,i)=>o.fillText(ln,w/2,startY+i*lh));
    const data=o.getImageData(0,0,w,h).data;
    const cand=[],step=3;
    for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step){
      if(data[(y*w+x)*4+3]>110)cand.push([x,y]);
    }
    const stride=Math.max(1,Math.ceil(cand.length/1400));
    parts=[];
    for(let i=0;i<cand.length;i+=stride){
      const [tx,ty]=cand[i];
      parts.push({tx,ty,
        x:first?Math.random()*w:tx, y:first?Math.random()*h:ty,
        r:Math.random()*1.1+.55, a:Math.random()*.55+.35,
        big:Math.random()<.09, phase:Math.random()*6.28});
    }
    first=false;
  }
  function loop(){
    if(wrap.offsetParent){                       // 仅密码门可见时绘制
      const now=performance.now();
      ctx.clearRect(0,0,w,h);
      for(const p of parts){
        p.x+=(p.tx-p.x)*.055; p.y+=(p.ty-p.y)*.055;
        const dx=p.x+Math.sin(now/900+p.phase)*1.1;
        const dy=p.y+Math.cos(now/1050+p.phase)*1.1;
        const al=p.a*(.55+.45*Math.sin(now/480+p.phase));
        if(p.big){
          ctx.save();
          ctx.shadowColor='rgba(150,225,255,.9)';ctx.shadowBlur=7;
          ctx.strokeStyle=`rgba(215,245,255,${al*.85})`;ctx.lineWidth=.8;
          const g=p.r*3.6;
          ctx.beginPath();
          ctx.moveTo(dx-g,dy);ctx.lineTo(dx+g,dy);
          ctx.moveTo(dx,dy-g);ctx.lineTo(dx,dy+g);
          ctx.stroke();ctx.restore();
        }
        ctx.save();
        ctx.shadowColor='rgba(140,220,255,.9)';ctx.shadowBlur=p.big?6:3;
        ctx.beginPath();ctx.arc(dx,dy,p.r,0,7);
        ctx.fillStyle=`rgba(230,248,255,${al})`;ctx.fill();ctx.restore();
      }
    }
    raf=requestAnimationFrame(loop);
  }
  build();
  try{
    new ResizeObserver(()=>{
      const b=wrap.getBoundingClientRect();
      if(Math.round(b.width)===lastW&&Math.round(b.height)===lastH)return;
      cancelAnimationFrame(raf);build();loop();
    }).observe(wrap);
  }catch(e){}
  loop();
})();

/* ============ 关卡0：密码门 ============ */
const pwInput=$('#password-input'),pwBtn=$('#password-submit'),gateHint=$('#gate-hint');
function tryPassword(){
  if(pwInput.value.trim()===CONFIG.password){
    $('#screen-gate').classList.remove('shake');
    setTimeout(()=>goStage(1),120);
  }else{
    gateHint.classList.add('show');
    const card=$('.gate-card');card.classList.remove('shake');void card.offsetWidth;card.classList.add('shake');
    pwInput.select();
  }
}
pwBtn.addEventListener('click',tryPassword);
pwInput.addEventListener('keydown',e=>{if(e.key==='Enter')tryPassword();});

/* ============ 关卡1：真人验证（九宫格挑出寿星本人） ============ */
const verifyBtn=$('#verify-btn'),verifyGrid=$('#verify-grid'),verifyTip=$('#verify-tip'),
      reveal=$('#reveal-layer'),verifyNext=$('#verify-next');
const VERIFY_ANSWER=[6,7,8];          // 寿星本人的 3 张照片（其余是猫/玩偶/插画）
const VERIFY_TOTAL=9;
const picked=new Set();
let verifyGridBuilt=false;
function buildVerifyGrid(){
  if(verifyGridBuilt)return;          // 只构建一次，避免重复加载
  verifyGridBuilt=true;
  // 打乱顺序，避免答案位置固定
  const order=Array.from({length:VERIFY_TOTAL},(_,i)=>i+1);
  for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
  order.forEach(n=>{
    const cell=document.createElement('button');
    cell.className='verify-cell';cell.type='button';cell.dataset.n=n;
    cell.setAttribute('aria-label','照片 '+n);
    cell.innerHTML=`<img src="assets/verify-${n}.jpg" alt="候选照片" /><span class="cell-check">✓</span>`;
    cell.addEventListener('click',()=>{
      if(reveal.classList.contains('show'))return;
      if(picked.has(n)){picked.delete(n);cell.classList.remove('picked');}
      else{picked.add(n);cell.classList.add('picked');}
      verifyTip.textContent=`已选 ${picked.size} 张 · 把寿星本人都找出来`;
      verifyTip.classList.remove('warn');
    });
    verifyGrid.appendChild(cell);
  });
}
verifyBtn.addEventListener('click',()=>{
  const ok=picked.size===VERIFY_ANSWER.length && VERIFY_ANSWER.every(n=>picked.has(n));
  if(!ok){
    verifyTip.textContent='咦，还没找全呢～再看看哪些是猫猫和玩偶';
    verifyTip.classList.add('warn');
    verifyGrid.classList.remove('shake');void verifyGrid.offsetWidth;verifyGrid.classList.add('shake');
    return;
  }
  verifyBtn.disabled=true;verifyBtn.textContent='确认过眼神…';
  verifyGrid.classList.add('locked');
  setTimeout(()=>{
    reveal.classList.add('show');reveal.setAttribute('aria-hidden','false');
    verifyBtn.classList.add('hidden');verifyNext.classList.remove('hidden');
    verifyTip.textContent='就是你啦，一点都没认错 ✦';verifyTip.classList.remove('warn');
    burstConfetti();
  },600);
});
verifyNext.addEventListener('click',()=>goStage(2));

/* ============ 关卡2：不规则九宫格拼图 ============ */
(function initPuzzle(){
  const board=$('#puzzle-board'),status=$('#puzzle-status'),success=$('#puzzle-success');
  const SRC='assets/couple.jpg',COLS=3,SIZE=120;
  const BLEED=18, FULL=SIZE+BLEED*2; // 碎片盒 156px，含 18px 出血让咬合凸起有画面
  // 源图按 cover 等比铺满 360×360 棋盘，竖图/横图都不变形（居中裁切）
  const BOARD=COLS*SIZE;
  let bgSize='360px 360px',bgOffsetX=0,bgOffsetY=0;
  const srcImg=new Image();
  srcImg.onload=()=>{
    const scale=Math.max(BOARD/srcImg.naturalWidth,BOARD/srcImg.naturalHeight);
    const w=srcImg.naturalWidth*scale,h=srcImg.naturalHeight*scale;
    bgSize=`${w}px ${h}px`;
    bgOffsetX=(BOARD-w)/2;bgOffsetY=(BOARD-h)/2;
    build();
  };
  srcImg.src=SRC;
  let pieces=[],picked=null,done=false;

  // 相邻边互补的"凹凸"编码：0=平边, +1=凸出, -1=凹进
  // 坐标基于 156px 盒：基础方块 18..138，咬合凸起/凹陷深 15px
  function makeShape(top,right,bottom,left){
    const A=BLEED, B=A+SIZE, T=15;           // 基础方块边界 & 咬合深度
    const P=[A+','+A];
    // 顶边：(A,A)->(B,A)，凸出 y=A-T，凹陷 y=A+T
    if(top===0)P.push(B+','+A);
    else{const v=top>0?A-T:A+T;P.push((A+36)+','+A,(A+48)+','+v,(A+72)+','+v,(A+84)+','+A,B+','+A);}
    // 右边：(B,A)->(B,B)
    if(right===0)P.push(B+','+B);
    else{const v=right>0?B+T:B-T;P.push(B+','+(A+36),v+','+(A+48),v+','+(A+72),B+','+(A+84),B+','+B);}
    // 底边：(B,B)->(A,B)
    if(bottom===0)P.push(A+','+B);
    else{const v=bottom>0?B+T:B-T;P.push((B-36)+','+B,(B-48)+','+v,(B-72)+','+v,(B-84)+','+B,A+','+B);}
    // 左边：(A,B)->(A,A)
    if(left===0){/* 闭合回 A,A */}
    else{const v=left>0?A-T:A+T;P.push(A+','+(B-36),v+','+(B-48),v+','+(B-72),A+','+(B-84),A+','+A);}
    return 'polygon('+P.map(p=>p.split(',').map(v=>(+v).toFixed(1)).join('px ')+'px').join(',')+')';
  }

  function build(){
    board.innerHTML='';pieces=[];picked=null;done=false;
    success.classList.add('hidden');
    // 生成内部咬合边：vEdge[r][c] 是第 r 行、列 c 与 c+1 之间的竖边符号
    // hEdge[r][c] 是第 r 行与 r+1 行之间、列 c 的横边符号
    const sign=()=>Math.random()<.5?1:-1;
    const vEdge=Array.from({length:3},()=>[sign(),sign()]); // 3行 x 2条竖边
    const hEdge=Array.from({length:2},()=>[sign(),sign(),sign()]); // 2条横边 x 3列
    const edges=[];
    for(let r=0;r<3;r++)for(let c=0;c<3;c++){
      const top    = r===0?0:-hEdge[r-1][c];   // 与上方块的下边互补
      const bottom = r===2?0: hEdge[r][c];
      const left   = c===0?0:-vEdge[r][c-1];   // 与左方块右边互补
      const right  = c===2?0: vEdge[r][c];
      edges.push([top,right,bottom,left]);
    }
    const order=[0,1,2,3,4,5,6,7,8].sort(()=>Math.random()-.5); // 打乱
    for(let i=0;i<9;i++){
      const home=order[i]; // 这块碎片"图案"属于 home 位置
      const r=Math.floor(home/3),c=home%3;
      const el=document.createElement('div');
      el.className='puzzle-piece';
      el.style.width=FULL+'px';el.style.height=FULL+'px';
      el.style.backgroundImage=`url(${SRC})`;
      el.style.backgroundSize=bgSize;
      el.style.backgroundPosition=`${BLEED-c*SIZE+bgOffsetX}px ${BLEED-r*SIZE+bgOffsetY}px`;
      el.style.clipPath=makeShape(...edges[home]);
      el.dataset.home=home;el.dataset.slot=i;
      el.dataset.r=Math.floor(i/3);el.dataset.c=i%3;
      place(el,i);
      el.addEventListener('click',()=>onPick(el));
      board.appendChild(el);pieces.push(el);
    }
    updateStatus();
  }
  function place(el,slot){
    el.dataset.slot=slot;
    el.style.left=(slot%3*SIZE-BLEED)+'px';
    el.style.top=(Math.floor(slot/3)*SIZE-BLEED)+'px';
  }
  function onPick(el){
    if(done)return;
    if(picked===null){picked=el;el.classList.add('picked');return;}
    if(picked===el){el.classList.remove('picked');picked=null;return;}
    const a=picked,b=el;
    const sa=+a.dataset.slot,sb=+b.dataset.slot;
    place(a,sb);place(b,sa);
    a.classList.remove('picked');b.classList.remove('picked');picked=null;
    updateStatus();
  }
  function updateStatus(){
    let ok=0;
    pieces.forEach(el=>{const good=+el.dataset.home===+el.dataset.slot;el.classList.toggle('correct',good);if(good)ok++;});
    status.textContent=`已归位 ${ok} / 9`;
    if(ok===9){
      done=true;
      setTimeout(()=>{success.classList.remove('hidden');burstConfetti();},400);
    }
  }
  build();
  // 关卡重进时可重玩：暴露重置
  window.__puzzleReset=build;
})();

/* ============ 关卡3：云顶之弈 · 装备拼拼乐 ============ */
(function initTFT(){
  const pool=$('#tft-pool'),timerNum=$('#tft-timer-num'),timerFill=$('#tft-timer-fill'),
        result=$('#tft-result'),resultTitle=$('#tft-result-title'),resultDesc=$('#tft-result-desc'),
        countEl=$('#tft-count'),craftSlots=$('#tft-craft-slots');

  const ITEM={
    armor:{img:'assets/armor-icon.png',cls:'armor',name:'锁子甲'},
    fist:{img:'assets/fist.png',cls:'fist',name:'拳套'},
    sword:{img:'assets/sword.webp',cls:'sword',name:'暴风大剑'},
    bow:{img:'assets/bow.webp',cls:'bow',name:'反曲之弓'},
    rod:{img:'assets/rod.webp',cls:'rod',name:'无用大棒'},
    cloak:{img:'assets/cloak.jpg',cls:'cloak',name:'负极斗篷'},
    belt:{img:'assets/belt.webp',cls:'belt',name:'巨人腰带'}
  };
  const iconHTML=(type,extra='')=>`<img class="item-img ${extra}" src="${ITEM[type].img}" alt="${ITEM[type].name}" />`;
  let selected=[],made=0,timer=null,timeLeft=0,running=false;

  function buildPool(){
    pool.innerHTML='';
    // 配方所需材料 × 需要数量 + 真实装备干扰项（共 15 个基础装备）
    const list=[];
    for(let m=0;m<CONFIG.tftNeed;m++)CONFIG.tftRecipe.forEach(t=>list.push(t));
    ['bow','rod','cloak','belt','sword','cloak','bow','belt','rod'].forEach(t=>list.push(t)); // 9 个干扰，凑满 15
    list.sort(()=>Math.random()-.5);
    list.forEach((type,idx)=>{
      const d=document.createElement('div');
      d.className='pool-item';d.dataset.type=type;d.dataset.idx=idx;
      const meta=ITEM[type];
      d.innerHTML=`<div class="item-icon ${meta.cls}">${iconHTML(type)}</div><div class="item-label">${meta.name}</div>`;
      d.addEventListener('click',()=>onPickItem(d));
      pool.appendChild(d);
    });
  }
  function onPickItem(el){
    if(!running||el.classList.contains('used')||el.classList.contains('selected'))return;
    selected.push(el);el.classList.add('selected');
    if(selected.length===2){
      const [a,b]=selected;
      const ok = a.dataset.type===CONFIG.tftRecipe[0] && b.dataset.type===CONFIG.tftRecipe[1]
              || a.dataset.type===CONFIG.tftRecipe[1] && b.dataset.type===CONFIG.tftRecipe[0];
      if(ok){
        a.classList.add('used');b.classList.add('used');
        a.classList.remove('selected');b.classList.remove('selected');
        made++;countEl.textContent=made;
        renderCrafted();
        if(made>=CONFIG.tftNeed){finish(true);}
      }else{
        setTimeout(()=>{a.classList.remove('selected');b.classList.remove('selected');},350);
      }
      selected=[];
    }
  }
  function renderCrafted(){
    craftSlots.innerHTML='';
    for(let i=0;i<CONFIG.tftNeed;i++){
      const s=document.createElement('div');
      s.className='craft-slot'+(i<made?' filled':'');
      s.innerHTML=i<made?`<div class="item-icon crafted"><img class="item-img" src="assets/heart.png" alt="${CONFIG.tftTarget}" /></div>`:(i+1);
      craftSlots.appendChild(s);
    }
  }
  function startTFT(){
    result.classList.add('hidden');
    made=0;countEl.textContent='0';selected=[];running=true;
    buildPool();renderCrafted();
    timeLeft=CONFIG.tftTime;timerNum.textContent=timeLeft.toFixed(1);
    timerFill.style.width='100%';timerNum.classList.remove('danger');
    clearInterval(timer);
    const step=0.1;
    timer=setInterval(()=>{
      timeLeft-=step;
      timerNum.textContent=Math.max(0,timeLeft).toFixed(1);
      timerFill.style.width=(timeLeft/CONFIG.tftTime*100)+'%';
      if(timeLeft<=3)timerNum.classList.add('danger');
      if(timeLeft<=0)finish(false);
    },step*1000);
  }
  function finish(win){
    running=false;clearInterval(timer);
    result.classList.remove('hidden');
    if(win){
      resultTitle.textContent='锻造成功！';
      resultDesc.textContent='三件'+CONFIG.tftTarget+'到手，手速惊人！';
      $('#tft-next').classList.remove('hidden');
      $('#tft-retry').classList.add('hidden');
      burstConfetti();
    }else{
      resultTitle.textContent='时间到！';
      resultDesc.textContent='差一点点，再试一次一定能行。';
      $('#tft-next').classList.add('hidden');
      $('#tft-retry').classList.remove('hidden');
    }
  }
  $('#tft-retry').addEventListener('click',startTFT);
  $('#tft-reset').addEventListener('click',startTFT);
  $('#tft-next').addEventListener('click',()=>goStage(4));
  window.startTFT=startTFT;
})();

/* ============ 关卡4：狼人杀猜单词 ============ */
(function initWerewolf(){
  const row=$('#identity-row'),riddleBox=$('#riddle-box'),feedback=$('#guess-feedback'),
        result=$('#werewolf-result'),resultDesc=$('#werewolf-result-desc');
  const PUZZLE={
    werewolf:{name:'狼人',answer:'water',
      riddle:'w 开头的 5 个字母单词，一种真实存在的物体。',
      hints:['每个人都需要。','无色无味。']},
    seer:{name:'预言家',answer:'future',
      riddle:'f 开头的 6 个字母单词，非真实存在的物体。',
      hints:['描述一种时间状态。','未来。']},
    witch:{name:'女巫',answer:'magic',
      riddle:'m 开头的 5 个字母单词，现实世界没有。',
      hints:['巫师和德莱文的共同属性。','现在没有人会用。']}
  };
  let current=null,hintCount=0;
  row.addEventListener('click',e=>{
    const card=e.target.closest('.identity-card');if(!card||row.classList.contains('drawn'))return;
    row.classList.add('drawn');card.classList.add('picked');
    const role=card.dataset.role;current=PUZZLE[role];
    setTimeout(()=>{
      $('#riddle-role').textContent=current.name;
      $('#riddle-text').textContent=current.riddle;
      $('#hint-list').innerHTML='';
      hintCount=0;
      $('#hint-1').disabled=false;$('#hint-2').disabled=true;
      feedback.textContent='';feedback.className='guess-feedback';
      riddleBox.classList.remove('hidden');
    },300);
  });
  function showHint(n){
    if(!current||n>hintCount+1)return;
    const list=$('#hint-list');
    const existing=list.querySelector(`[data-hint="${n}"]`);
    if(existing){
      // 重复点击同一线索：不再追加，给已出现的线索文字做光晕增强
      existing.classList.remove('glow');void existing.offsetWidth;existing.classList.add('glow');
      return;
    }
    hintCount=Math.max(hintCount,n);
    const d=document.createElement('div');d.className='hint-item';d.dataset.hint=n;
    d.innerHTML=`<b>提示 ${n}</b> ${current.hints[n-1]}`;
    list.appendChild(d);
    if(n===1)$('#hint-2').disabled=false;
    if(n===2){$('#hint-1').disabled=true;$('#hint-2').disabled=true;}
  }
  $('#hint-1').addEventListener('click',()=>showHint(1));
  $('#hint-2').addEventListener('click',()=>showHint(2));
  const gi=$('#guess-input');
  function submitGuess(){
    if(!current)return;
    const val=gi.value.trim().toLowerCase();
    if(val===current.answer){
      feedback.textContent='✓ 猜中了！';feedback.className='guess-feedback ok';
      resultDesc.textContent=`答案是 "${current.answer}"，不愧是峡谷最强大脑！`;
      result.classList.remove('hidden');riddleBox.classList.add('hidden');
      burstConfetti();
    }else{
      feedback.textContent='✗ 不对，再想想（或点提示）';feedback.className='guess-feedback no';
    }
  }
  $('#guess-submit').addEventListener('click',submitGuess);
  gi.addEventListener('keydown',e=>{if(e.key==='Enter')submitGuess();});
})();

/* ============ 关卡5：星空扭蛋机（扭 5 次，必中） ============ */
(function initGashapon(){
  const spinBtn=$('#gashapon-spin'),status=$('#gashapon-status'),machine=$('#gashapon-machine'),
        knob=$('#gashapon-knob'),tray=$('#gashapon-tray'),prize=$('#gashapon-prize'),
        giftPop=$('#gift-pop'),giftList=$('#gashapon-list'),glItems=$('#gl-items');
  // 5 次必中券（顺序固定）
  const PRIZES=[
    {icon:'🚬',name:'抽烟2支',desc:'特别想抽的时候可以多抽2支，2支抽完失效哦~',capsule:'🔴',hue:'#ff5b6e'},
    {icon:'🍽️',name:'免洗碗一次',desc:'不想洗碗可以用这个',capsule:'🟢',hue:'#5fd39a'},
    {icon:'🕊️',name:'停止生气券',desc:'哄不好的时候用它我就暂时不生气，仅可用一次哦~',capsule:'🔵',hue:'#5bb8ff'},
    {icon:'📋',name:'复制券',desc:'可随机复制一张',capsule:'🟡',hue:'#ffcf5b'},
    {icon:'🎁',name:'惊喜大礼券',desc:'一份大礼，吹完蜡烛揭晓',capsule:'🟣',hue:'#c08bff',gift:true}
  ];
  let count=0,busy=false;
  // 若元素不在视口内则平滑滚动到视野中心（券面/结束按钮在首屏下方时用）
  function reveal(el){
    requestAnimationFrame(()=>{
      const r=el.getBoundingClientRect();
      if(r.bottom>window.innerHeight-10||r.top<74) el.scrollIntoView({block:'center',behavior:'smooth'});
    });
  }
  // 每次进入重置
  function reset(){
    count=0;busy=false;spinBtn.disabled=false;
    status.textContent='第 0 / 5 次 · 好运正在等你';
    tray.innerHTML='';glItems.innerHTML='';giftList.classList.add('hidden');prize.classList.add('hidden');
    giftPop.classList.add('hidden');machine.classList.remove('shaking');
    knob.classList.remove('turn');
    window.__gashaponCount=0;
  }
  window.__gashaponReset=reset;
  reset();

  function spin(){
    if(busy||count>=PRIZES.length)return;
    busy=true;spinBtn.disabled=true;
    const p=PRIZES[count];
    status.textContent='扭蛋机转动中…';
    machine.classList.add('shaking');knob.classList.add('turn');
    prize.classList.add('hidden');
    giftPop.classList.add('hidden');
    // 扭动约 900ms 后掉出扭蛋、揭晓券面
    setTimeout(()=>{
      machine.classList.remove('shaking');knob.classList.remove('turn');
      count++;window.__gashaponCount=count;
      // 掉落到托盘的扭蛋
      const ball=document.createElement('div');
      ball.className='ga-ball';ball.textContent=p.capsule;
      ball.style.setProperty('--ball-hue',p.hue);
      tray.appendChild(ball);
      requestAnimationFrame(()=>ball.classList.add('landed'));
      // 券面内容
      $('#gp-capsule').textContent=p.capsule;
      $('#gp-icon').textContent=p.icon;
      $('#gp-name').textContent=p.name;
      $('#gp-desc').textContent=p.desc;
      prize.classList.remove('hidden');
      prize.classList.remove('pop');void prize.offsetWidth;prize.classList.add('pop');
      status.textContent=`第 ${count} / 5 次 · ${p.name} 到手！`;
      burstConfetti(60);

      // 每抽一次就把奖品罗列到清单（累积展示 5 份偏爱）
      const li=document.createElement('div');
      li.className='gl-item';
      li.innerHTML=`<span class="gl-ico">${p.icon}</span><span class="gl-name">${p.name}</span><span class="gl-desc">${p.desc}</span>`;
      glItems.appendChild(li);
      giftList.classList.remove('hidden');
      requestAnimationFrame(()=>li.classList.add('in'));

      if(p.gift){
        // 惊喜大礼券：礼物盒由小到大弹出，配文 + 去吹蜡烛按钮（停留等待点击，不自动淡出）
        setTimeout(()=>{
          giftPop.classList.remove('hidden');
          busy=false;
        },450);
      }else{
        busy=false;spinBtn.disabled=false;
        reveal(giftList);
      }
    },900);
  }
  spinBtn.onclick=spin;                 // onclick 覆盖，避免重复进入时叠加
  window.__gashaponSpin=spin;
})();

/* ============ 关卡7（终幕）：许愿旋转星空蛋糕（Canvas 粒子伪 3D） ============ */
let cakeRAF=null;
function initCandles(){
  const canvas=$('#cake-canvas'),ctx=canvas.getContext('2d');
  const blow=$('#blow-btn'),puff=$('#puff'),wish=$('#wish-text'),gift=$('#gift-layer');
  $('#gift-wish').textContent=CONFIG.giftWish; // 贺卡祝福语（吹灭后揭晓）
  blow.disabled=false;blow.classList.remove('hidden');
  wish.classList.add('hidden');gift.classList.add('hidden');
  puff.classList.remove('go');
  if(cakeRAF)cancelAnimationFrame(cakeRAF);

  const W=canvas.width,H=canvas.height;
  let rot=0,t=0,blown=false;
  const embers=[];

  // 星空粒子
  const stars=[];
  for(let i=0;i<150;i++)stars.push({
    x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.7+.3,
    ph:Math.random()*6.283,sp:Math.random()*1.6+.4
  });

  // "30" 星空粒子：离屏画字采样像素，生成金色粒子点阵
  const numParts=[];
  (function buildNumParticles(){
    const oc=document.createElement('canvas');oc.width=180;oc.height=90;
    const octx=oc.getContext('2d');
    octx.fillStyle='#fff';octx.textAlign='center';octx.textBaseline='middle';
    octx.font='bold 84px Georgia,serif';octx.fillText('30',90,46);
    const data=octx.getImageData(0,0,oc.width,oc.height).data;
    const step=2; // 采样密度（更密实）
    for(let y=0;y<oc.height;y+=step){
      for(let x=0;x<oc.width;x+=step){
        if(data[(y*oc.width+x)*4+3]>120){
          numParts.push({
            x:W/2+(x-90)*1.3,   // 放大并居中
            y:146+(y-46)*1.3,
            ph:Math.random()*6.283,
            sp:Math.random()*2+1.2,
            hu:Math.random()
          });
        }
      }
    }
  })();

  // 三层蛋糕：ry=顶面 y，h=层高，rx=半径
  const layers=[
    {ry:252,h:56,rx:158},
    {ry:200,h:48,rx:116},
    {ry:156,h:42,rx:78}
  ];
  layers.forEach(L=>{
    L.parts=[];
    // 侧面竖纹粒子
    const cols=96,rows=11;
    for(let c=0;c<cols;c++){
      const a=c/cols*Math.PI*2;
      for(let r=0;r<rows;r++){
        L.parts.push({a,fy:r/rows,top:false,edge:Math.random()<.25,
          ph:Math.random()*6.283,hu:Math.random()});
      }
    }
    // 顶面同心环粒子
    for(let ring=0;ring<4;ring++){
      const rr=.35+ring*.22,n=Math.round(70*rr);
      for(let i=0;i<n;i++){
        L.parts.push({a:i/n*Math.PI*2,rr,top:true,ph:Math.random()*6.283,hu:Math.random()});
      }
    }
  });

  function frame(){
    t+=.016;rot+=.0055;
    ctx.clearRect(0,0,W,H);

    // 星空
    for(const s of stars){
      const a=.14+.55*(.5+.5*Math.sin(t*s.sp+s.ph));
      ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,7);
      ctx.fillStyle=`rgba(255,228,170,${a})`;ctx.fill();
    }
    // 花体标题
    ctx.save();ctx.textAlign='center';
    ctx.font='italic 42px Georgia,serif';
    ctx.shadowColor='rgba(255,205,110,.85)';ctx.shadowBlur=22;
    ctx.fillStyle='#ffe6a8';ctx.fillText('Happy Birthday!',W/2,54);
    ctx.restore();
    // 底部光晕
    const g=ctx.createRadialGradient(W/2,300,10,W/2,300,180);
    g.addColorStop(0,'rgba(255,200,110,.16)');g.addColorStop(1,'rgba(255,200,110,0)');
    ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(W/2,300,190,42,0,0,7);ctx.fill();

    // 逐层画：按深度排序，背面暗、正面亮 → 伪 3D 旋转
    for(const L of layers){
      const list=[];
      for(const p of L.parts){
        const a=p.a+rot,depth=Math.sin(a);
        let px,py;
        if(p.top){
          const rx=L.rx*p.rr,ry=rx*.32;
          px=W/2+Math.cos(a)*rx;py=L.ry+Math.sin(a)*ry;
        }else{
          px=W/2+Math.cos(a)*L.rx;
          py=L.ry+p.fy*L.h+Math.sin(a)*L.rx*.32;
        }
        list.push({px,py,depth,p});
      }
      list.sort((u,v)=>u.depth-v.depth);
      for(const d of list){
        const bright=(d.depth+1)/2;           // 0 背 ~ 1 前
        const tw=.72+.28*Math.sin(t*2.2+d.p.ph);
        const al=(.12+bright*.8)*tw;
        const sz=(d.p.edge?1.9:1.15)*(.65+bright*.7);
        let col;
        if(d.p.hu<.28)col=`rgba(255,248,220,${al})`;
        else if(d.p.hu<.62)col=`rgba(255,208,124,${al})`;
        else col=`rgba(214,160,84,${al})`;
        ctx.beginPath();ctx.arc(d.px,d.py,sz,0,7);ctx.fillStyle=col;ctx.fill();
      }
    }

    // "30" 星空粒子数字：加金色光晕底 + 亮粒子，吹灭后集体变暗
    ctx.save();
    ctx.shadowColor='rgba(255,190,80,.9)';ctx.shadowBlur=blown?4:16;
    for(const p of numParts){
      const tw=.6+.4*Math.sin(t*p.sp+p.ph);       // 呼吸闪烁
      const al=(blown?.2:.55+.45*tw);             // 吹灭后暗淡
      const jitter=blown?Math.sin(t*4+p.ph)*.8:Math.sin(t*2+p.ph)*.3;
      const sz=(1.3+tw*1.1)*(blown?.85:1);        // 更亮的粒子
      let col;
      if(p.hu<.45)col=`rgba(255,248,215,${al})`;    // 亮金白
      else if(p.hu<.82)col=`rgba(255,212,120,${al})`; // 金
      else col=`rgba(225,158,70,${al})`;           // 暗金
      ctx.beginPath();ctx.arc(p.x+jitter,p.y+jitter*.4,sz,0,7);
      ctx.fillStyle=col;ctx.fill();
    }
    ctx.restore();

    // 火焰（未吹灭时两簇）
    if(!blown){
      const fl=.7+.3*Math.sin(t*9);
      [W/2-20,W/2+20].forEach((fx,i)=>{
        ctx.save();ctx.translate(fx,112);ctx.rotate(Math.sin(t*7+i)*.12);
        const fg=ctx.createRadialGradient(0,4,0,0,4,16*fl);
        fg.addColorStop(0,'rgba(255,255,225,1)');
        fg.addColorStop(.35,'rgba(255,210,90,.95)');
        fg.addColorStop(.7,'rgba(255,130,35,.75)');
        fg.addColorStop(1,'rgba(255,90,20,0)');
        ctx.fillStyle=fg;ctx.beginPath();ctx.ellipse(0,0,7*fl,15*fl,0,0,7);ctx.fill();
        ctx.restore();
      });
      if(Math.random()<.35)embers.push({x:W/2+(Math.random()-.5)*70,y:120,
        vx:(Math.random()-.5)*.6,vy:-(Math.random()*1.2+.5),life:1,r:Math.random()*1.6+.7,ph:Math.random()*6.283});
    }
    // 余烬飘升
    for(let i=embers.length-1;i>=0;i--){
      const e=embers[i];
      e.x+=e.vx+Math.sin(t*3+e.ph)*.4;e.y+=e.vy;e.life-=.012;
      if(e.life<=0){embers.splice(i,1);continue;}
      ctx.beginPath();ctx.arc(e.x,e.y,e.r,0,7);
      ctx.fillStyle=`rgba(255,205,120,${e.life*.8})`;ctx.fill();
    }
    // 底部文字
    ctx.save();ctx.textAlign='center';ctx.font='15px "Microsoft YaHei",sans-serif';
    ctx.fillStyle='rgba(255,225,170,.75)';
    ctx.fillText(blown?'愿望已交给星空，愿它闪闪发光':'蜡烛已经点亮，把愿望交给星空',W/2,412);
    ctx.restore();

    cakeRAF=requestAnimationFrame(frame);
  }
  frame();

  const doBlow=()=>{
    if(blown)return;
    blown=true;blow.disabled=true;
    puff.classList.add('go');
    // 吹灭瞬间迸发金色余烬
    for(let i=0;i<70;i++)embers.push({x:W/2+(Math.random()-.5)*120,y:120+Math.random()*40,
      vx:(Math.random()-.5)*1.6,vy:-(Math.random()*2+.6),life:1,r:Math.random()*2+1,ph:Math.random()*6.283});
    setTimeout(()=>wish.classList.remove('hidden'),700);
    // 吹灭后不弹捧蛋糕照片，直接揭晓礼物贺卡（照片为寿星捧蛋糕）
    setTimeout(()=>{gift.classList.remove('hidden');burstConfetti(220);},1800);
  };
  blow.onclick=doBlow;
  canvas.onclick=doBlow;
}

/* ============ 背景音乐：真实音频循环播放（assets/bgm.m4a） ============ */
(function initBGM(){
  const btn=$('#audio-toggle');if(!btn)return;
  const audio=new Audio('assets/bgm.m4a');
  audio.loop=true;audio.volume=.55;audio.preload='auto';
  let playing=false;
  function setUI(on){
    playing=on;
    btn.classList.toggle('on',on);
    btn.textContent=on?'♫':'♪';
    btn.title=on?'关闭音乐':'开启音乐';
  }
  function play(){
    audio.muted=false; // 解除静音，确保自动播放时用户能听到
    const p=audio.play();
    if(p&&p.then)p.then(()=>setUI(true)).catch(()=>{}); // 被浏览器拦截时静默等待下次交互
  }
  function pause(){audio.pause();}

  btn.addEventListener('click',()=>{
    if(playing){pause();setUI(false);}
    else{play();setUI(true);}
  });

  // 页面打开即尝试自动播放：先静音起播（浏览器允许静音自动播放），再解除静音
  // 这样即使有自动播放限制，音乐也能随页面加载开始，首次交互再兜底确保有声
  audio.muted=true;
  const kick=audio.play();
  if(kick&&kick.then){
    kick.then(()=>{ audio.muted=false; setUI(true); }).catch(()=>{});
  }
  let autoStarted=false;
  const autoStart=()=>{
    if(autoStarted)return;
    autoStarted=true;
    if(!playing)play();else audio.muted=false; // 已静音播放则解除静音
    setUI(true);
    document.removeEventListener('pointerdown',autoStart,true);
    document.removeEventListener('keydown',autoStart,true);
    document.removeEventListener('touchstart',autoStart,true);
  };
  document.addEventListener('pointerdown',autoStart,true);
  document.addEventListener('keydown',autoStart,true);
  document.addEventListener('touchstart',autoStart,true);
  audio.addEventListener('error',()=>{setUI(false);btn.title='音乐加载失败';});
  window.__bgm=audio;
})();

/* ============ 撒花 / 礼花 ============ */
function burstConfetti(count=90){
  const c=$('#confetti-canvas'),ctx=c.getContext('2d');
  c.width=innerWidth;c.height=innerHeight;
  const colors=['#c8aa6e','#f0e6d2','#0bc6e3','#e0556f','#ffd166'];
  const ps=[];
  for(let i=0;i<count;i++)ps.push({
    x:innerWidth*(.3+Math.random()*.4),y:innerHeight*.42,
    vx:(Math.random()-.5)*14,vy:-Math.random()*12-4,
    g:.28+Math.random()*.12,size:5+Math.random()*7,
    rot:Math.random()*7,vr:(Math.random()-.5)*.3,
    color:colors[i%colors.length],life:1
  });
  let frames=0;
  (function loop(){
    ctx.clearRect(0,0,c.width,c.height);
    let alive=false;
    ps.forEach(p=>{
      p.vy+=p.g;p.x+=p.vx;p.y+=p.vy;p.rot+=p.vr;p.life-=.004;
      if(p.y<c.height+30&&p.life>0){
        alive=true;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);
        ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle=p.color;
        ctx.fillRect(-p.size/2,-p.size/2,p.size,p.size*.6);ctx.restore();
      }
    });
    frames++;
    if(alive&&frames<400)requestAnimationFrame(loop);else ctx.clearRect(0,0,c.width,c.height);
  })();
}

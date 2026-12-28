(function(){
var VR=window.VR,G=VR&&VR.game;if(!G)return;
var $=function(id){return document.getElementById(id)},P=VR.P,IN=VR.IN,HOLD=350;
var turn={},look={},timer=null,pressed=false,held=false,cur=null,idx=0,last='';
if(VR.tv)document.body.classList.add('tv');

// Dialogs: native prompt/confirm are unreliable on TV
VR.ask=function(msg,val){
 if(!VR.tv)return Promise.resolve(val===undefined?confirm(msg):prompt(msg,val));
 return new Promise(function(res){var d=document.createElement('div');d.id='tvask';
  var t=document.createElement('div');t.textContent=msg;d.appendChild(t);
  var i=null;if(val!==undefined){i=document.createElement('input');i.value=val;i.maxLength=32;d.appendChild(i)}
  var done=function(v){d.remove();cur=null;res(v)};
  [['OK',function(){done(i?i.value:true)}],['Cancel',function(){done(i?null:false)}]].forEach(function(a){
   var b=document.createElement('button');b.className='btn';b.textContent=a[0];b.onclick=a[1];d.appendChild(b)});
  d.cancel=function(){done(i?null:false)};document.body.appendChild(d)})};

// Menu focus
function root(){return $('tvask')||document.querySelector('.screen.on')}
function items(){var r=root();return r?Array.prototype.filter.call(r.querySelectorAll('button,input,select,.slot'),function(e){return !e.disabled&&e.offsetParent!==null||(!e.disabled&&r.id==='tvask')}):[]}
function mark(e){if(cur&&cur!==e)cur.classList.remove('tvf');cur=e;if(e){e.classList.add('tvf');idx=items().indexOf(e)}}
function sync(){var l=items(),r=root(),name=r?r.id:'';
 if(name!==last){last=name;idx=0;mark(l[0]||null);if(cur)cur.scrollIntoView({block:'nearest'})}
 else if(l.length&&l.indexOf(cur)<0)mark(l[Math.min(Math.max(idx,0),l.length-1)])}
function move(k){var l=items();if(!cur||l.indexOf(cur)<0){mark(l[0]||null);return}
 var a=cur.getBoundingClientRect(),best=null,score=1e9,h=k===37||k===39,s=(k===37||k===38)?-1:1;
 l.forEach(function(e){if(e===cur)return;var b=e.getBoundingClientRect(),dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height/2-a.top-a.height/2,m=(h?dx:dy)*s;
  if(m<4)return;var v=m+Math.abs(h?dy:dx)*3;if(v<score){score=v;best=e}});
 if(best){mark(best);best.scrollIntoView({block:'nearest'})}}
function adjust(k){var e=cur,d=k===37?-1:k===39?1:0;if(!e||!d)return false;
 if(e.tagName==='SELECT'){e.selectedIndex=(e.selectedIndex+d+e.options.length)%e.options.length;e.dispatchEvent(new Event('change'));return true}
 if(e.type==='range'){if(d>0)e.stepUp();else e.stepDown();e.dispatchEvent(new Event('input'));return true}
 return false}
function activate(){var e=cur;if(!e||!e.isConnected)return;
 if(e.tagName==='INPUT'&&e.type!=='checkbox'&&e.type!=='range')e.focus();else if(e.tagName!=='SELECT')e.click();sync()}

// OK: short press = place/use (on release), hold = break/attack
function okDown(){if(pressed||G.state()!=='play')return;pressed=true;held=false;
 timer=setTimeout(function(){if(G.state()!=='play')return;held=true;IN.brk=true;IN.hit=true},HOLD)}
function okUp(){if(!pressed)return;pressed=false;clearTimeout(timer);
 if(held)IN.brk=false;else if(G.state()==='play')IN.put=true;held=false}
function release(){pressed=false;held=false;clearTimeout(timer);turn={};look={};IN.f=IN.b=0;IN.brk=IN.jump=IN.sneak=false}

function back(){var s=G.state(),a=$('tvask');
 if(a){a.cancel();return}
 if(s==='loading')return;
 release();
 if(s==='inv')G.closeInv();
 if(s==='menu')VR.ui.show('main');else G.exitToTitle()}

addEventListener('keydown',function(e){var k=e.keyCode,s=G.state(),a=document.activeElement;
 if(k===461){e.preventDefault();if(a&&a.tagName==='INPUT')a.blur();if(!e.repeat)back();return}
 if(k===404){e.preventDefault();if(!e.repeat){release();if(s==='play')G.openInv();else if(s==='inv')G.closeInv()}return}
 if(a&&a.tagName==='INPUT'&&a.type!=='checkbox'&&a.type!=='range'){if(k===13){a.blur();e.preventDefault()}return}
 if(k!==13&&(k<37||k>40))return;
 if(!VR.tv&&s!=='play')return;
 e.preventDefault();
 if(s==='play'){
  if(k===13){if(!e.repeat)okDown()}
  else if(k===38)IN.f=1;else if(k===40)IN.b=1;
  else turn[k]=true;
  return}
 if(s==='loading')return;
 sync();
 if(k===13){if(!e.repeat)activate()}else if(!adjust(k))move(k)});
addEventListener('keyup',function(e){var k=e.keyCode;
 if(k===13)okUp();else if(k===38)IN.f=0;else if(k===40)IN.b=0;else if(k===37||k===39)delete turn[k]});

// Magic Remote pointer OK arrives as a mouse click
if(VR.tv){
 addEventListener('mousedown',function(e){if($('game').contains(e.target)){e.stopPropagation();e.preventDefault();if(e.button===0)okDown()}},true);
 addEventListener('mouseup',function(e){look={};if(e.button===0&&pressed){e.stopPropagation();okUp()}
  ['Space','ShiftLeft'].forEach(function(c){if(pad[c]){pad[c]=false;dispatchEvent(new KeyboardEvent('keyup',{code:c}))}})},true);
 addEventListener('mouseover',function(e){var t=e.target.closest&&e.target.closest('button,input,select,.slot');if(t&&items().indexOf(t)>=0)mark(t)});
 addEventListener('wheel',function(e){if(G.state()==='inv'){e.preventDefault();P.sel=(P.sel+(e.deltaY>0?1:8))%9;VR.ui.refresh()}},{passive:false});
}
addEventListener('blur',release);
document.addEventListener('visibilitychange',release);

// On-screen controls for actions that have no remote button
var pad={},box=document.createElement('div');box.id='tvpad';document.body.appendChild(box);
[['JUMP / UP','Space'],['DOWN','ShiftLeft'],['LOOK ▲',1],['LOOK ▼',-1],['INVENTORY','inv'],['MENU','menu']].forEach(function(a){
 var b=document.createElement('button');b.textContent=a[0];box.appendChild(b);
 b.onmousedown=function(e){e.preventDefault();var c=a[1];
  if(c===1||c===-1)look[c]=true;else if(c==='inv')G.openInv();else if(c==='menu')G.pause();
  else{pad[c]=true;dispatchEvent(new KeyboardEvent('keydown',{code:c}))}}});

var t0=performance.now();
(function tick(now){requestAnimationFrame(tick);var dt=Math.min(.05,Math.max(0,((now||t0)-t0)/1000));t0=now||t0;
 var s=G.state();box.style.display=VR.tv&&s==='play'?'flex':'none';
 if(s==='play'){
  if(turn[37])P.yaw-=1.9*dt; // Left = rotate right (as specified)
  if(turn[39])P.yaw+=1.9*dt; // Right = rotate left (as specified)
  var p=(look[1]?1:0)-(look[-1]?1:0);if(p)P.pitch=Math.max(-1.55,Math.min(1.55,P.pitch+p*1.4*dt))}
 else{if(pressed||turn[37]||turn[39])release();if(VR.tv||cur)sync()}
})();
})();

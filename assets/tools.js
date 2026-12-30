
/* X Tools logic. Pure functions are exported for Node tests. */
function weightedLength(text){
  if(!text) return 0;
  var urlRe=/https?:\/\/[^\s]+|www\.[^\s]+/gi, total=0, last=0, m;
  function countPlain(s){
    var n=0;
    for(var ch of s){
      var cp=ch.codePointAt(0);
      // Wide ranges per twitter-text config: most CJK, emoji, etc. count 2
      if((cp>=0x1100&&cp<=0x11FF)||(cp>=0x2E80&&cp<=0xA4CF)||(cp>=0xAC00&&cp<=0xD7A3)||
         (cp>=0xF900&&cp<=0xFAFF)||(cp>=0xFE30&&cp<=0xFE6F)||(cp>=0xFF00&&cp<=0xFF60)||
         (cp>=0x1F300&&cp<=0x1FAFF)||(cp>=0x20000&&cp<=0x3FFFD)||cp===0x2764||cp===0x2B50) n+=2;
      else n+=1;
    }
    return n;
  }
  while((m=urlRe.exec(text))!==null){
    total+=countPlain(text.slice(last,m.index))+23;
    last=m.index+m[0].length;
  }
  total+=countPlain(text.slice(last));
  return total;
}
function cleanWord(s){return (s||'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(Boolean);}
function usernameIdeas(name,topic,style,count){
  var a=cleanWord(name), b=cleanWord(topic);
  var first=a[0]||'alex', last=a[1]||'', key=b[0]||'daily';
  var cap=function(s){return s.charAt(0).toUpperCase()+s.slice(1)};
  var pool=[];
  var bases=[first+cap(key),key+cap(first),first+'_'+key,'the'+first+cap(key),first+cap(last||key),
    'its'+cap(first),first+'builds',first+'writes',first+'posts',key+'with'+cap(first),
    first+'.'+key,first+'_'+(last||key),'real'+cap(first),first+'hq',key+'by'+cap(first),
    first+cap(key)+'HQ',first+'daily',first+'notes','hey'+cap(first),first+'online'];
  if(style==='professional') bases=[first+cap(last||key),first+'.'+(last||key),first+cap(key)+'HQ',first+'hq',key+'by'+cap(first),first+'_'+(last||key)];
  if(style==='creator') bases=[first+'builds',first+'writes',first+'posts',first+'notes',first+'daily','hey'+cap(first)];
  bases.forEach(function(x){var u=x.replace(/[^A-Za-z0-9_]/g,'').slice(0,15);if(u.length>=4&&pool.indexOf(u)<0)pool.push(u);});
  var i=1; while(pool.length<(count||12)){var u=(first+key+i).slice(0,15);if(pool.indexOf(u)<0)pool.push(u);i++;}
  return pool.slice(0,count||12);
}
function bioIdeas(role,niche,tone,extra){
  role=(role||'Creator').trim(); niche=(niche||'ideas worth sharing').trim(); extra=(extra||'').trim();
  var t={
    professional:[role+' | Sharing practical insights on '+niche+'.',role+'. Helping people get better at '+niche+', one post at a time.','Working in '+niche+'. Notes, lessons and useful resources.'],
    friendly:['Hi, I am into '+niche+'. Sharing what I learn along the way.',role+' who loves '+niche+'. Here for good conversations.','Making and sharing things about '+niche+'. Say hello.'],
    bold:[role+'. No fluff, just '+niche+'.','Building in public: '+niche+'. Follow the journey.',niche.charAt(0).toUpperCase()+niche.slice(1)+', daily. That is the whole bio.']
  }[tone]||[];
  return t.map(function(b){var s=extra?b+' '+extra:b;return s.length>160?s.slice(0,157).trim()+'...':s;});
}
function hashtagIdeas(topic,count){
  var words=cleanWord(topic); if(!words.length)words=['socialmedia'];
  var cap=function(s){return s.charAt(0).toUpperCase()+s.slice(1)};
  var joined=words.map(cap).join('');
  var pool=['#'+joined,'#'+words.join('')];
  words.forEach(function(w){pool.push('#'+cap(w));});
  ['Tips','Community','Daily','Guide','Ideas','Growth','Online','Life','2026','Trending'].forEach(function(s){pool.push('#'+joined+s);});
  pool.push('#'+words[0]+'Tips','#Learn'+joined,'#'+joined+'Community');
  var out=[];pool.forEach(function(h){if(out.indexOf(h)<0&&h.length>2)out.push(h);});
  return out.slice(0,count||15);
}
function splitThread(text,numbered){
  text=(text||'').trim(); if(!text)return[];
  var limit=function(n,total){return numbered?280-(' '+n+'/'+total).length:280;};
  // first pass estimate total with plain 280
  function pack(limFn){
    var units=text.match(/[^.!?\n]+[.!?]+["']?\s*|\n+|[^.!?\n]+$/g)||[text];
    var posts=[],cur='';
    function push(){if(cur.trim())posts.push(cur.trim());cur='';}
    units.forEach(function(u){
      u=u.trim(); if(!u)return;
      if(weightedLength(u)>limFn(posts.length+1)){
        // split long unit by words
        u.split(/\s+/).forEach(function(w){
          var cand=cur?cur+' '+w:w;
          if(weightedLength(cand)>limFn(posts.length+1)&&cur){push();cur=w;}else cur=cand;
        });
        return;
      }
      var cand=cur?cur+' '+u:u;
      if(weightedLength(cand)>limFn(posts.length+1)&&cur){push();cur=u;}else cur=cand;
    });
    push(); return posts;
  }
  var posts=pack(function(){return 280;});
  if(numbered){
    var total=posts.length;
    posts=pack(function(n){return limit(n,total);});
    total=posts.length;
    posts=posts.map(function(p,i){return p+' '+(i+1)+'/'+total;});
  }
  return posts;
}
if(typeof module!=='undefined'&&module.exports){module.exports={weightedLength,usernameIdeas,bioIdeas,hashtagIdeas,splitThread};}
/* UI wiring */
if(typeof document!=='undefined'){
 document.addEventListener('DOMContentLoaded',function(){
  var $=function(id){return document.getElementById(id)};
  document.querySelectorAll('.copy').forEach(function(){});
  window.copyText=function(btn,txt){navigator.clipboard.writeText(txt).then(function(){btn.textContent='Copied';setTimeout(function(){btn.textContent='Copy'},1400);});};
  function renderList(el,items){el.innerHTML=items.map(function(t){return '<div class="result"><span>'+t.replace(/</g,'&lt;')+'</span><button class="copy" onclick="copyText(this,this.previousElementSibling.textContent)">Copy</button></div>';}).join('');}
  if($('u-go'))$('u-go').onclick=function(){renderList($('u-out'),usernameIdeas($('u-name').value,$('u-topic').value,$('u-style').value,12).map(function(u){return '@'+u;}));};
  if($('b-go'))$('b-go').onclick=function(){renderList($('b-out'),bioIdeas($('b-role').value,$('b-niche').value,$('b-tone').value,$('b-extra').value));};
  if($('h-go'))$('h-go').onclick=function(){var tags=hashtagIdeas($('h-topic').value,15);renderList($('h-out'),[tags.join(' ')].concat(tags));};
  if($('c-text')){var upd=function(){var t=$('c-text').value,w=weightedLength(t);
    $('c-used').textContent=w;$('c-left').textContent=280-w;
    $('c-words').textContent=(t.trim()?t.trim().split(/\s+/).length:0);
    $('c-tags').textContent=(t.match(/#[\w]+/g)||[]).length;
    $('c-mentions').textContent=(t.match(/@[\w]+/g)||[]).length;
    $('c-urls').textContent=(t.match(/https?:\/\/[^\s]+/g)||[]).length;
    var bar=$('c-bar');bar.style.width=Math.min(100,w/280*100)+'%';bar.parentElement.className='meter'+(w>280?' over':'');
    $('c-note').textContent=w>280?'Over the 280 limit by '+(w-280)+' characters.':'Within the 280 character limit.';};
    $('c-text').addEventListener('input',upd);upd();}
  if($('t-go'))$('t-go').onclick=function(){var posts=splitThread($('t-text').value,$('t-num').checked);
    $('t-count').textContent=posts.length?posts.length+' posts':'';
    renderList($('t-out'),posts);};
  var s=$('site-search'); if(s)s.addEventListener('input',function(){var q=s.value.toLowerCase();
    document.querySelectorAll('.toolrow').forEach(function(r){r.style.display=r.textContent.toLowerCase().indexOf(q)>-1?'':'none';});});
 });
}

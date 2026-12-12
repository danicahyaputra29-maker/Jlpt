(function(){
var app=document.getElementById('app'),CFG,BANK={},S={},tick=null;
function $(s){return document.querySelector(s)}
function esc(t){return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function get(u){if(window.JLPT_DATA&&JLPT_DATA[u])return Promise.resolve(JLPT_DATA[u]);return fetch(u,{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.json()})}
function load(files){return Promise.all(files.map(function(f){return BANK[f]?BANK[f]:get('data/'+f).then(function(d){return BANK[f]=d})})).then(function(r){return [].concat.apply([],r)})}
function show(h){app.innerHTML=h}
function setRoute(name){var hash='#'+name;if(location.hash!==hash)history.pushState({route:name},'',hash)}
function openRoute(){var route=location.hash.replace(/^#/,'');if(route==='jft')A.kload();else if(route==='jlpt')A.jlptHome();else if(route==='kotoba')A.kotobaLoad();else A.home()}
function btn(t,a,c){return '<button class="b '+(c||'')+'" data-a="'+a+'">'+t+'</button>'}
function hist(){try{return JSON.parse(localStorage.getItem('jlpt_h')||'[]')}catch(e){return []}}
function fmt(q){var t=esc(q.question);if(q.underlined){var u=esc(q.underlined);t=t.replace(u,'<u>'+u+'</u>')}return t}
function build(sec,all,only){var out=[];sec.m.forEach(function(m){if(only&&m[0]!==only)return;
 shuffle(all.filter(function(q){return q.mondai===m[0]})).slice(0,m[1]).forEach(function(q){out.push({q:q,m:m,o:shuffle([0,1,2,3])})})});return out}
function start(lv,plan,only,full){S={lv:lv,plan:plan,only:only,full:!!full,i:0,done:[]};run()}
function run(){var p=S.plan[S.i];if(p.items)return quiz(p.items,p.sec);
 load(p.sec.files).then(function(all){var it=build(p.sec,all,S.only);if(!it.length){alert('Belum ada soal untuk bagian ini.');return A.jlptHome()}quiz(it,p.sec)})
 .catch(function(){show('<p class="err">Gagal memuat soal. Buka lewat GitHub Pages atau server, bukan file langsung.</p>'+btn('Kembali','home'))})}
function quiz(items,sec){S.items=items;S.sec=sec;var pm=0,h='<main class="jlpt-page jlpt-exam"><div class="bar jlpt-exam-bar"><b>'+esc(sec.name)+'</b><span id="t"></span><button class="x" data-a="exit">✕</button></div>';
 items.forEach(function(it,i){var q=it.q;
  if(it.m[0]!==pm){pm=it.m[0];var T=CFG.types[it.m[2]];h+='<h3>問題'+pm+'　'+T[0]+'</h3><p class="ins">'+T[1]+'</p>'}
  h+='<div class="q"><div class="n">'+(i+1)+'</div>'+(q.passage?'<p class="ps">'+esc(q.passage)+'</p>':'')+'<p class="qt">'+fmt(q)+'</p>';
  it.o.forEach(function(oi,k){h+='<label class="op"><input type="radio" name="q'+i+'" value="'+oi+'"><span>'+(k+1)+'. '+esc(q.options[oi])+'</span></label>'});
  h+='</div>'});
 h+=btn('Selesai','submit','pri jlpt-submit')+'</main>';show(h);clearInterval(tick);
 var min=S.only?0:(sec.min||0);if(min){var end=Date.now()+min*6e4,el=$('#t');
  var tk=function(){var r=Math.max(0,Math.round((end-Date.now())/1000));el.textContent=Math.floor(r/60)+':'+('0'+r%60).slice(-2);if(r<=0)finish()};tk();tick=setInterval(tk,500)}}
function finish(){clearInterval(tick);if(!S.items)return;
 var ch=S.items.map(function(it,i){var c=document.querySelector('input[name=q'+i+']:checked');return c?+c.value:null});
 S.done.push({sec:S.sec,items:S.items,ch:ch});S.items=null;S.i++;if(S.i<S.plan.length)run();else result()}
function result(){var tot=0,ok=0,bad=[],h='<h2>Hasil '+S.lv+'</h2>',rev='';
 S.done.forEach(function(d){var c=0;d.items.forEach(function(it,i){var q=it.q,r=d.ch[i]===q.answer;if(r)c++;else bad.push({q:q,m:it.m,o:shuffle([0,1,2,3])});
  rev+='<div class="rv '+(r?'ok':'ng')+'"><div class="n">問題'+it.m[0]+' No.'+(i+1)+' '+(r?'✓ Benar':'✗ Salah')+'</div>'+(q.passage?'<p class="ps">'+esc(q.passage)+'</p>':'')+'<p class="qt">'+fmt(q)+'</p>'
  +'<div>Jawabanmu: '+(d.ch[i]==null?'(kosong)':esc(q.options[d.ch[i]]))+'</div><div>Benar: <b>'+esc(q.options[q.answer])+'</b></div><small>'+esc(q.explanation)+'</small></div>'});
  h+='<p><b>'+esc(d.sec.name)+'</b>: '+c+' / '+d.items.length+' ('+Math.round(c/d.items.length*100)+'%)</p>';tot+=d.items.length;ok+=c});
 var pct=Math.round(ok/tot*100),L=CFG.levels[S.lv];h='<main class="jlpt-page jlpt-result"><section class="jlpt-menu-hero"><div class="jlpt-eyebrow">HASIL LATIHAN</div><h1>Hasil '+esc(S.lv)+'</h1></section>'+h+'<div class="sc">'+pct+'%</div>';
 if(S.full){var est=Math.round(ok/tot*120);h+='<p>Perkiraan kelompok 1 (言語知識・読解): <b>'+est+' / 120</b>. Batas minimum '+L.min1+': <b>'+(est>=L.min1?'terpenuhi':'belum terpenuhi')+'</b>.</p><small>Perkiraan, bukan skor resmi. Total dan status lulus ('+L.pass+' dari 180) menunggu bagian 聴解.</small>'}
 S.bad=bad;try{var H=hist();H.unshift({d:new Date().toISOString().slice(0,10),lv:S.lv,p:pct,n:tot});localStorage.setItem('jlpt_h',JSON.stringify(H.slice(0,20)))}catch(e){}
 if(bad.length)h+=btn('Latih ulang soal yang salah ('+bad.length+')','retry','pri');
 show(h+btn('Kembali ke JLPT','jlptHome','jlpt-back')+'<h3>Pembahasan</h3>'+rev+btn('Kembali ke JLPT','jlptHome','jlpt-back')+'</main>')}

var K={items:[],pool:[],i:0,shown:false,mode:'card',score:0,questions:[],answers:[],readingOpts:null,meaningOpts:null,selectedReading:null,selectedMeaning:null,currentId:null,level:'Semua',lesson:'Semua'};
function kanjiHome(){
var c={'Nyumon':0,'Shokyu 1':0,'Shokyu 2':0};
K.items.forEach(function(x){c[x.level]=(c[x.level]||0)+1});
var h='<section class="k-hero"><div class="k-eyebrow">IRODORI</div><h1>Kanji & Kotoba</h1><p>Pilih tingkat dan bab, lalu tentukan jenis flashcard yang ingin dipelajari.</p><div class="k-total"><strong>'+K.items.length+'</strong><span>kosakata tersedia</span></div></section>';
h+='<div class="k-section-title"><h3>Pilih tingkat Irodori</h3><span>3 tingkat tersedia</span></div><div class="k-levels">';
Object.keys(c).forEach(function(x){h+='<button class="k-level '+(K.level===x?'active':'')+'" data-a="klevel|'+x+'"><span>'+x+'</span><strong>'+c[x]+'</strong></button>'});
h+='</div>';
if(K.level==='Nyumon'||K.level==='Shokyu 1'||K.level==='Shokyu 2'){
var levelLabel=K.level==='Nyumon'?'入門':(K.level==='Shokyu 1'?'初級1':'初級2');
h+='<div class="k-section-title"><h3>Pilih bab</h3><span>'+levelLabel+' · 18 bab</span></div><div class="k-lessons-grid">';
h+='<button class="k-lesson '+(K.lesson==='Semua'?'active':'')+'" data-a="klesson|Semua">Semua Bab</button>';
for(var n=1;n<=18;n++){h+='<button class="k-lesson '+(K.lesson===n?'active':'')+'" data-a="klesson|'+n+'">Bab '+n+'</button>'}
h+='</div>';
h+='<div class="k-section-title"><h3>Pilih jenis flashcard</h3><span>'+K.level+(K.lesson==='Semua'?' · Semua bab':' · Bab '+K.lesson)+'</span></div><div class="k-modes">';
h+='<button class="k-mode" data-a="kstart|card"><span class="k-mode-icon">あ</span><strong>Flashcard Kanji</strong><small>Latihan membaca dan memahami kanji.</small><span class="k-mode-link">Mulai belajar →</span></button>';
if(K.level==='Shokyu 2'){
if(K.lesson==='Semua')h+='<div class="k-mode k-mode-disabled" aria-disabled="true"><span class="k-mode-icon">語</span><strong>Flashcard Kotoba</strong><small>Pilih satu bab terlebih dahulu untuk latihan Kotoba.</small><span class="k-mode-link">Pilih bab di atas</span></div>';
else h+='<button class="k-mode" data-a="kotobaLoad"><span class="k-mode-icon">語</span><strong>Flashcard Kotoba</strong><small>Latihan kosakata Irodori Shokyu 2.</small><span class="k-mode-link">Mulai belajar →</span></button>';
}
h+='</div>';
}
h+=btn('← Kembali ke beranda','home');show(h)}
function kLoad(){return get('data/jft-kanji.json').then(function(a){K.items=a;K.pool=a.slice();kanjiHome()})}
function kstart(){K.pool=shuffle(K.items.filter(function(x){return (K.level==='Semua'||x.level===K.level)&&((K.level!=='Nyumon'&&K.level!=='Shokyu 1'&&K.level!=='Shokyu 2')||K.lesson==='Semua'||x.lesson===K.lesson||(x.lessons||[]).includes(K.lesson))}));K.i=0;K.shown=false;kcard()}
function kcard(){var x=K.pool[K.i];if(!x){kanjiHome();return}var pct=Math.round(K.i/K.pool.length*100);var h='<div class="bar"><b>Flashcard</b><button class="x" data-a="khome">✕</button></div><div class="k-progress-head"><span>'+x.level+'</span><strong>'+(K.i+1)+' / '+K.pool.length+'</strong></div><div class="k-progress"><i style="width:'+pct+'%"></i></div><div class="kanji-card"><span class="k-card-label">Apa arti kosakata ini?</span><div class="kanji-word">'+esc(x.word)+'</div>';
if(K.shown){h+='<div class="kanji-answer"><span>'+esc((x.readings&&x.readings.length)?x.readings.join('・'):x.reading)+'</span><strong>'+esc(x.meaning)+'</strong>';if(typeof x.note==='string'&&x.note.trim())h+='<small class="kanji-note" style="display:block;width:100%;margin-top:12px;padding-top:10px;border-top:1px solid var(--ln);font-size:14px;line-height:1.5;color:var(--mut);font-weight:400;text-align:left">'+esc(x.note)+'</small>';h+='</div>';}h+='</div>';
if(!K.shown)h+=btn('Tampilkan bacaan & arti','kreveal','pri');else h+='<div class="k-card-actions">'+btn('Sudah hafal','knext','pri')+btn('Belum hafal','kagain')+'</div>';
h+=btn('Kembali ke materi','khome');show(h)}

var KO={data:null,chapter:null,questions:[],index:0,options:[],locked:false,deadline:0,timer:null,correct:0,wrong:0,timeout:0,missedItems:[],last:null,retry:false};
function clearKotobaTimer(){if(KO.timer){clearInterval(KO.timer);KO.timer=null}}
function kotobaHome(){clearKotobaTimer();var h='<main class="jlpt-page kotoba-page"><section class="k-hero"><div class="k-eyebrow">IRODORI · KOTOBA</div><h1>Kotoba</h1><p>Latihan kosakata berdasarkan materi resmi Irodori.</p></section><div class="k-section-title"><h3>Pilih materi</h3><span>Materi tersedia</span></div><button class="kotoba-level-card" data-a="kotobaLevel"><span class="kotoba-level-mark">初</span><span><strong>Shokyu 2</strong><small>初級2 · Bab 1–18</small></span><span class="kotoba-chevron">›</span></button>'+btn('← Kembali ke Irodori','khome')+'</main>';show(h)}
function kotobaChapterList(){clearKotobaTimer();var h='<main class="jlpt-page kotoba-page"><div class="bar"><b>Kotoba · Shokyu 2</b><button class="x" data-a="kotobaHome">✕</button></div><section class="kotoba-title"><span class="k-eyebrow">IRODORI · 初級2</span><h1>Pilih bab</h1><p>Pilih materi yang ingin kamu latih.</p></section><div class="kotoba-chapters">';
for(var n=1;n<=18;n++){h+='<button class="kotoba-chapter" data-a="kotobaChapter|'+n+'">Bab '+n+'</button>'}
h+='</div>'+btn('← Kembali ke pemilihan materi','khome')+'</main>';show(h)}
function kotobaChapterView(){clearKotobaTimer();var list=KO.data.chapters[String(KO.chapter)]||[];var h='<main class="jlpt-page kotoba-page"><div class="bar"><b>Shokyu 2 · Bab '+KO.chapter+'</b><button class="x" data-a="kotobaLevel">✕</button></div><section class="kotoba-title"><span class="k-eyebrow">IRODORI · 初級2</span><h1>Bab '+KO.chapter+'</h1><p>'+list.length+' kosakata dan ungkapan dalam bab ini.</p></section><div class="kotoba-start-card"><div class="kotoba-start-symbol">語</div><strong>Latihan pilihan ganda</strong><p>Terjemahkan kosakata Jepang ke bahasa Indonesia. Setiap soal memiliki batas waktu 10 detik.</p>'+btn('Mulai latihan','kotobaStart','pri')+'</div>'+btn('← Kembali ke pemilihan materi','khome')+'</main>';show(h)}
function kotobaMakeOptions(entry){var key=String(entry.indonesian).trim().toLowerCase().replace(/\s+/g,' ');var pool=(KO.data.chapters[String(KO.chapter)]||[]).filter(function(x){return x!==entry&&String(x.indonesian).trim().toLowerCase().replace(/\s+/g,' ')!==key});var seen={},unique=[];pool.forEach(function(x){var k=String(x.indonesian).trim().toLowerCase().replace(/\s+/g,' ');if(k&&!seen[k]){seen[k]=1;unique.push(x.indonesian)}});if(unique.length<3){alert('Pilihan pengecoh tidak cukup pada bab ini.');return null}return shuffle([entry.indonesian].concat(shuffle(unique).slice(0,3)))}
function kotobaStart(){clearKotobaTimer();var list=KO.data.chapters[String(KO.chapter)]||[];if(!list.length){alert('Data bab belum tersedia.');return kotobaChapterList()}KO.questions=list.slice();KO.index=0;KO.correct=0;KO.wrong=0;KO.timeout=0;KO.missedItems=[];KO.retry=false;kotobaQuestion(true)}
function kotobaQuestion(startTimer){clearKotobaTimer();var entry=KO.questions[KO.index];if(!entry)return kotobaResult();KO.entry=entry;if(startTimer){KO.locked=false;KO.last=null;KO.options=kotobaMakeOptions(entry)}if(!KO.options)return kotobaChapterList();var hasKanji=/[\u4E00-\u9FFF々]/.test(entry.japanese);var h='<main class="jlpt-page kotoba-page"><div class="bar kotoba-quiz-bar"><b>Bab '+KO.chapter+(KO.retry?' · Ulangi':'')+'</b><span class="kotoba-timer" id="kotoba-time">5</span><button class="x" data-a="kotobaLevel">✕</button></div><div class="kotoba-progress-head"><span>Soal '+(KO.index+1)+' dari '+KO.questions.length+'</span><strong>'+Math.round(KO.index/KO.questions.length*100)+'%</strong></div><div class="kotoba-progress"><i style="width:'+Math.round(KO.index/KO.questions.length*100)+'%"></i></div><section class="kotoba-question"><span class="kotoba-question-label">Pilih arti yang tepat</span><div class="kotoba-japanese">'+esc(hasKanji?entry.japanese:entry.reading)+'</div>'+(hasKanji?'<div class="kotoba-reading">'+esc(entry.reading)+'</div>':'')+'</section><div class="kotoba-options">';
KO.options.forEach(function(option,i){var cls='kotoba-option';if(KO.locked){if(option===entry.indonesian)cls+=' correct';else if(KO.last&&!KO.last.timeout&&option===KO.last.selected)cls+=' incorrect'}h+='<button class="'+cls+'" data-a="kotobaAnswer|'+i+'" '+(KO.locked?'disabled':'')+'><span>'+(i+1)+'</span><b>'+esc(option)+'</b></button>'});
h+='</div>';
if(KO.locked){h+='<div class="kotoba-feedback '+(KO.last.correct?'is-correct':'is-wrong')+'">'+(KO.last.timeout?'<strong>Waktu habis.</strong> ':'')+(KO.last.correct?'Benar.':'Jawaban belum tepat.')+'<p>Jawaban benar: <b>'+esc(entry.indonesian)+'</b></p></div>'+btn('Berikutnya','kotobaNext','pri')}else{h+='<p class="kotoba-hint">Pilih jawaban sebelum waktu habis.</p>'}
h+='</main>';show(h);
if(startTimer&&!KO.locked){KO.deadline=Date.now()+10000;var el=$('#kotoba-time');var tickKotoba=function(){var left=Math.max(0,KO.deadline-Date.now());if(el)el.textContent=String(Math.ceil(left/1000));if(left<=0){clearKotobaTimer();kotobaAnswer(-1,true)}};tickKotoba();KO.timer=setInterval(tickKotoba,100)}
}
function kotobaAnswer(optionIndex,timedOut){if(KO.locked)return;clearKotobaTimer();KO.locked=true;var selected=timedOut?null:KO.options[optionIndex];var correct=!timedOut&&selected===KO.entry.indonesian;KO.last={selected:selected,correct:correct,timeout:!!timedOut};if(timedOut)KO.timeout++;else if(correct)KO.correct++;else KO.wrong++;if(!correct)KO.missedItems.push(KO.entry);kotobaQuestion(false)}
function kotobaNext(){if(!KO.locked)return;KO.index++;if(KO.index>=KO.questions.length)kotobaResult();else kotobaQuestion(true)}
function kotobaResult(){clearKotobaTimer();var total=KO.questions.length,score=total?Math.round(KO.correct/total*100):0;var h='<main class="jlpt-page kotoba-page"><section class="kotoba-result-hero"><span class="k-eyebrow">HASIL LATIHAN · BAB '+KO.chapter+'</span><h1>'+(KO.retry?'Hasil pengulangan':'Hasil latihan')+'</h1><div class="kotoba-score">'+score+'%</div></section><div class="kotoba-result-stats"><div><strong>'+KO.correct+'</strong><span>Benar</span></div><div><strong>'+KO.wrong+'</strong><span>Salah</span></div><div><strong>'+KO.timeout+'</strong><span>Waktu habis</span></div></div><p class="kotoba-result-total">'+KO.correct+' dari '+total+' soal dijawab benar.</p>';
if(!KO.missedItems.length){h+='<div class="kotoba-all-correct">Semua jawaban benar. Tidak ada soal yang perlu diulang.</div>'}else{h+='<h3>Kosakata yang perlu diulang</h3>';KO.missedItems.forEach(function(x,i){h+='<div class="kotoba-review"><b>'+esc(x.japanese)+'</b><small>'+esc(x.reading)+'</small><span>'+esc(x.indonesian)+'</span></div>'});h+=btn('Ulangi soal yang salah / tidak dijawab ('+KO.missedItems.length+')','kotobaRetry','pri')}
h+=btn('Kembali ke pemilihan materi','khome')+'</main>';show(h)}

var A={
 home:function(){clearKotobaTimer();clearInterval(tick);var cat='<svg class="home-cat" viewBox="0 0 360 270" role="img" aria-label="Ilustrasi kucing"><path d="M84 111 99 35q3-14 15-4l52 48q25-8 49 0l50-48q12-11 16 4l15 77c14 17 21 39 21 63 0 53-44 83-118 83S79 227 79 174c0-24 1-45 5-63Z" fill="#fff" stroke="#204f91" stroke-width="7" stroke-linejoin="round"/><path d="m105 47 39 36-42 15Z" fill="#f6b7c4"/><path d="m270 47-39 36 42 15Z" fill="#f6b7c4"/><path d="M91 119q28-31 63-12M213 107q34-19 62 12" fill="none" stroke="#8b9ab2" stroke-width="15" stroke-linecap="round"/><path d="M125 153q15-18 30 0M220 153q15-18 30 0" fill="none" stroke="#173d78" stroke-width="7" stroke-linecap="round"/><ellipse cx="107" cy="169" rx="15" ry="10" fill="#f6b7c4"/><ellipse cx="269" cy="169" rx="15" ry="10" fill="#f6b7c4"/><path d="m184 163-9 7q9 9 18 0Z" fill="#e98b9b"/><path d="M184 171q-2 23-19 13M184 171q2 23 19 13" fill="none" stroke="#173d78" stroke-width="5" stroke-linecap="round"/><path d="M80 178 48 172M81 190 49 194M287 178l31-6M287 190l32 4" stroke="#204f91" stroke-width="4" stroke-linecap="round"/><path d="M106 217q-18 2-20 19-2 17 19 18h47q17-1 16-17-1-19-22-20M207 217q-18 2-20 19-2 17 19 18h47q17-1 16-17-1-19-22-20" fill="#fff" stroke="#204f91" stroke-width="6" stroke-linejoin="round"/></svg>';var h='<main class="home-page"><header class="home-header"><div class="home-brand"><span class="home-cap">あ</span><div><strong>日本語の勉強</strong><small>Nihongo no Benkyou</small></div></div></header><section class="home-welcome"><div class="home-welcome-copy"><span class="home-welcome-kicker">WELCOME</span><h1>ようこそ！</h1><span class="home-underline"></span></div>'+cat+'</section><section class="home-options"><button class="home-choice home-jft" data-a="kload"><span class="home-choice-icon">✿</span><span class="home-choice-copy"><strong>Irodori</strong><small>Kanji & Kotoba · Flashcard</small></span></button><button class="home-choice home-jlpt" data-a="jlptHome"><span class="home-choice-icon">文</span><span class="home-choice-copy"><strong>JLPT</strong><small>Latihan lengkap untuk JLPT</small></span></button></section><section class="home-features"><div class="home-feature-title"><span></span><h2>✿ Fitur</h2><span></span></div><div class="home-feature-grid"><div class="home-feature"><span>▤</span><strong>Latihan Soal</strong></div><div class="home-feature"><span>▥</span><strong>Simulasi Ujian</strong></div><div class="home-feature"><span>▱</span><strong>Flashcard</strong></div><div class="home-feature"><span>◷</span><strong>Riwayat</strong></div></div></section></main>';show(h)},
 jlptHome:function(){clearInterval(tick);var levels=Object.keys(CFG.levels),h='<main class="jlpt-page jlpt-dashboard"><section class="jlpt-hero"><div class="jlpt-eyebrow">JAPANESE LANGUAGE PROFICIENCY TEST</div><h1>Latihan JLPT</h1><p>Pilih tingkat kemampuan dan mulai latihan soal.</p><div class="jlpt-hero-meta"><strong>N5 – N1</strong><span>Simulasi latihan</span></div><div class="jlpt-hero-mark">日本語</div></section><div class="jlpt-section-head"><h2>Pilih level</h2><span>'+levels.length+' tingkat tersedia</span></div><div class="jlpt-level-grid">';
  levels.forEach(function(l,i){h+='<button class="jlpt-level-card" data-a="menu|'+l+'"><span class="jlpt-level-number">'+l+'</span><span class="jlpt-level-caption">Mulai latihan</span><span class="jlpt-level-index">0'+(i+1)+'</span></button>'});
  h+='</div><div class="jlpt-note"><span class="jlpt-note-icon">i</span><p>Soal merupakan simulasi buatan sendiri, bukan soal resmi. 聴解 (listening) menyusul setelah audio tersedia.</p></div>';
  var H=hist().slice(0,5);if(H.length){h+='<section class="jlpt-history"><div class="jlpt-section-head"><h2>Riwayat latihan</h2><span>5 aktivitas terakhir</span></div><div class="jlpt-history-list">';H.forEach(function(x){h+='<div class="jlpt-history-item"><span class="jlpt-history-level">'+esc(x.lv)+'</span><span class="jlpt-history-date">'+esc(x.d)+'</span><strong>'+esc(x.p)+'%</strong><small>'+esc(x.n)+' soal</small></div>'});h+='</div></section>'}
  h+='</main>';show(h+btn('← Kembali ke pilihan program','home','jlpt-back'))},
 kotobaLoad:function(){clearKotobaTimer();get('data/kotoba-shokyu-2.json').then(function(d){KO.data=d;KO.chapter=String(K.lesson);kotobaChapterView()}).catch(function(){show('<p class="err">Gagal memuat data Kotoba.</p>'+btn('Kembali','khome'))})},
 kotobaHome:function(){kotobaHome()},
 kotobaLevel:function(){kotobaChapterList()},
 kotobaChapter:function(n){KO.chapter=String(n);kotobaChapterView()},
 kotobaStart:function(){kotobaStart()},
 kotobaAnswer:function(n){kotobaAnswer(+n,false)},
 kotobaNext:function(){kotobaNext()},
 kotobaRetry:function(){var missed=KO.missedItems.slice();KO.questions=missed;KO.index=0;KO.correct=0;KO.wrong=0;KO.timeout=0;KO.missedItems=[];KO.retry=true;kotobaQuestion(true)},
 kload:function(){kLoad().catch(function(){show('<p class="err">Gagal memuat data kanji.</p>'+btn('Kembali','home'))})},
 khome:function(){kanjiHome()},
 klevel:function(level){K.level=level;K.lesson='Semua';kanjiHome()},
 klesson:function(lesson){K.lesson=lesson==='Semua'?'Semua':+lesson;kanjiHome()},
 kstart:function(){kstart()},
 kreveal:function(){K.shown=true;kcard()},
 knext:function(){K.i++;K.shown=false;kcard()},
 kagain:function(){var x=K.pool.splice(K.i,1)[0];K.pool.push(x);K.shown=false;kcard()},

 menu:function(lv){var L=CFG.levels[lv],h='<main class="jlpt-page jlpt-menu"><section class="jlpt-menu-hero"><div class="jlpt-eyebrow">PILIHAN LATIHAN</div><h1>'+esc(lv)+'</h1><p>Pilih simulasi lengkap atau latihan berdasarkan bagian dan tipe soal.</p></section>'+btn('Simulasi penuh (timer per bagian)','full|'+lv,'pri jlpt-full-button')+'<div class="jlpt-section-grid">';
  L.sections.forEach(function(s,i){h+='<section class="jlpt-section-card"><div class="jlpt-section-card-head"><div><span class="jlpt-section-kicker">BAGIAN '+(i+1)+'</span><h2>'+esc(s.name)+'</h2></div><span class="jlpt-duration">'+esc(s.min)+' menit</span></div>'+btn('Latihan seluruh bagian','sec|'+lv+'|'+i,'jlpt-section-all')+'<div class="jlpt-mondai-grid">';
   s.m.forEach(function(m){h+='<button class="jlpt-mondai" data-a="mon|'+lv+'|'+i+'|'+m[0]+'"><span>問題'+m[0]+'</span><strong>'+esc(CFG.types[m[2]][0])+'</strong><i>›</i></button>'});h+='</div></section>'});
  h+='</div></main>';show(h+btn('← Kembali','jlptHome','jlpt-back'))},
 full:function(lv){start(lv,CFG.levels[lv].sections.map(function(s){return{sec:s}}),null,true)},
 sec:function(lv,i){start(lv,[{sec:CFG.levels[lv].sections[+i]}],null)},
 mon:function(lv,i,n){start(lv,[{sec:CFG.levels[lv].sections[+i]}],+n)},
 submit:function(){finish()},
 retry:function(){S.plan=[{sec:{name:'Latihan ulang',min:0},items:S.bad}];S.i=0;S.done=[];S.only=null;S.full=false;run()},
 exit:function(){if(confirm('Keluar? Jawaban bagian ini hilang.')){clearInterval(tick);A.jlptHome()}}};
app.addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(!b)return;var a=b.getAttribute('data-a').split('|');if(a[0]==='home')setRoute('home');else if(a[0]==='kload')setRoute('jft');else if(a[0]==='kotobaLoad')setRoute('kotoba');else if(a[0]==='jlptHome')setRoute('jlpt');A[a[0]].apply(null,a.slice(1))});
window.addEventListener('popstate',function(){if(CFG)openRoute()});
get('data/config.json').then(function(c){CFG=c;openRoute()}).catch(function(){show('<p class="err">Gagal memuat config. Buka lewat GitHub Pages atau server, bukan file langsung.</p>')});
})();

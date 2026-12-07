const screens=['gift','no','penguins','birthday','letter','timeline','videos','question','final'];
const $=s=>document.querySelector(s);
function showScreen(name){
  screens.forEach(id=>$('#screen-'+id)?.classList.toggle('active',id===name));
  const index=screens.indexOf(name);
  $('#progressBar').style.width=((index+1)/screens.length*100)+'%';
  if(name==='birthday')makeConfetti();
  window.scrollTo({top:0,behavior:'smooth'});
}
document.querySelectorAll('[data-next]').forEach(btn=>btn.addEventListener('click',()=>showScreen(btn.dataset.next)));
$('#noButton').addEventListener('click',()=>showScreen('no'));
$('#okayButton').addEventListener('click',()=>{
  $('#tryHint').textContent='The penguin accepts this review… but has requested extra snacks.';
  $('#okayButton').textContent='STILL CUTE THOUGH 😌';
  $('#okayButton').animate([{transform:'rotate(-4deg)'},{transform:'rotate(4deg)'},{transform:'rotate(0)'}],{duration:350});
});
$('#restart').addEventListener('click',()=>showScreen('gift'));
function makeConfetti(){
  const layer=$('#confetti');if(!layer)return;layer.innerHTML='';
  for(let i=0;i<48;i++){
    const p=document.createElement('i');p.className='confetti-piece';
    p.style.setProperty('--x',Math.random()*100+'%');
    p.style.setProperty('--t',(3+Math.random()*4)+'s');
    p.style.setProperty('--c',['#f3a0b8','#f8cb7d','#b9a8ed','#a9d8dc','#f6dce4'][i%5]);
    p.style.animationDelay=(Math.random()*2)+'s';layer.appendChild(p);
  }
}
// GIF URLs are edited directly in index.html: replace PASTE_TENOR_GIF_URL_HERE.
document.querySelectorAll('img[data-gif]').forEach(img=>{
  const url=(img.dataset.gif||'').trim();
  if(url.startsWith('https://')||url.startsWith('http://')){
    img.src=url;img.addEventListener('load',()=>{img.nextElementSibling?.remove();});
    img.addEventListener('error',()=>{img.removeAttribute('src');});
  }
});
// A synthesized Happy Birthday melody: no audio file or external dependency required.
let audioCtx=null,playing=false,scheduled=[];
const melody=[
  [392,.32],[392,.32],[440,.64],[392,.64],[523,.64],[494,1.0],
  [392,.32],[392,.32],[440,.64],[392,.64],[587,.64],[523,1.0],
  [392,.32],[392,.32],[784,.64],[659,.64],[523,.64],[494,.64],[440,1.0],
  [698,.32],[698,.32],[659,.64],[523,.64],[587,.64],[523,1.0]
];
function stopSong(){
  scheduled.forEach(o=>{try{o.stop()}catch(e){}});
  scheduled=[];playing=false;$('#musicButton').classList.remove('playing');
  $('#musicButton').textContent='♫ PLAY BIRTHDAY SONG';
}
function playSong(){
  const AudioContext=window.AudioContext||window.webkitAudioContext;
  if(!AudioContext){$('#musicButton').textContent='AUDIO NOT SUPPORTED';return;}
  audioCtx=audioCtx||new AudioContext();audioCtx.resume();
  playing=true;$('#musicButton').classList.add('playing');$('#musicButton').textContent='♫ PLAYING… CLICK TO STOP';
  let t=audioCtx.currentTime+.12;
  melody.forEach(([freq,dur])=>{
    const osc=audioCtx.createOscillator(),gain=audioCtx.createGain();
    osc.type='sine';osc.frequency.value=freq;gain.gain.setValueAtTime(.0001,t);
    gain.gain.exponentialRampToValueAtTime(.12,t+.025);
    gain.gain.setValueAtTime(.12,t+dur*.72);
    gain.gain.exponentialRampToValueAtTime(.0001,t+dur*.95);
    osc.connect(gain);gain.connect(audioCtx.destination);
    osc.start(t);osc.stop(t+dur);scheduled.push(osc);t+=dur+.035;
  });
  setTimeout(()=>{if(playing)stopSong()},melody.reduce((s,n)=>s+n[1]+.035,0)*1000+250);
}
$('#musicButton').addEventListener('click',()=>playing?stopSong():playSong());

// Videos: show the "ADD YOUR VIDEO" placeholder if a file is missing, pause the song while a video plays, and pause videos when leaving.
document.querySelectorAll('.video-frame video').forEach(v=>{
  const src=v.querySelector('source');
  const markEmpty=()=>v.classList.add('no-video');
  if(src)src.addEventListener('error',markEmpty);
  v.addEventListener('error',markEmpty);
  v.addEventListener('play',()=>{if(playing)stopSong();});
});
document.querySelectorAll('[data-next]').forEach(btn=>btn.addEventListener('click',()=>{
  document.querySelectorAll('.video-frame video').forEach(v=>v.pause());
}));

// Audio: show the "ADD YOUR AUDIO" placeholder if the file is missing, keep sounds from overlapping, and pause when leaving.
(function(){
  const a=document.querySelector('.audio-player audio');if(!a)return;
  const src=a.querySelector('source'),dl=document.getElementById('audioDownload');
  const markEmpty=()=>{a.classList.add('no-audio');if(dl)dl.style.display='none';};
  if(src)src.addEventListener('error',markEmpty);a.addEventListener('error',markEmpty);
  a.addEventListener('play',()=>{
    if(playing)stopSong();
    document.querySelectorAll('.video-frame video').forEach(v=>v.pause());
  });
  document.querySelectorAll('.video-frame video').forEach(v=>v.addEventListener('play',()=>a.pause()));
  $('#musicButton').addEventListener('click',()=>{if(playing)a.pause();});
  document.querySelectorAll('[data-next]').forEach(btn=>btn.addEventListener('click',()=>a.pause()));
})();

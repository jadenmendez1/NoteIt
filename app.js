/* NoteIt — Local MP3 player (PWA) */
const DB_NAME = 'noteit-db';
const STORE = 'tracks';
let db;
function openDB(){
  return new Promise((resolve, reject)=>{
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = (e)=>{
      const d = e.target.result;
      if(!d.objectStoreNames.contains(STORE)){
        const s = d.createObjectStore(STORE, { keyPath:'id', autoIncrement:true });
        s.createIndex('by_name', 'name', { unique:false });
      }
    };
    req.onsuccess = ()=> resolve(req.result);
    req.onerror = ()=> reject(req.error);
  });
}
function addTrack(blob, name){
  return new Promise((resolve,reject)=>{
    const tx = db.transaction(STORE, 'readwrite');
    const s = tx.objectStore(STORE);
    const item = { name, blob, addedAt: Date.now() };
    const r = s.add(item);
    r.onsuccess = ()=> resolve(r.result);
    r.onerror = ()=> reject(r.error);
  });
}
function getAllTracks(){
  return new Promise((resolve,reject)=>{
    const tx = db.transaction(STORE, 'readonly');
    const s = tx.objectStore(STORE);
    const r = s.getAll();
    r.onsuccess = ()=> resolve(r.result || []);
    r.onerror = ()=> reject(r.error);
  });
}
function clearDB(){
  return new Promise((resolve,reject)=>{
    const tx = db.transaction(STORE, 'readwrite');
    const s = tx.objectStore(STORE);
    const r = s.clear();
    r.onsuccess = ()=> resolve();
    r.onerror = ()=> reject(r.error);
  });
}
const audio = document.getElementById('audio');
const filePicker = document.getElementById('filePicker');
const libraryList = document.getElementById('libraryList');
const playlistList = document.getElementById('playlist');
const trackTitle = document.getElementById('trackTitle');
const trackMeta = document.getElementById('trackMeta');
const playPauseBtn = document.getElementById('playPauseBtn');
const nextBtn = document.getElementById('nextBtn');
const prevBtn = document.getElementById('prevBtn');
const shuffleBtn = document.getElementById('shuffleBtn');
const repeatBtn = document.getElementById('repeatBtn');
const seekBar = document.getElementById('seekBar');
const currentTimeEl = document.getElementById('currentTime');
const durationEl = document.getElementById('duration');
const volumeEl = document.getElementById('volume');
const playAllBtn = document.getElementById('playAllBtn');
const clearLibBtn = document.getElementById('clearLibBtn');
const clearPlBtn = document.getElementById('clearPlBtn');
const shufflePlaylistBtn = document.getElementById('shufflePlaylistBtn');
let LIBRARY = [];
let PLAYLIST = [];
let queue = [];
let currentIndex = -1;
let shuffleOn = JSON.parse(localStorage.getItem('noteit.shuffle') || 'false');
let repeatOn  = JSON.parse(localStorage.getItem('noteit.repeat')  || 'false');
const fmt=(s)=>{s=Math.floor(s||0);const m=Math.floor(s/60);const sec=String(s%60).padStart(2,'0');return `${m}:${sec}`;}
function setShuffle(v){shuffleOn=v;localStorage.setItem('noteit.shuffle',JSON.stringify(v));shuffleBtn.classList.toggle('active',v);}
function setRepeat(v){repeatOn=v;localStorage.setItem('noteit.repeat',JSON.stringify(v));repeatBtn.classList.toggle('active',v);}
function renderLists(){
  libraryList.innerHTML='';
  LIBRARY.forEach((t,i)=>{
    const li=document.createElement('li');
    li.innerHTML=`<div class="title"><span class="badge">MP3</span> ${t.name}</div>
    <div><button data-play="${i}">Play</button><button data-add="${i}">＋ Playlist</button></div>`;
    libraryList.appendChild(li);
  });
  playlistList.innerHTML='';
  PLAYLIST.forEach((t,i)=>{
    const li=document.createElement('li');
    li.innerHTML=`<div class="title">${t.name}</div>
    <div><button data-playpl="${i}">Play</button><button data-delpl="${i}">Remove</button></div>`;
    playlistList.appendChild(li);
  });
}
function loadTrack(t){
  audio.src=t.url; trackTitle.textContent=t.name; trackMeta.textContent='Local file';
  audio.play().catch(()=>{}); playPauseBtn.textContent='⏸️';
}
function next(){
  if(!queue.length) return;
  if(currentIndex<queue.length-1) currentIndex++; else if(repeatOn) currentIndex=0; else return audio.pause();
  loadTrack(queue[currentIndex]);
}
function prev(){ if(!queue.length) return; if(currentIndex>0) currentIndex--; loadTrack(queue[currentIndex]); }
document.addEventListener('DOMContentLoaded', async ()=>{
  db = await openDB();
  const rows = await getAllTracks();
  LIBRARY = rows.map(r=>({ id:r.id, name:r.name, url:URL.createObjectURL(r.blob) }));
  renderLists(); setShuffle(shuffleOn); setRepeat(repeatOn);
});
filePicker.addEventListener('change', async (e)=>{
  const files = Array.from(e.target.files||[]).filter(f=> f.type.startsWith('audio') || f.name.toLowerCase().endsWith('.mp3'));
  for(const f of files){
    const buf = await f.arrayBuffer();
    const blob = new Blob([buf], {type:f.type||'audio/mpeg'});
    const id = await addTrack(blob, f.name);
    const url = URL.createObjectURL(blob);
    LIBRARY.push({id, name:f.name, url});
  }
  renderLists();
});
libraryList.addEventListener('click',(e)=>{
  const p=e.target;
  if(p.dataset.play){ queue=[...LIBRARY]; currentIndex=Number(p.dataset.play); loadTrack(LIBRARY[currentIndex]); }
  else if(p.dataset.add){ PLAYLIST.push(LIBRARY[Number(p.dataset.add)]); renderLists(); }
});
playlistList.addEventListener('click',(e)=>{
  const p=e.target;
  if(p.dataset.playpl){
    queue=[...PLAYLIST];
    if(shuffleOn){ for(let i=queue.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [queue[i],queue[j]]=[queue[j],queue[i]]; } }
    currentIndex=Number(p.dataset.playpl); loadTrack(queue[currentIndex]);
  }else if(p.dataset.delpl){ PLAYLIST.splice(Number(p.dataset.delpl),1); renderLists(); }
});
playPauseBtn.addEventListener('click',()=>{ if(audio.paused){audio.play();playPauseBtn.textContent='⏸️';} else {audio.pause();playPauseBtn.textContent='▶️';} });
nextBtn.addEventListener('click',next); prevBtn.addEventListener('click',prev);
shuffleBtn.addEventListener('click',()=>setShuffle(!shuffleOn)); repeatBtn.addEventListener('click',()=>setRepeat(!repeatOn));
audio.addEventListener('loadedmetadata',()=>{ seekBar.value=0; durationEl.textContent=fmt(audio.duration); });
audio.addEventListener('timeupdate',()=>{ if(audio.duration){ seekBar.value=(audio.currentTime/audio.duration)*100; } currentTimeEl.textContent=fmt(audio.currentTime); });
seekBar.addEventListener('input',()=>{ if(audio.duration){ audio.currentTime=(seekBar.value/100)*audio.duration; } });
volumeEl.addEventListener('input',()=> audio.volume=Number(volumeEl.value));
audio.addEventListener('ended', next);
playAllBtn.addEventListener('click',()=>{ queue=[...LIBRARY]; if(shuffleOn){ for(let i=queue.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [queue[i],queue[j]]=[queue[j],queue[i]]; } } currentIndex=0; loadTrack(queue[0]); });
shufflePlaylistBtn.addEventListener('click',()=>{ setShuffle(true); queue=[...PLAYLIST]; for(let i=queue.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [queue[i],queue[j]]=[queue[j],queue[i]]; } currentIndex=0; if(queue.length) loadTrack(queue[0]); });
clearLibBtn.addEventListener('click',async()=>{ if(confirm('Clear your local library?')){ await clearDB(); LIBRARY=[]; renderLists(); queue=[]; currentIndex=-1; trackTitle.textContent='No track selected'; trackMeta.textContent='—'; audio.removeAttribute('src'); } });
clearPlBtn.addEventListener('click',()=>{ PLAYLIST=[]; renderLists(); });
let deferredPrompt; const installBtn=document.getElementById('installBtn');
window.addEventListener('beforeinstallprompt',(e)=>{ e.preventDefault(); deferredPrompt=e; installBtn.style.display='inline-flex'; });
installBtn.addEventListener('click', async ()=>{ if(!deferredPrompt){ alert('Open in Safari and tap Share → Add to Home Screen'); return; } deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt=null; });
if('serviceWorker' in navigator){ window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js')); }

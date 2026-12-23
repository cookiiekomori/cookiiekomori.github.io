const cards=[...document.querySelectorAll('.work')], dialog=document.getElementById('lightbox'), art=document.getElementById('art-image');
let index=0, last;
function display(n) {
  index=(n+cards.length)%cards.length;
  const item=cards[index];
  document.getElementById('art-title').textContent=item.dataset.title;
  document.getElementById('position').textContent=(index+1)+' / '+cards.length;
  art.alt=item.querySelector('img').alt;
  art.src='assets/'+item.dataset.image+'.webp';
}
cards.forEach((card,i)=>card.addEventListener('click',()=>{last=card;display(i);dialog.showModal()}));
document.getElementById('close').addEventListener('click',()=>dialog.close());
document.getElementById('prev').addEventListener('click',()=>display(index-1));
document.getElementById('next').addEventListener('click',()=>display(index+1));
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
dialog.addEventListener('close',()=>{art.removeAttribute('src');last?.focus()});
dialog.addEventListener('keydown',e=>{if(e.key==='ArrowRight')display(index+1);if(e.key==='ArrowLeft')display(index-1)});
function plural(n,choices){let i=n%100;return (i>=11&&i<=14)?choices[2]:n%10===1?choices[0]:(n%10>=2&&n%10<=4)?choices[1]:choices[2]}
async function count(url,key,id,choices){
  try{const response=await fetch(url,{signal:AbortSignal.timeout(7000),cache:'no-store'});if(!response.ok)throw Error('HTTP '+response.status);const n=(await response.json())[key];if(!Number.isInteger(n)||n<0)throw Error('invalid count');document.getElementById(id).textContent=n;document.getElementById(id+'-unit').textContent=plural(n,choices)}catch(e){document.getElementById(id).textContent='—'}
}
count('https://discord.com/api/v10/invites/ZSUpv25GRz?with_counts=true','approximate_member_count','members',['участник','участника','участников']);
count('https://raw.githubusercontent.com/cookiiekomori/akki-media/main/servers.json','servers','servers',['сервер','сервера','серверов']);

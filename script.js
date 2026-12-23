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


(function(){var t=localStorage.getItem('xt-theme');if(t)document.documentElement.dataset.theme=t;
document.addEventListener('DOMContentLoaded',function(){var b=document.getElementById('theme-btn');
function label(){b.textContent=document.documentElement.dataset.theme==='dark'?'Light':'Dark';}
if(b){label();b.onclick=function(){var d=document.documentElement.dataset.theme==='dark'?'light':'dark';
document.documentElement.dataset.theme=d;localStorage.setItem('xt-theme',d);label();};}});})();

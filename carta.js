// ===== La carta: tu regalo completo (carta.html), ocupando todo el apartado =====
// Los estilos van aquí mismo para no depender de otros archivos.
function iniCarta(){const z=$('#carta-z');
 if(!z.firstChild){z.innerHTML='<iframe src="carta.html" title="Carta para Juliana" allow="autoplay"></iframe>';
  z.firstChild.style.cssText='position:fixed;top:0;left:0;width:100%;border:0;background:#04030b;z-index:5'}
 ajustaCarta()}
function ajustaCarta(){const f=document.querySelector('#carta-z iframe');if(f)f.style.height=(innerHeight-document.querySelector('nav').offsetHeight)+'px'}
addEventListener('resize',ajustaCarta);
// al salir del apartado se cierra la carta, para que su música no siga sonando
document.querySelectorAll('nav button').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.v!='carta')document.querySelector('#carta-z').innerHTML=''}));

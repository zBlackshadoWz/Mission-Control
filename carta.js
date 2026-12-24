// ===== La carta: tu regalo completo, tal como lo hiciste (archivo carta.html) =====
function iniCarta(){const z=$('#carta-z');if(z.firstChild)return;
 z.innerHTML='<button id="sobre">💌<b>Para ti, mi cielo</b><small>Toca para abrir tu carta</small></button>';
 $('#sobre').onclick=()=>{const d=document.createElement('div');d.id='carta-full';d.innerHTML='<iframe src="carta.html" title="Carta para Juliana" allow="autoplay"></iframe><button id="carta-x">← Volver</button>';document.body.appendChild(d);$('#carta-x').onclick=()=>d.remove()}}

import {data} from './storage.js';
// Español (idioma base del código) <-> inglés. tr() traduce textos de canvas; trDom() traduce el DOM en ambos sentidos.
const ES2EN={'Toca para empezar':'Tap to start','Pantalla completa':'Fullscreen','Instalar juego':'Install game','Pausa':'Pause','Continuar':'Resume','Reiniciar nivel':'Restart level','Ajustes':'Settings','Salir al menú':'Quit to menu',
'Gira el dispositivo':'Rotate your device','Este juego se juega en horizontal':'This game is played in landscape','Elige tu héroe':'Choose your hero','Jugar':'Play','Fácil':'Easy','Difícil':'Hard','Nivel':'Level',
'Nivel 1':'Level 1','Nivel 2':'Level 2','Nivel 3':'Level 3','Nivel 4':'Level 4','Nivel 5':'Level 5','Elfo':'Elf','Enano':'Dwarf','Humano':'Human','Centauro':'Centaur','Minotauro':'Minotaur',
'Vida':'Health','Velocidad':'Speed','Salto':'Jump power','Daño':'Damage','Alcance':'Range','Música':'Music','Efectos':'Effects','Ambiente':'Ambience','Probar':'Test','Calidad':'Quality','Alta':'High','Media':'Medium','Baja':'Low',
'Táctil':'Touch','Tamaño':'Size','Opacidad':'Opacity','Opciones':'Options','Modo zurdo':'Left-handed','Vibración':'Vibration','Reducir movimiento':'Reduce motion','Alto contraste':'High contrast','Mostrar FPS':'Show FPS',
'Teclas':'Keys','Izquierda':'Left','Derecha':'Right','Saltar':'Jump','Atacar':'Attack','Habilidad':'Skill','Magia':'Magic','Logros':'Achievements','Logro':'Achievement','Borrar datos':'Erase data','Volver':'Back','Idioma':'Language',
'Pulsa una tecla…':'Press a key…','¿Seguro? Pulsa de nuevo':'Sure? Press again','Datos borrados':'Data erased','Primera sangre':'First blood','Tesoro de dragón':'Dragon hoard','Cazajefes':'Boss slayer','Intocable':'Untouchable',
'Sin tropiezos':'No stumbles','Salvador de los Reinos':'Savior of the Realms','¡Nivel completado!':'Level complete!','Puntuación':'Score','Récord':'Best','Siguiente':'Next','Valle Verde':'Green Valley','Bosque Antiguo':'Ancient Forest',
'Minas Profundas':'Deep Mines','Marismas y Ruinas':'Marshes and Ruins','Montaña de Fuego':'Fire Mountain','¡Has salvado los Reinos!':'You saved the Realms!','Has caído':'You have fallen','Fin de la partida':'Game over',
'Anillos':'Rings','Vidas':'Lives','Diseño y código':'Design and code','Capitán Orco':'Orc Captain','Araña Reina':'Spider Queen','Troll de las Cavernas':'Cave Troll','Señor Espectral':'Spectral Lord','Gran Dragón':'Great Dragon',
'Arma':'Weapon','Especial':'Special','arco':'bow','hacha':'axe','dagas':'daggers','espada':'sword','Lluvia de flechas':'Arrow rain','Giro de hacha':'Axe spin','Dagas y esquiva':'Daggers & dodge','Tajo de energía':'Energy slash',
'Carga a galope':'Gallop charge','Embestida':'Charge','Escudo':'Shield','Salto alto':'High jump','Imán':'Magnet','Doble daño':'Double damage','Invencible':'Invincible','Arma mejorada':'Upgraded weapon','Modo daltónico':'Colorblind mode','Color alternativo':'Alt color','Contrarreloj':'Time attack','Llave':'Key','¡Jefe!':'Boss!','Cargando…':'Loading…','Plataformas de fantasía épica':'Epic fantasy platformer',
'Salta sobre los enemigos para pisarlos':'Stomp enemies by jumping on them','Pégate a una pared y salta para trepar':'Stick to a wall and jump to climb','Los bloques ? esconden power-ups':'? blocks hide power-ups','Esquiva el aviso rojo de los jefes':'Dodge the red warning of bosses'};
const EN2ES=Object.fromEntries(Object.entries(ES2EN).map(([a,b])=>[b,a]));
export function tr(s){return data.set.lang==='en'&&ES2EN[s]?ES2EN[s]:s;}
export function trDom(root){const to=data.set.lang==='en'?ES2EN:EN2ES,w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
  while((n=w.nextNode())){const m=n.nodeValue.match(/^(\s*)([\s\S]*?)(\s*)$/),r=to[m[2]];if(r)n.nodeValue=m[1]+r+m[3];}}

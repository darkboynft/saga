// Los 6 héroes. st = [vida, velocidad, salto, daño, alcance] en escala 1-5 (solo para la pantalla de selección).
export const CHARS=[
 {id:'elf',name:'Elfo',w:'bow',sp:'rain',spName:'Lluvia de flechas',skin:'#ffe0b8',cloth:'#2f9e5b',hair:'#e8d27a',hp:3,spd:270,jmp:590,dmg:1,sc:1,st:[3,4,4,2,5]},
 {id:'dwarf',name:'Enano',w:'axe',sp:'spin',spName:'Giro de hacha',skin:'#f0b890',cloth:'#b5532f',hair:'#c0562a',hp:5,spd:190,jmp:500,dmg:3,sc:.9,st:[5,2,2,5,2]},
 {id:'hobbit',name:'Hobbit',w:'dagger',sp:'daggers',spName:'Dagas y esquiva',skin:'#ffd3a3',cloth:'#7a9a3a',hair:'#6b4a2a',hp:3,spd:290,jmp:640,dmg:1,sc:.8,st:[3,4,5,2,1]},
 {id:'human',name:'Humano',w:'sword',sp:'wave',spName:'Tajo de energía',skin:'#ffd3a3',cloth:'#3b6fd6',hair:'#7a4a1e',hp:4,spd:250,jmp:560,dmg:2,sc:1,st:[4,3,3,3,3]},
 {id:'centaur',name:'Centauro',w:'bow',sp:'charge',spName:'Carga a galope',skin:'#e8b48a',cloth:'#a0622d',hair:'#4a2a14',hp:4,spd:340,jmp:540,dmg:2,sc:1.05,st:[4,5,3,3,5]},
 {id:'minotaur',name:'Minotauro',w:'axe',sp:'charge',spName:'Embestida',skin:'#8a5a3a',cloth:'#8a2f2f',hair:'#2a1a12',hp:6,spd:210,jmp:520,dmg:3,sc:1.1,st:[5,2,2,5,2]}];
export const ALT={elf:['#7a5bd6','#c0e0ff'],dwarf:['#3b6fd6','#e8e0d0'],hobbit:['#b5532f','#2a1a12'],human:['#8a2f2f','#e8d27a'],centaur:['#3b6fd6','#d9d9d9'],minotaur:['#2f6a8a','#6a6a6a']}; // colores alternativos (se desbloquean al pasar el nivel 3)
export const BIO={elf:'Arquera ágil de los bosques. Dispara sin descanso.',dwarf:'Fuerte como la roca. Lento, pero casi imparable.',hobbit:'Pequeño, veloz y el mejor saltador del reino.',human:'Guerrero equilibrado, con espada y valor.',centaur:'Mitad hombre, mitad caballo: el más veloz.',minotaur:'Fuerza bruta. Rompe muros y aguanta golpes.'};
export const STATS=['Vida','Velocidad','Salto','Daño','Alcance'];

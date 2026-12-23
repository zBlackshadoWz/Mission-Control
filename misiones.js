// Para añadir una misión, copia un bloque y cambia los datos.
// Planetas: fases=[fecha, cuerpo, texto]. Cuerpos: Tierra, Venus, Mercurio, Marte, Júpiter, Saturno, Urano, Neptuno, Plutón.
// Luna: fases=[fecha, avance 0 a 1, texto].  sale:true = la sonda sigue hacia el espacio profundo.
const MISIONES=[
{id:'voyager1',n:'Voyager 1',año:1977,tipo:'planeta',sale:true,desc:'El objeto humano más lejano.',fases:[
 ['1977-09-05','Tierra','Lanzamiento.'],['1979-03-05','Júpiter','Sobrevuelo: se descubren volcanes activos en Ío.'],['1980-11-12','Saturno','Sobrevuelo de Saturno y Titán. La gravedad la saca del plano del sistema solar.']]},
{id:'voyager2',n:'Voyager 2',año:1977,tipo:'planeta',sale:true,desc:'La única visita a Urano y Neptuno.',fases:[
 ['1977-08-20','Tierra','Lanzamiento, 16 días antes que su gemela.'],['1979-07-09','Júpiter','Sobrevuelo de Júpiter y sus lunas.'],['1981-08-26','Saturno','Sobrevuelo de Saturno.'],['1986-01-24','Urano','Única visita a Urano; descubre diez lunas nuevas.'],['1989-08-25','Neptuno','Única visita a Neptuno; ve la Gran Mancha Oscura.']]},
{id:'pioneer10',n:'Pioneer 10',año:1972,tipo:'planeta',sale:true,desc:'Primera en cruzar el cinturón de asteroides.',fases:[
 ['1972-03-02','Tierra','Lanzamiento.'],['1973-12-03','Júpiter','Primer sobrevuelo de Júpiter.']]},
{id:'mariner10',n:'Mariner 10',año:1973,tipo:'planeta',desc:'Primera en usar una asistencia gravitacional.',fases:[
 ['1973-11-03','Tierra','Lanzamiento.'],['1974-02-05','Venus','Sobrevuelo de Venus, que la frena y la dirige a Mercurio.'],['1974-03-29','Mercurio','Primer sobrevuelo de Mercurio.']]},
{id:'galileo',n:'Galileo',año:1989,tipo:'planeta',desc:'Orbitó Júpiter y soltó una sonda en su atmósfera.',fases:[
 ['1989-10-18','Tierra','Lanzamiento desde el transbordador.'],['1990-02-10','Venus','Asistencia gravitacional.'],['1990-12-08','Tierra','Primer paso por la Tierra.'],['1992-12-08','Tierra','Segundo paso por la Tierra.'],['1995-12-07','Júpiter','Llega: entra en órbita y lanza la sonda atmosférica.']]},
{id:'cassini',n:'Cassini-Huygens',año:1997,tipo:'planeta',desc:'Trece años estudiando Saturno.',fases:[
 ['1997-10-15','Tierra','Lanzamiento.'],['1998-04-26','Venus','Primer paso por Venus.'],['1999-06-24','Venus','Segundo paso por Venus.'],['1999-08-18','Tierra','Paso por la Tierra.'],['2000-12-30','Júpiter','Sobrevuelo de Júpiter.'],['2004-07-01','Saturno','Entra en órbita de Saturno.'],['2017-09-15','Saturno','Final de la misión: entra en la atmósfera de Saturno.']]},
{id:'messenger',n:'MESSENGER',año:2004,tipo:'planeta',desc:'La primera en orbitar Mercurio.',fases:[
 ['2004-08-03','Tierra','Lanzamiento.'],['2005-08-02','Tierra','Paso por la Tierra.'],['2006-10-24','Venus','Primer paso por Venus.'],['2007-06-05','Venus','Segundo paso por Venus.'],['2011-03-18','Mercurio','Entra en órbita de Mercurio.']]},
{id:'newhorizons',n:'New Horizons',año:2006,tipo:'planeta',sale:true,desc:'El primer vistazo cercano a Plutón.',fases:[
 ['2006-01-19','Tierra','Lanzamiento, la más rápida hasta entonces.'],['2007-02-28','Júpiter','Asistencia gravitacional de Júpiter.'],['2015-07-14','Plutón','Primer sobrevuelo de Plutón.']]},
{id:'juno',n:'Juno',año:2011,tipo:'planeta',desc:'Estudia Júpiter desde una órbita polar.',fases:[
 ['2011-08-05','Tierra','Lanzamiento.'],['2013-10-09','Tierra','Asistencia gravitacional de la Tierra.'],['2016-07-05','Júpiter','Entra en órbita de Júpiter.']]},
{id:'curiosity',n:'Curiosity',año:2011,tipo:'planeta',desc:'El rover laboratorio de Marte.',fases:[
 ['2011-11-26','Tierra','Lanzamiento.'],['2012-08-06','Marte','Aterriza con la maniobra de la grúa aérea.']]},
{id:'perseverance',n:'Perseverance',año:2020,tipo:'planeta',desc:'Guarda muestras de Marte.',fases:[
 ['2020-07-30','Tierra','Lanzamiento.'],['2021-02-18','Marte','Aterriza en el cráter Jezero.']]},
{id:'apolo8',n:'Apolo 8',año:1968,tipo:'luna',desc:'Los primeros en orbitar la Luna.',fases:[
 ['1968-12-21',0,'Despegue con el Saturno V.'],['1968-12-24',.5,'Entra en órbita lunar y da diez vueltas.'],['1968-12-27',1,'Amerizaje en el Pacífico.']]},
{id:'apolo11',n:'Apolo 11',año:1969,tipo:'luna',desc:'Los primeros pasos en la Luna.',fases:[
 ['1969-07-16',0,'Despegue.'],['1969-07-20',.5,'Armstrong y Aldrin alunizan; Collins espera en órbita.'],['1969-07-24',1,'Regreso y amerizaje.']]},
{id:'apolo13',n:'Apolo 13',año:1970,tipo:'luna',desc:'El regreso imposible.',fases:[
 ['1970-04-11',0,'Despegue.'],['1970-04-13',.3,'Explota un tanque de oxígeno.'],['1970-04-15',.5,'Rodean la Luna sin alunizar.'],['1970-04-17',1,'Regresan sanos y salvos.']]},
{id:'apolo17',n:'Apolo 17',año:1972,tipo:'luna',desc:'La última visita del programa.',fases:[
 ['1972-12-07',0,'Despegue nocturno, el único del programa.'],['1972-12-11',.5,'Cernan y Schmitt alunizan.'],['1972-12-19',1,'Regreso.']]},
{id:'artemis2',n:'Artemis II',año:2026,tipo:'luna',desc:'Cuatro personas rodean la Luna.',fases:[
 ['2026-04-01',0,'Despegue del SLS con la nave Orión.'],['2026-04-06',.5,'Sobrevuelo lunar.'],['2026-04-10',1,'Regreso al Pacífico.']]}
];
const GRUPOS=[['stations','Estaciones (ISS, Tiangong)'],['visual','Más brillantes'],['gps-ops','GPS'],['weather','Clima'],['science','Ciencia'],['starlink','Starlink (muestra)']];

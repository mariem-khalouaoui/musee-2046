import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { gateBadge, isUnlocked, requireGame } from './gate.js';

const eras = [
 {year:2006,domain:"COMMUNICATION",title:"L'aube<br><em>numérique</em>",intro:"Le monde se connecte. Les technologies numériques commencent à transformer notre quotidien.",caption:"GALERIE 01 / LES PREMIERS PAS DU NUMÉRIQUE",theme:0x183d56,accent:0x7ce8f2,discoveries:["Téléphones mobiles et appareils photo numériques","L'essor du Web participatif","Les débuts des réseaux sociaux"],objects:[{name:"Le téléphone mobile",kind:"COMMUNICATION / 2006",desc:"Le téléphone mobile devient un compagnon du quotidien. Appels, SMS et premiers usages d'Internet mobile rapprochent les personnes.",impact:"Il prépare l'arrivée du smartphone et transforme durablement notre façon de communiquer."},{name:"L'appareil photo numérique",kind:"IMAGE / 2006",desc:"La photographie numérique rend la capture et le partage des images plus accessibles. Les clichés peuvent être visualisés immédiatement.",impact:"La photo devient un langage quotidien et ouvre la voie aux plateformes de partage."},{name:"Le Web participatif",kind:"INTERNET / 2006",desc:"Les internautes ne sont plus seulement lecteurs : ils publient, commentent et construisent des communautés en ligne.",impact:"Une nouvelle culture de la participation et de la création collective émerge."}]},
 {year:2016,domain:"OBJETS CONNECTÉS",title:"L'ère de la<br><em>connexion</em>",intro:"Les objets deviennent intelligents. Le numérique s'invite dans nos poches, nos maisons et nos déplacements.",caption:"GALERIE 02 / UN MONDE CONNECTÉ",theme:0x25465b,accent:0x8be2d1,discoveries:["Réalité virtuelle grand public","Objets connectés et maisons intelligentes","Applications mobiles et économie collaborative"],objects:[{name:"Le casque de réalité virtuelle",kind:"IMMERSION / 2016",desc:"Les casques de réalité virtuelle proposent de nouvelles façons de jouer, d'apprendre et de visiter des environnements simulés.",impact:"Ils ouvrent la voie à des expériences immersives dans la culture, la formation et la conception."},{name:"La montre connectée",kind:"OBJET CONNECTÉ / 2016",desc:"La montre connectée associe notifications, applications et suivi d'activité dans un objet porté au poignet.",impact:"Elle rapproche technologie personnelle, prévention et suivi du quotidien."},{name:"La maison connectée",kind:"HABITAT / 2016",desc:"Des appareils domestiques communiquent et peuvent être pilotés à distance pour améliorer confort et gestion de l'énergie.",impact:"Elle annonce des habitats plus adaptatifs et mieux maîtrisés."}]},
 {year:2026,domain:"IA",title:"L'intelligence<br><em>en action</em>",intro:"L'intelligence artificielle accélère la recherche et transforme la création, la santé et les services.",caption:"GALERIE 03 / LES OUTILS QUI NOUS AUGMENTENT",theme:0x263b66,accent:0x9eb8ff,discoveries:["IA générative et assistants intelligents","Médecine de précision et diagnostic assisté","Énergies renouvelables et mobilité électrique"],objects:[{name:"L'assistant intelligent",kind:"INTELLIGENCE ARTIFICIELLE / 2026",desc:"Les modèles d'IA générative aident à comprendre des sujets, produire des contenus, écrire du code et explorer des idées.",impact:"Ils redéfinissent les interactions entre humains et outils numériques, tout en posant des questions d'éthique et de fiabilité."},{name:"Le laboratoire de précision",kind:"SANTÉ / 2026",desc:"L'analyse de données et les outils d'aide à la décision soutiennent la recherche biomédicale et des parcours de soins plus personnalisés.",impact:"La médecine progresse vers une prévention et des traitements mieux adaptés aux individus."},{name:"Le réseau énergétique",kind:"TRANSITION / 2026",desc:"Les réseaux intelligents coordonnent production renouvelable, stockage et consommation pour mieux équilibrer l'électricité.",impact:"Ils facilitent l'intégration des énergies renouvelables et la transition énergétique."}]},
 {year:2036,domain:"MÉDECINE",title:"Les grandes<br><em>transformations</em>",intro:"L'innovation se met au service du vivant. Les villes, les soins et l'énergie évoluent vers plus de sobriété.",caption:"GALERIE 04 / RÉINVENTER NOTRE MONDE",theme:0x28564f,accent:0x9ce6b1,discoveries:["Quartiers autonomes en énergie","Médecine régénérative avancée — concept","Mobilités partagées et décarbonées"],objects:[{name:"Le quartier régénératif",kind:"VILLE / 2036 — VISION",desc:"Dans cette vision de 2036, les bâtiments produisent une partie de leur énergie, récupèrent l'eau et accueillent davantage de végétation.",impact:"Un urbanisme centré sur la résilience, la proximité et la qualité de vie devient un horizon collectif."},{name:"La bio-impression médicale",kind:"RECHERCHE / 2036 — VISION",desc:"Cette pièce prospective imagine des tissus biologiques conçus en laboratoire pour soutenir la recherche et certaines réparations médicales.",impact:"Elle symbolise le rapprochement entre ingénierie, biologie et médecine."},{name:"La mobilité partagée",kind:"TRANSPORT / 2036 — VISION",desc:"Des véhicules collectifs autonomes et électriques relient les quartiers en s'adaptant à la demande.",impact:"La mobilité devient un service coordonné qui réduit la dépendance à la voiture individuelle."}]},
 {year:2046,domain:"ENVIRONNEMENT",title:"Le futur<br><em>en héritage</em>",intro:"Bienvenue en 2046. Découvrez une vision d'une humanité qui met l'innovation au service d'un avenir durable et inclusif.",caption:"GALERIE 05 / LES RÉUSSITES DE L'HUMANITÉ",theme:0x51446c,accent:0xeacb8c,discoveries:["Une énergie propre et accessible à tous — vision","Des savoirs ouverts et accessibles partout","Une planète protégée par l'action collective"],objects:[{name:"Le soleil partagé",kind:"ÉNERGIE / 2046 — VISION",desc:"Cette installation imagine un réseau énergétique mondial coopératif, où stockage, production solaire et partage local rendent l'énergie plus accessible.",impact:"La réussite n'est pas seulement technologique : elle repose sur la coopération et l'accès équitable."},{name:"La bibliothèque universelle",kind:"CONNAISSANCE / 2046 — VISION",desc:"Un espace de savoir ouvert rassemble archives, expériences, langues et ressources pédagogiques accessibles à tous.",impact:"La connaissance devient un patrimoine commun transmis entre les générations."},{name:"Le pacte du vivant",kind:"BIODIVERSITÉ / 2046 — VISION",desc:"Cette œuvre symbolique représente des communautés qui restaurent les écosystèmes et suivent ensemble la santé du vivant.",impact:"Le progrès se mesure aussi à notre capacité à préserver les conditions de vie sur Terre."}]}
];

const domains=[
 {name:"ENVIRONNEMENT",exhibits:[
  {title:"La prise de conscience en réseau",description:"En 2006, le Web facilite la circulation d'informations et la mobilisation autour des enjeux environnementaux.",impact:"L'accès aux connaissances aide à faire émerger des actions collectives."},
  {title:"La maison économe",description:"En 2016, les objets connectés permettent de mieux piloter certains usages énergétiques du logement.",impact:"Le confort domestique commence à se conjuguer avec la maîtrise de la consommation."},
  {title:"Les énergies renouvelables",description:"En 2026, le solaire, l'éolien, le stockage et les réseaux intelligents accélèrent la transition énergétique.",impact:"La coordination devient essentielle pour intégrer une production renouvelable variable."},
  {title:"Le quartier régénératif",description:"Cette vision de 2036 imagine des quartiers sobres qui produisent de l'énergie, récupèrent l'eau et accueillent davantage de nature.",impact:"La ville cherche à restaurer le vivant plutôt qu'à seulement limiter ses impacts."},
  {title:"Le pacte du vivant",description:"Cette vision de 2046 représente des communautés qui restaurent les écosystèmes et suivent ensemble la biodiversité.",impact:"La protection du vivant devient une responsabilité partagée entre générations."}
 ]},
 {name:"SANTÉ ET MÉDECINE",exhibits:[
  {title:"L'imagerie médicale numérique",description:"En 2006, l'imagerie médicale numérique facilite l'archivage et le partage d'examens entre professionnels.",impact:"Les outils numériques soutiennent la coordination et le suivi des soins."},
  {title:"Le suivi de santé connecté",description:"En 2016, capteurs portables et applications permettent de suivre certaines données de santé au quotidien.",impact:"La prévention et le suivi à distance prennent davantage de place."},
  {title:"La médecine de précision",description:"En 2026, l'analyse de données aide la recherche et peut soutenir des diagnostics et traitements mieux adaptés.",impact:"La personnalisation progresse avec des exigences fortes de confidentialité et de validation."},
  {title:"La bio-impression médicale",description:"Cette vision de 2036 explore la fabrication de tissus biologiques en laboratoire pour la recherche et certaines réparations.",impact:"Elle illustre le rapprochement entre ingénierie, biologie et médecine."},
  {title:"Les soins accessibles à tous",description:"Cette vision de 2046 imagine des réseaux de prévention et de soins qui relient communautés, professionnels et savoirs médicaux.",impact:"Le progrès médical se mesure aussi à l'accès équitable et à la qualité des soins."}
 ]},
 {name:"EXPLORATION SPATIALE",exhibits:[
  {title:"Les premières explorations de Mars",description:"En 2006, les missions robotisées étudient Mars et préparent de nouvelles étapes de l'exploration planétaire.",impact:"Les sondes et robots étendent les connaissances humaines au-delà de la Terre."},
  {title:"Les lanceurs réutilisables",description:"En 2016, les fusées réutilisables font progresser les technologies de lancement et l'accès à l'espace.",impact:"La réutilisation ouvre la voie à des missions spatiales plus fréquentes."},
  {title:"Le retour vers la Lune",description:"En 2026, les programmes lunaires internationaux préparent de nouvelles missions habitées et robotiques.",impact:"La Lune redevient un terrain d'exploration et de coopération scientifique."},
  {title:"Un avant-poste lunaire",description:"Cette vision de 2036 imagine un habitat scientifique temporaire installé près du pôle Sud lunaire.",impact:"Une présence durable sur la Lune permettrait d'apprendre à vivre et travailler loin de la Terre."},
  {title:"Les missions habitées vers Mars",description:"Cette vision de 2046 imagine des missions habitées vers Mars, rendues possibles par des avancées scientifiques et une coopération internationale.",impact:"L'exploration spatiale repousse les frontières du savoir tout en exigeant une préparation considérable."}
 ]},
 {name:"INTELLIGENCE ARTIFICIELLE",exhibits:[
  {title:"Les premiers algorithmes d'apprentissage",description:"En 2006, les progrès de l'apprentissage automatique permettent aux logiciels de repérer des motifs dans de grandes quantités de données.",impact:"Ces méthodes posent les bases de systèmes capables d'accomplir des tâches de plus en plus complexes."},
  {title:"L'essor de l'apprentissage profond",description:"En 2016, l'apprentissage profond améliore la reconnaissance d'images, la compréhension de la parole et la traduction automatique.",impact:"Les machines interprètent mieux des données visuelles et sonores."},
  {title:"L'intelligence artificielle générative",description:"En 2026, les modèles génératifs peuvent aider à rédiger, créer des images, résumer et programmer.",impact:"Ces outils augmentent les capacités humaines tout en demandant vérification et discernement."},
  {title:"L'IA pour la recherche scientifique",description:"Cette vision de 2036 imagine des systèmes d'IA qui aident les équipes à explorer des hypothèses et analyser des données scientifiques.",impact:"L'IA accélère certaines recherches, sous le contrôle et le jugement des spécialistes."},
  {title:"Une IA explicable et responsable",description:"Cette vision de 2046 imagine des systèmes qui rendent leurs sources, limites et décisions compréhensibles.",impact:"La transparence et la responsabilité renforcent la confiance dans les outils d'IA."}
 ]},
 {name:"INNOVATIONS",exhibits:[
  {title:"Les innovations marquantes de 2006-2007",description:"Découvrez cinq innovations qui ont marqué cette période : AWS, le séquençage ADN NGS, Twitter, M-Pesa et le smartphone tactile.",impact:"Ces avancées ont transformé le cloud, la recherche génétique, les réseaux sociaux, les paiements mobiles et les usages du téléphone."},
  {title:"La réalité virtuelle grand public",description:"En 2016, les casques de réalité virtuelle proposent de nouvelles façons de jouer, d'apprendre et de visiter des environnements simulés.",impact:"Les expériences immersives ouvrent de nouvelles possibilités dans la culture et la formation."},
  {title:"Les technologies au quotidien",description:"En 2026, robots, objets connectés et nouveaux outils numériques transforment le travail et la vie quotidienne.",impact:"L'innovation rapproche les avancées techniques des usages concrets."},
  {title:"La ville adaptative",description:"Cette vision de 2036 imagine des bâtiments sobres, des mobilités partagées et des services urbains coordonnés.",impact:"Des innovations complémentaires contribuent à des villes plus vivables."},
  {title:"Le savoir partagé",description:"Cette vision de 2046 imagine des archives, des outils et des ressources éducatives accessibles à tous.",impact:"L'innovation prend tout son sens lorsqu'elle élargit l'accès au savoir et aux opportunités."}
 ]}
];

const documentaryVideos={
 ENVIRONNEMENT:{
  2006:"/videos/environment_2006_documentary_fr.mp4",
  2016:"/videos/environment_2016_documentary_fr.mp4",
  2036:"/videos/environment_2036_documentary_fr.mp4",
  2046:"/videos/environment_2046_documentary_fr.mp4"
 },
 "SANTÉ ET MÉDECINE":{
  2006:"/videos/health_2006_documentary_fr.mp4",
  2016:"/videos/health_2016_documentary_fr.mp4",
  2026:"/videos/health_2026_documentary_fr.mp4",
  2036:"/videos/health_2036_documentary_fr.mp4"
 },
 "INTELLIGENCE ARTIFICIELLE":{
  2016:"/videos/2016-IA.mp4",
  2026:"/videos/2026-IA.mp4"
 }
};

const canvas=document.querySelector('#scene');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x071426);scene.fog=new THREE.FogExp2(0x071426,.025);
const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,150);camera.position.set(0,2.5,11);
const ambient=new THREE.HemisphereLight(0x9bc9e8,0x152033,1.2);scene.add(ambient);
const keyLight=new THREE.DirectionalLight(0xffffff,2.2);keyLight.position.set(-5,10,8);keyLight.castShadow=true;scene.add(keyLight);
const room=new THREE.Group();scene.add(room);
const player=new THREE.Group();scene.add(player);
let penguinBody,penguinHead,penguinLeftWing,penguinRightWing,penguinLeftFoot,penguinRightFoot;
let current=0,selectedEra=0,selectedDomain=0,objects=[],portal,portalRing,roomLights=[],doorways=[],hubMode=true,eraHubMode=false,domainRoomMode=false,cameraYaw=0,keys={},pointer={down:false,x:0,y:0},raycaster=new THREE.Raycaster(),mouse=new THREE.Vector2();
const mat=(color,metalness=.25,roughness=.42)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
function addBox(parent,w,h,d,x,y,z,material){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function createPenguin(){
 const black=new THREE.MeshStandardMaterial({color:0x101a25,roughness:.72});
 const white=new THREE.MeshStandardMaterial({color:0xf4f7f4,roughness:.5});
 const gold=new THREE.MeshStandardMaterial({color:0xf2a83b,roughness:.42});
 const eye=new THREE.MeshStandardMaterial({color:0x101216,roughness:.25});
 const part=(geometry,material,x,y,z,sx,sy,sz,parent=player)=>{
  const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
 };
 penguinBody=part(new THREE.SphereGeometry(1,24,18),black,0,.92,0,.58,.82,.47);
 part(new THREE.SphereGeometry(1,24,18),white,0,.94,-.405,.43,.63,.105);
 penguinHead=new THREE.Group();penguinHead.position.set(0,1.7,-.015);player.add(penguinHead);
 part(new THREE.SphereGeometry(1,20,16),black,0,0,0,.48,.46,.43,penguinHead);
 for(const side of [-1,1]){
  part(new THREE.SphereGeometry(1,16,12),white,side*.18,.05,-.39,.14,.16,.07,penguinHead);
  part(new THREE.SphereGeometry(1,16,12),eye,side*.18,.06,-.45,.065,.075,.035,penguinHead);
 }
 const beak=part(new THREE.ConeGeometry(.15,.28,5),gold,0,-.12,-.52,1,1,1,penguinHead);beak.rotation.x=-Math.PI/2;
 penguinLeftWing=part(new THREE.SphereGeometry(1,16,12),black,-.55,1.02,-.015,.16,.48,.23);
 penguinRightWing=part(new THREE.SphereGeometry(1,16,12),black,.55,1.02,-.015,.16,.48,.23);
 penguinLeftFoot=part(new THREE.SphereGeometry(1,16,12),gold,-.22,.13,-.25,.23,.12,.34);
 penguinRightFoot=part(new THREE.SphereGeometry(1,16,12),gold,.22,.13,-.25,.23,.12,.34);
 player.scale.setScalar(.78);
 penguinHead.rotation.y=Math.PI-.55;
}
function positionPenguin(){
 const forward=new THREE.Vector3(Math.sin(cameraYaw),0,-Math.cos(cameraYaw));
 const right=new THREE.Vector3(Math.cos(cameraYaw),0,Math.sin(cameraYaw));
 player.position.copy(camera.position).addScaledVector(right,1.5).addScaledVector(forward,5.1);
 player.position.y=0;
 player.rotation.y=-cameraYaw;
}
function clearRoom(){while(room.children.length){const o=room.children[0];room.remove(o);o.traverse?.(n=>{n.geometry?.dispose();if(n.material){const materials=Array.isArray(n.material)?n.material:[n.material];materials.forEach(m=>{m.map?.dispose();m.dispose()})}})}objects=[];roomLights=[];doorways=[]}
function makeLabel(text,x,y,z,color){
 const c=document.createElement('canvas');c.width=1024;c.height=256;
 const ctx=c.getContext('2d'),label=text.toUpperCase();ctx.fillStyle='#'+color.toString(16).padStart(6,'0');ctx.textAlign='center';ctx.textBaseline='middle';
 let fontSize=140;ctx.font=`bold ${fontSize}px Arial`;
 while(ctx.measureText(label).width>960&&fontSize>32){fontSize-=2;ctx.font=`bold ${fontSize}px Arial`}
 ctx.fillText(label,512,128,960);
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=renderer.capabilities.getMaxAnisotropy();
 const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));
 sprite.position.set(x,y,z);sprite.scale.set(3.4,.85,1);room.add(sprite);return sprite
}
function glowingDoor(parent, era, index, angle, radius, doorLabel=String(era.year)){
 const g=new THREE.Group();g.position.set(Math.cos(angle)*radius,0,Math.sin(angle)*radius);g.rotation.y=-angle+Math.PI/2;parent.add(g);
 const white=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:2.8,metalness:.25,roughness:.2});
 const soft=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.13,side:THREE.DoubleSide,depthWrite:false});
 const frame=new THREE.Group();g.add(frame);
 const left=new THREE.Mesh(new THREE.BoxGeometry(.12,3.7,.18),white);left.position.set(-1.12,1.85,0);frame.add(left);
 const right=left.clone();right.position.x=1.12;frame.add(right);
 const top=new THREE.Mesh(new THREE.BoxGeometry(2.35,.12,.18),white);top.position.set(0,3.7,0);frame.add(top);
 const bottom=new THREE.Mesh(new THREE.BoxGeometry(2.35,.09,.18),white);bottom.position.set(0,.05,0);frame.add(bottom);
 const portalSurface=new THREE.Mesh(new THREE.PlaneGeometry(2.12,3.52),new THREE.MeshBasicMaterial({color:era.accent,transparent:true,opacity:.16,side:THREE.DoubleSide}));portalSurface.position.set(0,1.86,-.02);frame.add(portalSurface);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(1.22,.025,8,64),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9}));ring.position.set(0,1.85,.1);ring.scale.set(.9,1.45,1);frame.add(ring);
 const label=makeLabel(doorLabel,0,4.35,0,0xffffff);g.add(label);
 const light=new THREE.PointLight(0xffffff,2.2,8);light.position.set(0,2,1);g.add(light);roomLights.push(light);
 const hit=new THREE.Mesh(new THREE.PlaneGeometry(2.5,4.2),new THREE.MeshBasicMaterial({transparent:true,opacity:0,side:THREE.DoubleSide}));hit.position.set(0,1.9,.14);hit.userData={doorIndex:index};g.add(hit);doorways.push(hit);
 return g;
}
function buildMuseumBackdrop(){
 const wallMaterial=new THREE.MeshStandardMaterial({color:0x12243a,metalness:.48,roughness:.48,side:THREE.DoubleSide});
 const wall=new THREE.Mesh(new THREE.CylinderGeometry(18.6,18.6,7.4,96,1,true),wallMaterial);
 wall.position.y=3.55;wall.receiveShadow=true;room.add(wall);
 const stone=mat(0x1b2e45,.7,.32);
 const trim=new THREE.MeshStandardMaterial({color:0x7897ad,emissive:0x243b50,emissiveIntensity:.7,metalness:.75,roughness:.25});
 for(let i=0;i<20;i++){
  const a=-Math.PI/2+Math.PI/20+i*Math.PI*2/20;
  const x=Math.cos(a)*18.15,z=Math.sin(a)*18.15;
  const pillar=new THREE.Mesh(new THREE.CylinderGeometry(.2,.3,7.25,10),stone);
  pillar.position.set(x,3.55,z);pillar.castShadow=true;pillar.receiveShadow=true;room.add(pillar);
 }
 const lowerRim=new THREE.Mesh(new THREE.TorusGeometry(18.35,.13,10,128),trim);
 lowerRim.rotation.x=Math.PI/2;lowerRim.position.y=.2;room.add(lowerRim);
 const upperRim=new THREE.Mesh(new THREE.TorusGeometry(18.35,.2,12,128),trim);
 upperRim.rotation.x=Math.PI/2;upperRim.position.y=7.25;room.add(upperRim);
 for(let i=0;i<5;i++){
  const era=eras[i],a=Math.PI*2*i/5-Math.PI/2+Math.PI/5;
  const bay=new THREE.Group();
  bay.position.set(Math.cos(a)*18.25,0,Math.sin(a)*18.25);
  bay.rotation.y=-a+Math.PI/2;room.add(bay);
  addBox(bay,3.5,4.6,.24,0,3.45,0,mat(era.theme,.55,.32));
  const accent=new THREE.MeshStandardMaterial({color:era.accent,emissive:era.accent,emissiveIntensity:.45,metalness:.65,roughness:.25});
  addBox(bay,.07,4.5,.1,-1.72,3.45,-.18,accent);
  addBox(bay,.07,4.5,.1,1.72,3.45,-.18,accent);
  addBox(bay,3.5,.07,.1,0,5.7,-.18,accent);
  const exhibit=new THREE.Mesh(new THREE.OctahedronGeometry(.64,1),new THREE.MeshStandardMaterial({color:era.accent,emissive:era.accent,emissiveIntensity:.24,metalness:.7,roughness:.24}));
  exhibit.position.set(0,2.7,-.35);bay.add(exhibit);
  makeLabel(era.domain,bay.position.x,6.35,bay.position.z,era.accent);
 }
}
function buildHub(){
 clearRoom();hubMode=true;eraHubMode=false;domainRoomMode=false;
 scene.fog.color.setHex(0x071426);scene.background.setHex(0x030914);ambient.color.setHex(0xc9e6ff);
 const floorMat=mat(0x0b1728,.75,.26);const floor=new THREE.Mesh(new THREE.CircleGeometry(20,96),floorMat);floor.rotation.x=-Math.PI/2;floor.position.y=-.16;floor.receiveShadow=true;room.add(floor);
 const grid=new THREE.GridHelper(40,80,0x56718f,0x243b56);grid.position.y=-.12;room.add(grid);
 buildMuseumBackdrop();
 const floorRing=new THREE.Mesh(new THREE.TorusGeometry(7.7,.045,10,128),new THREE.MeshStandardMaterial({color:0x7ce8f2,emissive:0x7ce8f2,emissiveIntensity:.65,metalness:.7,roughness:.24}));floorRing.rotation.x=Math.PI/2;floorRing.position.y=-.04;room.add(floorRing);
 const centerRing=new THREE.Mesh(new THREE.TorusGeometry(2.25,.035,12,120),new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:1.4}));centerRing.rotation.x=Math.PI/2;centerRing.position.y=.03;room.add(centerRing);
 const core=new THREE.Mesh(new THREE.IcosahedronGeometry(.85,2),new THREE.MeshStandardMaterial({color:0x9bdfff,emissive:0x7acfff,emissiveIntensity:.65,metalness:.8,roughness:.15,wireframe:true}));core.position.y=1.6;room.add(core);objects.push(core);core.userData={artifactIndex:0};
 const coreLight=new THREE.PointLight(0x8edfff,2.5,16);coreLight.position.set(0,2,0);room.add(coreLight);roomLights.push(coreLight);
 const hubTitle=makeLabel('TIME MUSEUM  /  CINQ ÉPOQUES À EXPLORER',0,5.2,0,0xffffff);hubTitle.scale.set(7,.9,1);
 const radius=9.5;
 eras.forEach((era,i)=>{const a=(Math.PI*2*i/5)-Math.PI/2;glowingDoor(room,era,i,a,radius)});
 for(let i=0;i<320;i++){const a=Math.random()*Math.PI*2,r=3+Math.random()*13;const dot=new THREE.Mesh(new THREE.SphereGeometry(.018,5,5),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55}));dot.position.set(Math.cos(a)*r,Math.random()*5,Math.sin(a)*r);room.add(dot)}
 camera.position.set(0,3.4,17);cameraYaw=0;positionPenguin();updateHubUI();
}
function buildEra(index){
 clearRoom();hubMode=false;eraHubMode=true;domainRoomMode=false;current=index;const era=eras[index];scene.fog.color.setHex(era.theme);scene.background.setHex(0x071426);ambient.color.setHex(era.accent);
 const floor=new THREE.Mesh(new THREE.CircleGeometry(16,96),mat(0x0b1728,.72,.3));floor.rotation.x=-Math.PI/2;floor.position.y=-.16;room.add(floor);
 const grid=new THREE.GridHelper(32,64,era.accent,0x243b56);grid.position.y=-.12;room.add(grid);
 const wall=new THREE.Mesh(new THREE.CylinderGeometry(15,15,7.2,80,1,true),new THREE.MeshStandardMaterial({color:era.theme,metalness:.45,roughness:.5,side:THREE.DoubleSide}));wall.position.y=3.45;room.add(wall);
 const trim=new THREE.MeshStandardMaterial({color:era.accent,emissive:era.accent,emissiveIntensity:.65,metalness:.7,roughness:.25});
 for(let i=0;i<15;i++){const a=i*Math.PI*2/15,x=Math.cos(a)*14.65,z=Math.sin(a)*14.65;const column=new THREE.Mesh(new THREE.CylinderGeometry(.16,.24,7,8),mat(0x1b2e45,.7,.32));column.position.set(x,3.45,z);room.add(column)}
 const outerRing=new THREE.Mesh(new THREE.TorusGeometry(14.8,.12,10,128),trim);outerRing.rotation.x=Math.PI/2;outerRing.position.y=7;room.add(outerRing);
 const floorRing=new THREE.Mesh(new THREE.TorusGeometry(6.6,.045,10,128),trim);floorRing.rotation.x=Math.PI/2;floorRing.position.y=-.04;room.add(floorRing);
 const yearLabel=makeLabel(String(era.year)+'  /  CINQ SALLES À EXPLORER',0,6.1,-13.9,era.accent);yearLabel.scale.set(6,.8,1);
 const center=new THREE.Mesh(new THREE.IcosahedronGeometry(.8,2),new THREE.MeshStandardMaterial({color:era.accent,emissive:era.accent,emissiveIntensity:.35,metalness:.7,roughness:.2,wireframe:true}));center.position.y=1.5;room.add(center);
 const centerLight=new THREE.PointLight(era.accent,2,12);centerLight.position.set(0,2,0);room.add(centerLight);roomLights.push(centerLight);
 const radius=7.8;
 domains.forEach((domain,i)=>{const a=Math.PI*2*i/domains.length-Math.PI/2;glowingDoor(room,era,i,a,radius,domain.name)});
 updateEraHubUI(index);camera.position.set(0,3.4,11);cameraYaw=0;positionPenguin();
}
function buildDomainRoom(index,domainIndex){
 clearRoom();hubMode=false;eraHubMode=false;domainRoomMode=true;current=index;selectedDomain=domainIndex;const era=eras[index],domain=domains[domainIndex],exhibit=domain.exhibits[index];scene.fog.color.setHex(era.theme);scene.background.setHex(0x071426);ambient.color.setHex(era.accent);
 const floor=mat(0x101f32,.55,.35);addBox(room,18,.25,34,0,-.25,-3,floor);
 const wall=mat(era.theme,.35,.5);addBox(room,18,7,.35,0,3.25,-19,wall);addBox(room,.35,7,34,-9,3.25,-2,wall);addBox(room,.35,7,34,9,3.25,-2,wall);
 const trim=new THREE.MeshStandardMaterial({color:era.accent,emissive:era.accent,emissiveIntensity:.7,metalness:.6});
 for(let z=-17;z<12;z+=5){addBox(room,.06,6,.06,-8.7,3.1,z,trim);addBox(room,.06,6,.06,8.7,3.1,z,trim)}
 for(let x=-7;x<=7;x+=2.8)addBox(room,.035,.02,28,x,.02,-3,trim);
 addBox(room,18,.2,34,0,6.8,-3,mat(0x0c1a2b,.3,.55));
 makeLabel(era.year+'  /  '+domain.name,0,5.4,-18.7,era.accent);
 addBox(room,3.2,.72,2.8,0,.36,-5,mat(0x24364b,.65,.28));
 const artifactGeometry=domainIndex===0?new THREE.TorusKnotGeometry(.62,.17,72,10):domainIndex===1?new THREE.IcosahedronGeometry(.86,1):domainIndex===2?new THREE.OctahedronGeometry(.9,1):domainIndex===3?new THREE.SphereGeometry(.82,24,16):new THREE.DodecahedronGeometry(.86,1);
 const artifact=new THREE.Mesh(artifactGeometry,new THREE.MeshStandardMaterial({color:era.accent,metalness:.68,roughness:.22,emissive:era.accent,emissiveIntensity:.32,wireframe:index===4&&domainIndex===2}));
 artifact.position.set(0,1.65,-5);artifact.castShadow=true;artifact.userData={artifactIndex:0};room.add(artifact);objects.push(artifact);
 const halo=new THREE.Mesh(new THREE.TorusGeometry(1.18,.02,8,64),new THREE.MeshBasicMaterial({color:era.accent,transparent:true,opacity:.75}));halo.rotation.x=Math.PI/2;halo.position.set(0,1.18,-5);room.add(halo);
 makeLabel(exhibit.title,0,3.15,-5,era.accent);
 const exhibitLight=new THREE.PointLight(era.accent,1.8,9);exhibitLight.position.set(0,2.5,-5);room.add(exhibitLight);roomLights.push(exhibitLight);
 const positions=[];for(let i=0;i<500;i++)positions.push((Math.random()-.5)*18,Math.random()*7,(Math.random()-.5)*32-2);
 const particlesGeo=new THREE.BufferGeometry();particlesGeo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));room.add(new THREE.Points(particlesGeo,new THREE.PointsMaterial({color:era.accent,size:.035,transparent:true,opacity:.75})));
 const returnLight=new THREE.PointLight(0xffffff,1.5,8);returnLight.position.set(0,3,10);room.add(returnLight);roomLights.push(returnLight);
 updateDomainRoomUI(index,domainIndex);camera.position.set(0,2.5,11);cameraYaw=0;positionPenguin();
}
function updateDomainRoomUI(i,domainIndex){
 const era=eras[i],domain=domains[domainIndex],exhibit=domain.exhibits[i],nextRoom=domains[domainIndex+1];
 document.documentElement.style.setProperty('--cyan','#'+era.accent.toString(16).padStart(6,'0'));
 document.querySelector('.section-label').textContent='POINTS CLÉS / '+era.year;
 document.querySelector('#hallBtn').textContent='↶ RETOUR AUX SALLES';
 document.querySelector('#hallBtn').classList.add('visible');
 document.querySelector('#yearTop').textContent=era.year;
 document.querySelector('#eraTitle').textContent=domain.name;
 document.querySelector('#eraIntro').textContent=exhibit.description;
 document.querySelector('#sceneCaption').textContent='SALLE '+String(domainIndex+1).padStart(2,'0')+' / '+domain.name+' — '+era.year;
 document.querySelector('#progressFill').style.width=((i+1)/eras.length*100)+'%';
 document.querySelector('#progressText').textContent='ÉPOQUE '+String(i+1).padStart(2,'0')+' / 05 · SALLE '+String(domainIndex+1).padStart(2,'0')+' / 05';
 document.querySelector('#eraCount').textContent=String(domainIndex+1).padStart(2,'0')+' — 05';
 document.querySelector('.eyebrow').innerHTML=`${era.year} <span>•</span> SALLE 0${domainIndex+1} / 05`;
 document.querySelector('#discoveryList').innerHTML=era.discoveries.map((d,n)=>`<div class="discovery"><b>0${n+1}</b><span>${d}</span></div>`).join('');
 document.querySelector('#nextBtnText').textContent=nextRoom?'SALLE SUIVANTE · '+nextRoom.name:i<eras.length-1?'ÉPOQUE SUIVANTE · '+eras[i+1].year:'RECOMMENCER · 2006';
 document.querySelector('#toast').textContent='Cliquez sur l’installation pour découvrir son histoire.';
}
function updateEraHubUI(i){
 const era=eras[i];
 document.documentElement.style.setProperty('--cyan','#'+era.accent.toString(16).padStart(6,'0'));
 document.querySelector('#hallBtn').textContent='↶ RETOUR AUX ANNÉES';
 document.querySelector('#hallBtn').classList.add('visible');
 document.querySelector('#yearTop').textContent=era.year;
 document.querySelector('#eraTitle').innerHTML=era.title;
 document.querySelector('#eraIntro').textContent='Pour '+era.year+', explorez les cinq salles thématiques de cette époque. Choisissez une salle dans la liste ou par sa porte.';
 document.querySelector('#sceneCaption').textContent='ÉPOQUE '+era.year+' / CINQ SALLES';
 document.querySelector('#progressFill').style.width=((i+1)/eras.length*100)+'%';
 document.querySelector('#progressText').textContent=era.year+' · 5 SALLES À EXPLORER';
 document.querySelector('#eraCount').textContent=String(i+1).padStart(2,'0')+' — 05';
 document.querySelector('.eyebrow').innerHTML=`ÉPOQUE ${era.year} <span>•</span> CINQ SALLES`;
 document.querySelector('.section-label').textContent='TOUTES LES SALLES';
 document.querySelector('#discoveryList').innerHTML=domains.map((domain,n)=>`<button class="discovery menu-choice domain-choice${n===selectedDomain?' selected':''}" type="button" data-domain="${n}" aria-pressed="${n===selectedDomain}"><b>0${n+1}</b><span>${domain.name}</span></button>`).join('');
 document.querySelector('#nextBtnText').textContent='ENTRER DANS '+domains[selectedDomain].name;
 document.querySelector('#toast').textContent='Explorez chaque salle de '+era.year+'; le bouton Retour aux années ramène au choix des époques.';
}
function updateHubUI(){
 document.documentElement.style.setProperty('--cyan','#7ce8f2');
 document.querySelector('#yearTop').textContent='ANNÉES';
 document.querySelector('#eraTitle').innerHTML='Choisissez<br><em>une époque</em>';
 document.querySelector('#eraIntro').textContent='Choisissez une année dans le menu ou entrez par sa porte. Chaque époque comprend les cinq mêmes salles thématiques, avec une ambiance et des découvertes adaptées.';
 document.querySelector('#sceneCaption').textContent='HALL CENTRAL / PORTES 2006 — 2046';
 document.querySelector('#progressFill').style.width='0%';
 document.querySelector('#progressText').textContent='CHOISISSEZ UNE ANNÉE';
 document.querySelector('#eraCount').textContent='00 — 05';
 document.querySelector('.eyebrow').innerHTML='HALL CENTRAL <span>•</span> 2046';
 document.querySelector('.section-label').textContent='CHOISIR UNE ÉPOQUE';
 document.querySelector('#hallBtn').classList.remove('visible');
 document.querySelector('#discoveryList').innerHTML=eras.map((e,i)=>`<button class="discovery menu-choice era-choice${i===selectedEra?' selected':''}" type="button" data-era="${i}" aria-pressed="${i===selectedEra}"><b>0${i+1}</b><span>${e.year}</span>${gateBadge(e.year)}</button>`).join('');
 document.querySelector('#nextBtnText').textContent=(isUnlocked(eras[selectedEra].year)?'ENTRER EN ':'JOUER POUR ENTRER EN ')+eras[selectedEra].year;
 document.querySelector('#toast').textContent='Choisissez une année dans la liste ou cliquez sur sa porte.';
}
function showArtifact(i){
 const exhibit=domains[selectedDomain].exhibits[current],domain=domains[selectedDomain],era=eras[current],video=document.querySelector('#roomVideo'),videoContainer=document.querySelector('#roomVideoContainer'),videoPath=documentaryVideos[domain.name]?.[era.year];
 document.querySelector('#modalKicker').textContent=domain.name+' / '+era.year;
 document.querySelector('#modalTitle').textContent=exhibit.title;
 document.querySelector('#modalDescription').textContent=exhibit.description;
 document.querySelector('#modalImpact').textContent=exhibit.impact;
 document.querySelector('#innovationArchiveLink').hidden=selectedDomain!==4||current!==0;
 if(videoPath){
  document.querySelector('#roomVideoTitle').textContent='DOCUMENTAIRE / '+domain.name+' / '+era.year;
  video.setAttribute('aria-label','Documentaire '+domain.name.toLowerCase()+' '+era.year);
  video.src=videoPath;
  videoContainer.hidden=false;
  video.load();
 }else{
  videoContainer.hidden=true;
 }
 document.querySelector('#objectModal').classList.add('open');
 document.querySelector('#objectModal').setAttribute('aria-hidden','false');
}
function closeArtifact(){
 const video=document.querySelector('#roomVideo');
 video.pause();
 video.removeAttribute('src');
 video.load();
 document.querySelector('#roomVideoContainer').hidden=true;
 document.querySelector('#objectModal').classList.remove('open');
 document.querySelector('#objectModal').setAttribute('aria-hidden','true');
}
function enterEraNow(i){current=i;selectedEra=i;selectedDomain=0;closeArtifact();buildEra(current)}
/* Barrière : une époque ne s'ouvre qu'après réussite de son jeu « Break the Future » (voir gate.js) */
function enterEra(i){const year=eras[i].year;if(isUnlocked(year)){enterEraNow(i);return}closeArtifact();requireGame(year,()=>enterEraNow(i),()=>{if(hubMode)updateHubUI()})}
function enterDomainRoom(eraIndex,domainIndex){current=eraIndex;selectedEra=eraIndex;selectedDomain=domainIndex;closeArtifact();buildDomainRoom(current,selectedDomain)}
function nextEra(){closeArtifact();if(hubMode){enterEra(selectedEra);return}if(eraHubMode){enterDomainRoom(current,selectedDomain);return}if(selectedDomain<domains.length-1){enterDomainRoom(current,selectedDomain+1);return}if(current<eras.length-1){enterEra(current+1);return}enterEra(0)}
document.querySelector('#discoveryList').addEventListener('click',e=>{const choice=e.target.closest('[data-era]');if(choice){selectedEra=Number(choice.dataset.era);updateHubUI();return}const domainChoice=e.target.closest('[data-domain]');if(domainChoice){selectedDomain=Number(domainChoice.dataset.domain);updateEraHubUI(current)}});
document.querySelector('#nextBtn').addEventListener('click',nextEra);document.querySelector('#hallBtn').addEventListener('click',()=>{closeArtifact();if(domainRoomMode)buildEra(current);else buildHub()});document.querySelector('#modalClose').addEventListener('click',closeArtifact);document.querySelector('#helpBtn').addEventListener('click',()=>document.querySelector('#helpModal').classList.add('open'));document.querySelector('#helpClose').addEventListener('click',()=>document.querySelector('#helpModal').classList.remove('open'));
window.addEventListener('keydown',e=>{const key=e.key.toLowerCase();if(key.startsWith('arrow'))e.preventDefault();keys[key]=true;if(e.key==='Escape'){closeArtifact();document.querySelector('#helpModal').classList.remove('open')}});window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
canvas.addEventListener('pointerdown',e=>{pointer.down=true;pointer.x=e.clientX;pointer.y=e.clientY});window.addEventListener('pointerup',()=>pointer.down=false);window.addEventListener('pointermove',e=>{if(pointer.down){cameraYaw-=(e.clientX-pointer.x)*.003;pointer.x=e.clientX;pointer.y=e.clientY}});
canvas.addEventListener('click',e=>{const r=canvas.getBoundingClientRect();mouse.x=((e.clientX-r.left)/r.width)*2-1;mouse.y=-((e.clientY-r.top)/r.height)*2+1;raycaster.setFromCamera(mouse,camera);
 if(hubMode||eraHubMode){const doors=raycaster.intersectObjects(doorways,false);if(doors.length){if(hubMode)enterEra(doors[0].object.userData.doorIndex);else enterDomainRoom(current,doors[0].object.userData.doorIndex);return}}
 const hits=raycaster.intersectObjects(objects,false);if(hits.length&&domainRoomMode&&hits[0].object.userData.artifactIndex>=0)showArtifact(hits[0].object.userData.artifactIndex)});
function animate(t){requestAnimationFrame(animate);const time=t*.001;objects.forEach((o,i)=>{o.rotation.y=time*.35+i*.7;o.rotation.x=Math.sin(time*.5+i)*.12;o.position.y=(hubMode?1.6:1.65)+Math.sin(time*1.3+i)*.13});roomLights.forEach((l,i)=>l.intensity=(hubMode?2.0:1.5)+Math.sin(time*1.5+i)*.45);
 const forward=(keys.w||keys.z||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0),side=(keys.d||keys.arrowright?1:0)-(keys.a||keys.q||keys.arrowleft?1:0);if(forward||side){const v=new THREE.Vector3(side,0,-forward).applyAxisAngle(new THREE.Vector3(0,1,0),cameraYaw).multiplyScalar(.11);camera.position.add(v);camera.position.x=THREE.MathUtils.clamp(camera.position.x,-7.5,7.5);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-15,12)}
 positionPenguin();const walking=Boolean(forward||side),stride=walking?Math.sin(time*10):Math.sin(time*1.6)*.04;penguinBody.position.y=.92+Math.abs(stride)*.035;penguinHead.rotation.y=Math.PI-.55+Math.sin(time*1.3)*.035;penguinLeftWing.rotation.z=stride*.22;penguinRightWing.rotation.z=-stride*.22;penguinLeftFoot.rotation.x=stride*.5;penguinRightFoot.rotation.x=-stride*.5;
 const look=new THREE.Vector3(Math.sin(cameraYaw)*8,2.4,camera.position.z-Math.cos(cameraYaw)*8);camera.lookAt(look);renderer.render(scene,camera)}
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2))});
createPenguin();buildHub();animate(0);setTimeout(()=>document.querySelector('#toast').classList.add('hide'),9000);

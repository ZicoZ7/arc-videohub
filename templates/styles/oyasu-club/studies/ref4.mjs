// Oyasu Club - original shot plan measured against the fourth supplied cut.
// Exact picture frame boundaries: 0, 100, 177, 256, 335, 412, 502, 613.
// Native Classic actors and fitted Oyasu garments only. No reference imagery included.
export default {id:'ref4',title:'Golden Sun / Blue Hour',fps:30,shots:[
 {name:'Golden shades above the alpine village',frames:100,world:'mountain',light:'day',feature:'sun-face',fadeIn:1.6,
  actors:[
   {id:'male-punk',outfit:'alpine-club-red',p:[-4.1,0,-4.7],yaw:0.4,action:'ski',v:[.36,0,.2],gear:'goggles'},
   {id:'female-casual',outfit:'snow-day-blue',p:[3.4,0,-7.1],yaw:-.6,action:'ski',v:[-.22,0,.32],gear:'goggles'},
   {id:'male-adventurer',outfit:'alpine-club-forest',p:[1.7,0,-3.2],yaw:1,action:'walk',v:[.18,0,.12]}],
  eye:[5,9,25],endEye:[3.5,9.1,23.8],aim:[0,9,-14],endAim:[0,9.35,-15],fov:45},
 {name:'Red chairs and music on the alpine terrace',frames:77,world:'deck',light:'day',
  actors:[
   {id:'male-casual-2',outfit:'alpine-club-forest',p:[-1.15,0,0.1],yaw:1.1,action:'sit',gear:'sunglasses'},
   {id:'male-hoodie',outfit:'alpine-club-red',p:[1.1,0,0.05],yaw:-.95,action:'sit',gear:'beanie'},
   {id:'female-formal',outfit:'snow-day-wine',p:[0,0,-1.4],yaw:.1,action:'sit',gear:'sunglasses'}],
  eye:[.30,1.55,4.2],endEye:[.48,1.60,3.95],aim:[0,.94,-.55],endAim:[0,.97,-.65],fov:57},
 {name:'Mirrored goggles and silver headphones',frames:79,world:'slope',light:'blue',
  actors:[{id:'male-hoodie',outfit:'alpine-club-red',p:[0,0,0],yaw:.55,action:'headphone',gear:'headphones'}],
  eye:[.72,1.71,1.68],endEye:[.63,1.71,1.56],aim:[0,1.46,0],endAim:[.025,1.50,0],fov:42},
 {name:'Blue-hour mountain listening session',frames:79,world:'deck',light:'blue',
  actors:[
   {id:'male-casual-2',outfit:'alpine-club-forest',p:[-1.3,0,-.38],yaw:.85,action:'sit',gear:'sunglasses'},
   {id:'female-formal',outfit:'snow-day-blue',p:[-.48,0,-1.25],yaw:.2,action:'sit',gear:'beanie'},
   {id:'male-hoodie',outfit:'alpine-club-red',p:[1.2,0,.0],yaw:-1,action:'sit',gear:'headphones'},
   {id:'male-punk',outfit:'alpine-club-brown',p:[.55,0,-1.5],yaw:-.35,action:'sit',gear:'beanie'}],
  eye:[-.3,2.2,10.4],endEye:[.12,2.0,9.8],aim:[0,1.03,-2.5],endAim:[0,1.1,-2.6],fov:51},
 {name:'Alpine village balcony celebration',frames:77,world:'village',light:'night',
  actors:[
   {id:'female-punk',outfit:'alpine-club-pink',p:[-1.5,0,-.7],yaw:.4,action:'cheer',gear:'beanie'},
   {id:'male-adventurer',outfit:'alpine-club-brown',p:[1.35,0,-.6],yaw:-.4,action:'cheer',gear:'goggles'},
   {id:'male-casual-2',outfit:'snow-day-blue',p:[-.3,0,-2.3],yaw:.2,action:'talk',gear:'beanie'},
   {id:'female-formal',outfit:'alpine-club-ivory',p:[.7,0,-3.2],yaw:-.4,action:'cheer',gear:'sunglasses'}],
  eye:[1.45,3.15,6.7],endEye:[1.05,3.05,6.45],aim:[0,1,-4.6],endAim:[-.2,1.2,-4.8],fov:56},
 {name:'Midnight carve through the lit fir trees',frames:90,world:'forest',light:'night',
  actors:[{id:'male-hoodie',outfit:'alpine-club-red',p:[-.9,0,-.3],yaw:.65,action:'snowboard',v:[.76,0,.73],gear:'goggles'}],
  eye:[2.7,1.82,4.7],endEye:[4.62,1.70,6.53],aim:[-.8,1.02,-.2],endAim:[1.37,.98,1.87],fov:54},
 {name:'Sparkling snowy ridge and the cobalt horizon',frames:111,world:'ridge',light:'night',fadeOut:1.3,
  actors:[{id:'male-hoodie',outfit:'alpine-club-red',p:[0,0,0],yaw:Math.PI,action:'lean',gear:'goggles'}],
  eye:[1.2,3.15,7.6],endEye:[.55,3.0,7.2],aim:[0,2.3,-9.8],endAim:[0,2.45,-10],fov:52},
]};

// Oyasu Club — private-reference shot reconstruction. Native 24 fps and exact 457 picture frames.
// Original Classic actors + Oyasu garment palette, reusable locations only; no reference footage.
const a=(id,outfit,p,yaw,action,gear,v)=>({id,outfit,p,yaw,action,...(gear?{gear}:{}),...(v?{v}:{})});
export default {id:'ref2',title:'Alpine After Hours',fps:24,shots:[
 {name:'Midnight guardian over the alpine basin',frames:85,world:'mountain',light:'blue',feature:'snow-face',featureVariant:'masked-giant',actors:[],
  eye:[5,9,25],endEye:[4.2,8.8,23.4],aim:[0,9,-14],endAim:[0,9,-14.4],fov:48,roll:-.15,endRoll:-.10,fadeIn:.82},
 {name:'Three friends at the parked coupe',frames:57,world:'car',light:'blue',actors:[
  a('male-hoodie','snow-day-black',[-1.65,0,.55],.52,'talk','beanie'),
  a('male-punk','snow-day-wine',[-.62,0,1.52],-.64,'idle','goggles'),
  a('male-casual-2','snow-day-blue',[1.70,0,.85],-1.16,'talk','beanie')],
  eye:[.15,1.2,6.45],endEye:[.35,1.24,6.2],aim:[0,1.65,0],endAim:[0,1.64,0],fov:49},
 {name:'Quiet blue hour above the village lights',frames:60,world:'ridge',light:'night',actors:[
  a('male-casual-2','snow-day-blue',[.8,0,.1],Math.PI-.48,'sit','beanie')],
  eye:[2.25,2.15,3.65],endEye:[2.42,2.12,3.73],aim:[-.38,1.28,-2.7],endAim:[-.2,1.3,-3.05],fov:49},
 {name:'Forest powder carve',frames:64,world:'slope',light:'blue',actors:[
  a('male-adventurer','alpine-club-forest',[0,0,0],-.6,'snowboard','goggles',[.74,0,.18])],
  eye:[2.7,.96,3.4],endEye:[4.67,.88,3.88],aim:[.0,1.0,0],endAim:[1.97,1.0,.48],fov:47,roll:.09,endRoll:.04},
 {name:'Firelit chalet lounge',frames:59,world:'cabin',light:'warm',actors:[
  a('male-hoodie','alpine-club-forest',[-.96,0,.42],.48,'sit','beanie'),
  a('male-punk','snow-day-blue',[.37,0,-.12],-.25,'game','headphones'),
  a('female-casual','alpine-club-brown',[-.12,0,-.98],.38,'sit',null)],
  eye:[2.65,2.36,3.32],endEye:[2.48,2.28,3.05],aim:[-.15,1.02,-.4],endAim:[-.12,1.02,-.48],fov:56},
 {name:'Gondola gaming above the night peaks',frames:58,world:'lift',light:'night',actors:[
  a('male-hoodie','alpine-club-red',[0,0,0],.13,'game','goggles')],
  eye:[.66,1.45,2.75],endEye:[.55,1.41,2.65],aim:[0,1.10,0],endAim:[.02,1.08,0],fov:51},
 {name:'Walk through the resort after the run',frames:74,world:'village',light:'day',actors:[
  a('male-hoodie','snow-day-black',[-.65,0,-.96],.05,'walk','sunglasses',[0,0,.62]),
  a('male-punk','snow-day-wine',[.65,0,-1.05],-.05,'walk','beanie',[0,0,.62])],
  eye:[0,1.09,3.7],endEye:[0,1.14,5.61],aim:[0,1.15,-.88],endAim:[0,1.17,1.03],fov:48,fadeOut:.48}
]};

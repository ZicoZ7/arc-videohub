// Oyasu Club — Alpine after dark. Original cast/geometry and wardrobe, not copied reference imagery.
// Cuts from locally inspected source: 122, 212, 303, 392, 483, 569, 656, 751 frames.
const a=(id,outfit,p,yaw,action,gear,v)=>({id,outfit,p,yaw,action,...(gear?{gear}:{}),...(v?{v}:{})});
export default {
  id:'ref5',title:'Alpine After Dark',fps:30,
  shots:[
    // A cold blue overcast sky, snowy mountain with playful wraparound glasses,
    // and tiny resort buildings and trees giving the exaggerated peak its scale.
    {name:'The alpine icon',frames:122,world:'mountain',light:'blue',feature:'snow-face',
      actors:[],eye:[-2.1,3.8,13],endEye:[-.65,4.05,11.7],aim:[0,7.5,-17],endAim:[0,7.8,-17],fov:41,fadeIn:.85},
    // Camera on the terrace rather than pressed against the group. Night sky and
    // the open valley stay readable behind the four distinct winter-club friends.
    {name:'Moonlit terrace with friends',frames:90,world:'deck',light:'night',
      actors:[
        a('male-hoodie','alpine-club-forest',[-1.05,0,.25],.72,'sit','goggles'),
        a('female-formal','snow-day-blue',[1.05,0,.12],-.85,'sit','goggles'),
        a('male-adventurer','alpine-club-red',[-.6,0,-1.45],.36,'drink','beanie'),
        a('female-casual','snow-day-wine',[.7,0,-1.55],-.48,'talk','beanie')],
      eye:[-.3,2.25,5.5],endEye:[.7,2.18,5.15],aim:[0,1.05,-1.2],endAim:[0,1.1,-1.2],fov:47},
    // Tight two-person fashion moment outside the warm lodge. Both eyelines turn
    // toward one another. One red Alpine Club, one dark green — visibly distinct.
    {name:'Outside the chalet',frames:91,world:'village',light:'blue',
      actors:[
        a('female-punk','alpine-club-red',[-.49,0,.06],.16,'lean','goggles'),
        a('male-casual-2','alpine-club-forest',[.43,0,-.04],-.59,'talk','goggles')],
      eye:[-.08,1.47,2.85],endEye:[.12,1.55,2.65],aim:[0,1.33,0],endAim:[0,1.38,0],fov:38},
    // Sparkling cherry-red convertible at the resort. Allow foreground highlights,
    // passengers, chrome and backdrop all to remain visible during a gentle glide.
    {name:'The midnight ride',frames:89,world:'car',light:'blue',
      actors:[
        a('male-adventurer','snow-day-blue',[-.50,.35,0],0,'sit','sunglasses'),
        a('female-casual','alpine-club-brown',[.50,.35,0],.09,'sit','sunglasses')],
      eye:[4.1,2.4,5.2],endEye:[3.55,2.1,4.85],aim:[0,.9,-.1],endAim:[0,.96,-.1],fov:42},
    // Warm shop sign, timber frontage and two friends talking in softly lit snow,
    // with enough framing vertically to show their feet and the illuminated facade.
    {name:'Late-night burger stop',frames:91,world:'burger',light:'warm',
      actors:[
        a('male-punk','snow-day-wine',[-.53,0,.25],.53,'talk','beanie'),
        a('female-formal','snow-day-blue',[.56,0,-.04],-.56,'drink','beanie'),
        a('male-hoodie','alpine-club-black',[2.15,0,-2.2],-.25,'walk','beanie',[-.18,0,0])],
      eye:[2.7,1.7,5.9],endEye:[2.22,1.67,5.55],aim:[0,1.43,-.5],endAim:[0,1.47,-.5],fov:45},
    // Ski action: clear snow contact, carve across the ridge, camera tracking from
    // the front-quarter instead of oscillating. Real scene motion comes from the cast.
    {name:'Night ski descent',frames:86,world:'slope',light:'night',
      actors:[a('male-adventurer','alpine-club-red',[-.55,.02,-1.2],.1,'ski','goggles',[.42,0,.93])],
      eye:[3.5,1.78,4.8],endEye:[4.53,1.63,7.04],aim:[-.55,.9,-1.2],endAim:[.65,.87,1.47],fov:48},
    // A low, sweeping side view across glittering icy ridges; the red rider has
    // room in the frame ahead of the movement and stays grounded throughout.
    {name:'Glittering blue ridge',frames:87,world:'ridge',light:'night',
      actors:[a('male-adventurer','alpine-club-red',[-.85,.02,-.3],.78,'snowboard','goggles',[.68,0,.33])],
      eye:[-3.2,1.28,5.05],endEye:[-1.22,1.41,5.99],aim:[-.8,.86,-.3],endAim:[1.1,.83,.66],fov:46},
    // Rear-following powder trail between snow-laden trees. Original resort arch
    // and warm practical lighting establish a clear destination beyond the riders.
    {name:'The forest gate',frames:95,world:'forest',light:'night',
      actors:[
        a('male-casual-2','snow-day-blue',[.45,.02,.6],Math.PI,'snowboard','goggles',[0,0,-1.16]),
        a('female-punk','alpine-club-red',[-.74,.02,-.15],Math.PI,'snowboard','goggles',[0,0,-1.35])],
      eye:[.2,1.85,5.0],endEye:[.05,1.65,1.43],aim:[0,1.05,-3.4],endAim:[0,1.05,-6.8],fov:48,fadeOut:.87}
  ]
};

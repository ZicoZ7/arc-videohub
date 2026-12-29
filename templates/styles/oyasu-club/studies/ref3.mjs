/* Oyasu Club native 24fps shot study — alpine resort winter fantasy, 526 frames.
 * Original staged cast and scenery; frame-exact edit rhythm of the supplied reference.
 * Audio is a separate private showcase mix. No source media embedded here. */
const actor=(id,outfit,p,yaw,action,extra={})=>({id,outfit,p,yaw,action,...extra});
const P=Math.PI;
export default {
  id:'ref3', title:'Oyasu Club | Midnight Mountain Sessions', fps:24,
  shots:[
    {
      name:'The mountain wears goggles', frames:98, world:'mountain', light:'day', feature:'snow-face', fadeIn:2.1,
      eye:[5,9,25], endEye:[3.8,9.2,24.1], aim:[0,9,-14], endAim:[0,9.25,-14], fov:43,
      actors:[
        actor('male-hoodie','snow-day-blue',[-2.8,0,-6],.32,'ski',{v:[.72,0,.6],gear:'goggles'}),
        actor('female-casual','alpine-club-red',[3.5,0,-8],-.36,'ski',{v:[-.45,0,.55],gear:'goggles'}),
        actor('male-adventurer','alpine-club-forest',[.7,0,-12],.12,'ski',{v:[.35,0,.48],gear:'goggles'})
      ]
    },
    {
      name:'Morning magazine under the duvet', frames:74, world:'bed', light:'warm',
      eye:[-.18,4.0,1.55], endEye:[.06,3.84,1.45], aim:[0,.67,0], endAim:[0,.73,0], fov:42,
      actors:[actor('male-hoodie','snow-day-black',[0,0,0],0,'read',{gear:'beanie'})]
    },
    {
      name:'Ruby alpine lens portrait', frames:56, world:'ridge', light:'day',
      eye:[.09,1.56,1.64], endEye:[.16,1.63,1.54], aim:[0,1.52,.01], endAim:[0,1.56,.015], fov:37,
      actors:[actor('male-punk','snow-day-wine',[0,0,0],.08,'idle',{gear:'goggles'})]
    },
    {
      name:'Boarder carves through the blue slope', frames:53, world:'slope', light:'blue',
      eye:[.4,1.75,8.5], endEye:[1,1.82,8.3], aim:[0,.95,-4.2], endAim:[.7,1.07,-3.7], fov:50,
      actors:[actor('male-punk','snow-day-wine',[-2.7,0,-12],.8,'snowboard',{v:[2.35,0,3.75],gear:'goggles'})]
    },
    {
      name:'Browsing vinyl in the wooden record chalet', frames:33, world:'shop', light:'warm',
      eye:[2.55,1.56,3.65], endEye:[2.25,1.55,3.55], aim:[-.15,1.08,0], endAim:[-.16,1.11,-.09], fov:46,
      actors:[actor('male-adventurer','alpine-club-navy',[-.65,0,.05],1.16,'lean',{gear:'beanie'})]
    },
    {
      name:'Two friends on the starry-night chairlift', frames:73, world:'lift', light:'night',
      eye:[.04,1.75,5.3], endEye:[.5,1.8,5.45], aim:[0,1.12,-.05], endAim:[.1,1.14,-.05], fov:42,
      actors:[
        actor('male-punk','snow-day-wine',[-.57,0,0],.08,'sit',{gear:'goggles'}),
        actor('female-casual','alpine-club-forest',[.57,0,0],-.12,'sit',{gear:'goggles'})
      ]
    },
    {
      name:'Airborne snowboard over the mountain', frames:66, world:'slope', light:'blue',
      eye:[-.1,.72,7.4], endEye:[.35,.76,7.65], aim:[0,3.95,-1.3], endAim:[1.1,4.13,-1.2], fov:46,
      actors:[actor('male-punk','alpine-club-red',[-1.6,4.6,-1.3],.98,'jump',{v:[1.35,.1,.10],gear:'goggles'})]
    },
    {
      name:'Night terrace with friends beneath the pines', frames:73, world:'deck', light:'night', fadeOut:1.5,
      eye:[.2,2.75,9.5], endEye:[.3,2.65,9.85], aim:[0,2.45,-1.7], endAim:[0,2.48,-1.8], fov:46,
      actors:[
        actor('male-hoodie','alpine-club-forest',[-1.45,0,0],.22,'sit',{gear:'beanie'}),
        actor('female-formal','alpine-club-red',[-.47,0,.13],.12,'sit',{gear:'beanie'}),
        actor('male-casual-2','alpine-club-navy',[.54,0,.12],-.12,'sit',{gear:'beanie'}),
        actor('female-punk','alpine-club-forest',[1.53,0,0],-.25,'sit',{gear:'beanie'})
      ]
    }
  ]
};

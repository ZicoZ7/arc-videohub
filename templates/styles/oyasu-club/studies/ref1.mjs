// Original reference-led Oyasu winter club montage. Visible picture is exactly 658 frames.
// All subjects are native Classic humans in the two existing Oyasu outfit collections.
const cast=(id,outfit,p,yaw=0,action='idle',gear='goggles',v)=>({id,outfit,p,yaw,action,gear,...(v?{v}:{})});
export default {
  id:'ref1', title:'Snow Mountain Club | Winter Resort', fps:30,
  shots:[
    {name:'Snow-king mountain over the village',frames:116,world:'mountain',light:'blue',feature:'snow-face',fadeIn:0.72,
      actors:[],eye:[4.9,9.7,25],endEye:[2.5,10.2,23],aim:[0,8.6,-17],endAim:[0,9.5,-17.5],fov:43},
    {name:'Ready for the piste – low-angle outfit detail',frames:50,world:'slope',light:'day',
      actors:[cast('male-adventurer','alpine-club-ivory',[.16,0,.18],-.18,'ski','goggles'),cast('male-casual-2','snow-day-blue',[-.86,0,-.48],.2,'idle','goggles')],
      eye:[-.35,.62,2.4],endEye:[-.20,.78,2.42],aim:[.12,1.32,.02],fov:49},
    {name:'Blue fleece and mirrored goggles between the pines',frames:49,world:'forest',light:'blue',
      actors:[cast('male-punk','snow-day-blue',[0,0,0],.07,'idle','goggles')],
      eye:[.08,1.48,1.65],endEye:[.21,1.54,1.58],aim:[0,1.48,0],endAim:[0,1.53,0],fov:37},
    {name:'Après-ski friends on the chalet terrace',frames:63,world:'deck',light:'day',
      actors:[cast('male-adventurer','alpine-club-brown',[-.51,0,0],.17,'talk','goggles'),cast('male-casual-2','alpine-club-red',[.51,0,-.02],-.17,'idle','goggles')],
      eye:[-.21,.85,3.9],endEye:[.10,.91,3.8],aim:[0,1.10,-.03],fov:43},
    {name:'Red rider – uphill carve and board lift',frames:75,world:'slope',light:'day',
      actors:[cast('male-hoodie','alpine-club-red',[-.45,.10,-.4],-.64,'snowboard','goggles',[.32,0,.62])],
      eye:[-.34,.78,4.3],endEye:[.2,.88,5.0],aim:[0,1.05,-.21],endAim:[.32,1.17,.72],fov:46},
    {name:'Two riders racing towards the alpine valley',frames:43,world:'slope',light:'day',
      actors:[cast('male-adventurer','alpine-club-red',[-.85,0,-.8],Math.PI-.12,'ski','goggles',[-.05,0,-1.3]),cast('male-punk','snow-day-blue',[.86,0,-.48],Math.PI+.13,'snowboard','goggles',[.10,0,-1.3])],
      eye:[0,2.5,5.4],endEye:[0,2.32,3.75],aim:[0,.82,-2.35],endAim:[0,.75,-4.15],fov:50},
    {name:'Tubing race past colourful village chalets',frames:55,world:'village',light:'day',
      actors:[cast('male-casual-2','snow-day-blue',[0,0,-.6],0,'tube','beanie',[0,0,1.7]),cast('female-casual','alpine-club-navy',[-1.32,0,-2.5],.06,'tube','beanie',[0,0,1.25]),cast('male-punk','alpine-club-forest',[1.17,0,-2.0],-.07,'tube','beanie',[0,0,1.2])],
      eye:[.20,1.45,5.9],endEye:[.05,1.5,6.2],aim:[0,.70,-1.0],endAim:[0,.70,.15],fov:51},
    {name:'The club gathers on the snowy overlook',frames:68,world:'ridge',light:'blue',
      actors:[cast('male-punk','alpine-club-forest',[-1.0,0,.3],.15,'cheer','goggles'),cast('female-casual','alpine-club-pink',[-.43,0,-.92],.2,'idle','goggles'),cast('male-adventurer','alpine-club-red',[.35,0,-.87],-.18,'talk','goggles'),cast('female-formal','snow-day-blue',[.99,0,.15],-.28,'cheer','goggles'),cast('male-hoodie','alpine-club-brown',[0,0,.76],0,'snowboard','goggles')],
      eye:[-.22,2.15,6.0],endEye:[.22,2.03,5.7],aim:[0,1.0,-.4],fov:50},
    {name:'Forest slalom – two riders thread snow-covered firs',frames:63,world:'forest',light:'day',
      actors:[cast('male-adventurer','alpine-club-red',[-.77,0,-.58],Math.PI-.24,'snowboard','goggles',[-.13,0,-1.1]),cast('male-casual-2','alpine-club-red',[.8,0,-.12],Math.PI+.22,'ski','goggles',[.22,0,-1.0])],
      eye:[0,2.3,5.1],endEye:[.18,2.08,3.05],aim:[0,.72,-2.4],endAim:[.05,.74,-4.6],fov:48},
    {name:'Warm terrace party above the snow village',frames:76,world:'deck',light:'blue',fadeOut:.70,
      actors:[cast('male-hoodie','snow-day-blue',[-1.06,0,-.12],.24,'cheer','beanie'),cast('female-punk','alpine-club-pink',[-.40,0,-.15],.15,'talk','beanie'),cast('male-adventurer','alpine-club-red',[.40,0,-.10],-.2,'cheer','beanie'),cast('female-formal','snow-day-wine',[1.12,0,-.13],-.15,'drink','beanie')],
      eye:[.18,1.86,5.55],endEye:[-.34,1.78,5.30],aim:[0,1.05,-.52],fov:49},
  ]
};

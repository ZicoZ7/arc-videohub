// The approved Bodyweight Day training-stage colors. Paper cards retain their own stock.
export const GYM_STAGE_COLORS=Object.freeze({milky:'#e4e5e5',cream:'#eee1c6',blueprint:'#263d50'});
export function gymStageColor(choice='milky'){return GYM_STAGE_COLORS[choice]||GYM_STAGE_COLORS.milky;}
export function gymPageStage(){return gymStageColor(new URLSearchParams(globalThis.location?.search||'').get('background')==='cream'?'cream':'milky');}

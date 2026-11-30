import {guideLayers,PALETTE} from './layout.mjs';
const rect=b=>`x="${b.x}" y="${b.y}" width="${b.width}" height="${b.height}"`;
const media='/public/showroom';
export function stageMarkup(model,theme='neutral') {
  let content='';
  for(const layer of guideLayers(model)) {
    if(!layer.visible)continue;
    const isDemo=theme==='messenger';
    // Product media keeps its own transparent edges/chrome; never tint or wrap it.
    const demoHidden=isDemo&&(layer.id.includes('-frame-')||['chat-guide','alerts-guide','goal-guide'].includes(layer.id));
    if(!demoHidden)content+=`<rect ${rect(layer)} fill="${layer.color}" data-layer="${layer.id}"/>`;
    if(!layer.id.endsWith('-guide'))continue;
    const slot=model.slots.find(s=>`${s.id}-guide`===layer.id);
    const image=theme==='messenger'?{game:'pixabay-pacman-7024232.png',chat:'messenger/chat.webp',alerts:'messenger/follow.webp',goal:'messenger/goal.webp'}[slot.id]:null;
    if(image) content+=`<image ${rect(slot)} href="${media}/${image}" preserveAspectRatio="xMidYMid meet"/>`;
    else content+=`<text x="${slot.x+slot.width/2}" y="${slot.y+38}" text-anchor="middle" dominant-baseline="middle" fill="${PALETTE.text}" font-family="Arial,sans-serif" font-size="24" font-weight="700">${slot.label}</text>`;
    if(theme==='messenger'&&model.options.frame&&['game','camera'].includes(slot.id))content+=`<image ${rect(slot)} href="${media}/messenger/frame.webp" preserveAspectRatio="xMidYMid meet"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" role="img" aria-label="${theme==='neutral'?'Free OBS setup guides':'Retro Messenger product demonstration'}" data-stage-svg>${content}</svg>`;
}

const topic=(id,name,deep,paper,ink,gold)=>({id,name,desc:`${name}: giấy sáng, men gốm và khung ảnh cùng tông.`,swatch:[deep,paper,gold],themeColor:deep,vars:{'--jade':deep,'--jade-deep':deep,'--paper':paper,'--ink':ink,'--gold':gold,'--sh-bg':paper,'--sh-surface':paper,'--sh-panel':paper,'--sh-ink':ink,'--sh-accent':deep,'--sh-accent-ink':'#fff9ed','--sh-foil':gold,'--sh-soft':'#d8cfbb'}});
export const topics=[topic('tra-sen','Trà sen','#163d34','#f7f2e7','#253b31','#d7bb7a'),topic('bach-tra','Bạch trà','#243d53','#f6f3eb','#263b4c','#d7bc85'),topic('hong-tra','Hồng trà','#553327','#f9f0e4','#493427','#ddbf87')];
export function bindTeaArt(ctx){
 const update=()=>{const id=topics.some(t=>t.id===ctx.topic)?ctx.topic:'tra-sen';document.querySelectorAll('[data-tea-art]').forEach(img=>{img.src=`/_e/themes/am-tra/art/${img.dataset.teaArt}-${id}.webp`;});};
 update();ctx.on('topic',update);
}

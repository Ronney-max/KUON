export const spiceLevels=['Chef’s recommendation','No chilli','Mild','Medium','Hot'];
export function preparationOptions(item){
 if(/dessert|sweet/i.test(item.category))return ['Chef’s recommendation','Served warm','Served chilled','Custom request'];
 if(/burrata|salad|starter/i.test(item.name+' '+item.category))return ['Chef’s recommendation','Dressing on the side','Custom request'];
 return ['Chef’s recommendation','Grilled','Pan-seared','Roasted','Steamed','Custom request'];
}
export function isSteak(item){return /steak|ribeye|sirloin|fillet of beef|beef fillet/i.test(item.name)}
export const donenessLevels=['Chef’s recommendation','Rare','Medium rare','Medium','Medium well','Well done'];
export function resolveMealPreferences(input,items){
 if(input===undefined)return [];
 if(!Array.isArray(input)||input.length>20)throw new Error('Choose up to 20 customised dishes.');
 return input.map(p=>{
  if(!p||typeof p!=='object')throw new Error('Invalid dish preference.');
  const item=items.find(i=>i.id===p.itemId&&i.type==='food'&&i.available);
  if(!item)throw new Error('A selected dish is no longer available. Please return to the menu to update your selection.');
  if(!Number.isInteger(p.quantity)||p.quantity<1||p.quantity>12)throw new Error('Choose 1–12 portions per dish.');
  if(!preparationOptions(item).includes(p.preparation)||!spiceLevels.includes(p.spice))throw new Error('Choose a valid preparation and spice preference.');
  if(isSteak(item)&&!donenessLevels.includes(p.doneness))throw new Error('Choose how you would like your steak cooked.');
  const text=(key,max)=>{if(p[key]===undefined)return '';if(typeof p[key]!=='string'||p[key].length>max)throw new Error('Please shorten your dish preferences.');return p[key].trim()};
  return {itemId:item.id,name:item.name,unitPrice:item.price,quantity:p.quantity,preparation:p.preparation,spice:p.spice,doneness:isSteak(item)?p.doneness:'',sides:text('sides',150),allergies:text('allergies',300),notes:text('notes',300)};
 });
}

export function resolveWinePreferences(input,items){
 if(input===undefined)return [];
 if(!Array.isArray(input)||input.length>10)throw new Error('Choose up to 10 wines for your experience.');
 const seen=new Set();
 return input.map(p=>{
  if(!p||typeof p!=='object')throw new Error('Invalid wine preference.');
  const item=items.find(i=>i.id===p.itemId&&i.type==='wine'&&i.available);
  if(!item)throw new Error('A selected wine is no longer available. Please update your experience.');
  if(seen.has(item.id))throw new Error('Combine quantities for the same wine.');seen.add(item.id);
  if(!Number.isInteger(p.quantity)||p.quantity<1||p.quantity>12)throw new Error('Choose 1–12 units per wine.');
  if(p.notes!==undefined&&(typeof p.notes!=='string'||p.notes.length>300))throw new Error('Keep wine notes within 300 characters.');
  return {itemId:item.id,name:item.name,unitPrice:item.price,quantity:p.quantity,notes:(p.notes||'').trim()};
 });
}

export function getMoodDishes(items,mood){
 const food=items.filter(item=>item.type==='food'&&item.available!==false);
 if(mood==='sweet')return food.filter(item=>/dessert|sweet|pudding|cake|fondant|chocolate|ice cream/i.test(item.category+' '+item.name));
 if(mood==='fresh')return food.filter(item=>/starter|salad|burrata|fish|coastal|vegetable/i.test(item.category+' '+item.name));
 return food.filter(item=>/main|grill|roast|stew|rice|pasta|ugali/i.test(item.category+' '+item.name));
}
export function getPairingWines(items,plate){
 const match=plate==='light'?/\bwhite\b|\bsauvignon blanc\b|\bchardonnay\b|\bpinot grigio\b|\bros[eé]\b/i:/\bred\b|\bcabernet\b|\bmerlot\b|\bshiraz\b|\bsyrah\b|\bmalbec\b/i;
 return items.filter(item=>item.type==='wine'&&item.available!==false&&match.test(item.category+' '+item.name+' '+item.description));
}

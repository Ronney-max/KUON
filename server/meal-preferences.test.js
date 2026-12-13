import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveWinePreferences,resolveMealPreferences,preparationOptions,isSteak} from '../shared/meal-preferences.js';
import {seed} from './seed.js';
const preference={itemId:'dish-1',quantity:2,preparation:'Grilled',spice:'Mild',doneness:'Medium',sides:' Ugali ',allergies:'No nuts',notes:'Sauce separately'};
test('food preferences validate current dishes and use trusted names and prices',()=>{
 const [saved]=resolveMealPreferences([{...preference,name:'Fake',unitPrice:0}],seed);
 assert.equal(saved.name,seed[0].name);assert.equal(saved.unitPrice,seed[0].price);assert.equal(saved.sides,'Ugali');assert.equal(saved.doneness,'Medium');
 assert.deepEqual(resolveMealPreferences(undefined,seed),[]);
 for(const change of [{itemId:'wine-1'},{itemId:'missing'},{quantity:0},{quantity:1.5},{quantity:13},{preparation:'Unknown'},{spice:'Unknown'},{doneness:'Unknown'},{allergies:'x'.repeat(301)}])assert.throws(()=>resolveMealPreferences([{...preference,...change}],seed));
 assert.throws(()=>resolveMealPreferences([preference],seed.map(i=>({...i,available:false}))));
 assert.throws(()=>resolveMealPreferences(Array(21).fill(preference),seed));
 assert.throws(()=>resolveMealPreferences('bad',seed));
});
test('preparation choices suit desserts and starters, with steak doneness only for steak',()=>{
 assert.ok(preparationOptions(seed.find(i=>i.id==='dish-4')).includes('Served chilled'));
 assert.ok(!preparationOptions(seed.find(i=>i.id==='dish-4')).includes('Grilled'));
 assert.ok(preparationOptions(seed.find(i=>i.id==='dish-3')).includes('Dressing on the side'));
 assert.equal(isSteak(seed[0]),true);assert.equal(isSteak(seed[1]),false);
 const [fish]=resolveMealPreferences([{...preference,itemId:'dish-2',doneness:'Rare'}],seed);assert.equal(fish.doneness,'');
});

test('wine preferences use trusted availability and pricing with optional selection',()=>{
 const wine={itemId:'wine-1',quantity:2,notes:' Pair with the main ',name:'Fake',unitPrice:0};
 assert.deepEqual(resolveWinePreferences(undefined,seed),[]);
 const [saved]=resolveWinePreferences([wine],seed);assert.equal(saved.name,'The house red');assert.equal(saved.unitPrice,4500);assert.equal(saved.notes,'Pair with the main');
 for(const change of [{itemId:'dish-1'},{itemId:'missing'},{quantity:0},{quantity:1.5},{quantity:13},{notes:'x'.repeat(301)}])assert.throws(()=>resolveWinePreferences([{...wine,...change}],seed));
 assert.throws(()=>resolveWinePreferences([wine,wine],seed));
 assert.throws(()=>resolveWinePreferences([wine],seed.map(i=>({...i,available:false}))));
 assert.throws(()=>resolveWinePreferences('bad',seed));
});

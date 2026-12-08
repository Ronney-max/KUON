import test from 'node:test';
import assert from 'node:assert/strict';
import {getMoodDishes,getPairingWines} from '../src/food-inspiration.js';
import {seed} from './seed.js';

test('food inspiration uses available menu items and respects the selected mood',()=>{
 assert.deepEqual(getMoodDishes(seed,'sweet').map(i=>i.id),['dish-4']);
 assert.ok(getMoodDishes(seed,'fresh').some(i=>i.id==='dish-3'));
 assert.ok(getMoodDishes(seed,'comfort').some(i=>i.id==='dish-1'));
 const withoutDessert=seed.map(i=>i.id==='dish-4'?{...i,available:false}:i);
 assert.deepEqual(getMoodDishes(withoutDessert,'sweet'),[]);
 assert.ok(getMoodDishes(seed,'comfort').every(i=>i.type==='food'));
});

test('wine suggestions use the current matching collection without fabricating an option',()=>{
 assert.deepEqual(getPairingWines(seed,'rich').map(i=>i.id),['wine-1']);
 assert.deepEqual(getPairingWines(seed,'light').map(i=>i.id),['wine-2']);
 assert.deepEqual(getPairingWines(seed.filter(i=>i.id!=='wine-2'),'light'),[]);
 assert.deepEqual(getPairingWines(seed.map(i=>({...i,available:false})),'rich'),[]);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {pageForPath,routes} from '../src/routes.js';
test('fine dining replaces separate menu and wine destinations while preserving old links',()=>{
 assert.equal(routes.menu,'/fine-dining');
 for(const path of ['/fine-dining','/fine-dining/','/menu','/menu/','/wine-and-dine','/wine-and-dine/'])assert.equal(pageForPath(path),'menu');
 assert.equal(pageForPath('/bookings'),'bookings');assert.equal(pageForPath('/unknown'),'missing');
});

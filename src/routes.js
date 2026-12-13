export const routes={home:'/',story:'/our-story',menu:'/fine-dining',merch:'/merchandise',bookings:'/bookings',admin:'/admin'};
export function pageForPath(path){
 const clean=path.replace(/\/$/,'')||'/';
 if(['/menu','/wine-and-dine'].includes(clean))return 'menu';
 return Object.keys(routes).find(key=>routes[key]===clean)||'missing';
}

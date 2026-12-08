import React,{useEffect,useRef,useState} from 'react';
import {ChefHat,Flame,Leaf,Cookie,Soup,Wine,Heart,RefreshCw} from 'lucide-react';
import {getMoodDishes,getPairingWines} from './food-inspiration.js';

export function KitchenMotion({className=''}){
 const ref=useRef(null),[visible,setVisible]=useState(false);
 useEffect(()=>{if(!('IntersectionObserver' in window))return;const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{rootMargin:'30px'});if(ref.current)observer.observe(ref.current);return()=>observer.disconnect()},[]);
 return <div ref={ref} className={'kitchen-motion '+className} data-active={visible} aria-hidden="true"><div className="kitchen-motion-group"><Leaf className="kitchen-leaf"/><div className="kitchen-pot"><span className="kitchen-steam"><i/><i/><i/></span><Soup/></div><Heart className="kitchen-heart"/></div></div>;
}

export function KitchenNote(){
 return <aside className="kitchen-note"><KitchenMotion/><span className="handwritten">A pinch of heritage.<br/>A whole lot of heart.</span></aside>;
}

const moods=[{id:'comfort',label:'Comfort food',Icon:Flame},{id:'fresh',label:'Fresh & bright',Icon:Leaf},{id:'sweet',label:'Sweet tooth',Icon:Cookie}];
const money=n=>'KSh '+Number(n).toLocaleString();
export function FoodMoodWidget({items,onChoose,embedded=false}){
 const [mood,setMood]=useState('comfort'),[index,setIndex]=useState(0);
 const matches=getMoodDishes(items,mood),dish=matches.length?matches[index%matches.length]:null;
 return <section className={'food-playground'+(embedded?' food-playground-embedded':'')} aria-label="Find a dish for your mood"><div className="food-playground-heading"><div><span className="eyebrow"><ChefHat size={18}/> A LITTLE HELP FROM THE KITCHEN</span><h2>What are you <em>craving?</em></h2><p>Pick your mood. We’ll find you a little menu inspiration.</p></div><KitchenMotion/></div><div className="craving-layout"><div className="craving-options"><div className="food-mood-buttons" role="group" aria-label="Choose a food mood">{moods.map(({id,label,Icon})=><button type="button" key={id} aria-pressed={mood===id} onClick={()=>{setMood(id);setIndex(0)}}><Icon size={20}/>{label}</button>)}</div><span className="handwritten craving-note">Go on, follow your appetite.</span></div><div className="craving-result" aria-live="polite" aria-atomic="true">{dish?<><button className="craving-image" type="button" onClick={()=>onChoose(dish)} aria-label={'Discover '+dish.name}>{dish.image?<img src={dish.image} alt={dish.name} loading="lazy" width="320" height="280"/>:<span className="craving-photo-placeholder"><Soup size={55}/><span>Fresh from the kitchen</span></span>}</button><div><span className="category">FROM THE CURRENT MENU</span><h3>{dish.name}</h3><p>{dish.description}</p><strong>{money(dish.price)}</strong><div className="craving-actions"><button type="button" className="button" onClick={()=>onChoose(dish)}>Meet this dish</button>{matches.length>1&&<button type="button" className="another-bite" onClick={()=>setIndex(i=>i+1)}><RefreshCw size={16}/>Another bite</button>}</div></div></>:<p className="food-widget-empty">{items.length?'No dishes listed for this mood just yet. Try another craving.':'Menu inspiration will appear when the kitchen finishes loading.'}</p>}</div></div></section>;
}

export function WinePairingWidget({items,onChoose}){
 const [plate,setPlate]=useState('rich');const wines=getPairingWines(items,plate),wine=wines[0];
 return <aside className="pairing-playground" aria-label="Wine pairing inspiration"><div className="pairing-intro"><span className="eyebrow"><Wine size={18}/> A LITTLE PAIRING PLAY</span><h3>Your plate.<br/><em>Its plus-one.</em></h3><p>Pairing is personal. Here’s a place to start.</p><div className="food-mood-buttons" role="group" aria-label="Choose your dish style"><button type="button" aria-pressed={plate==='rich'} onClick={()=>setPlate('rich')}><Flame size={18}/>Rich & smoky</button><button type="button" aria-pressed={plate==='light'} onClick={()=>setPlate('light')}><Leaf size={18}/>Light & bright</button></div></div><div className="pairing-result" aria-live="polite" aria-atomic="true">{wine?<><span className="handwritten">May we introduce…</span><h4>{wine.name}</h4><p>{wine.description}</p><span>{money(wine.price)}</span><button type="button" className="button" onClick={()=>onChoose(wine)}>Explore this wine</button></>:<p>No matching wines listed right now. Explore the collection below.</p>}</div></aside>;
}

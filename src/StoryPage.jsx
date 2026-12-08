import React from 'react';

export default function StoryPage({onNavigate}) {
  const follow=(event,page)=>{
    if(!onNavigate||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();onNavigate(page);
  };
  return (
    <article className="chef-story chef-story-concise" id="story" aria-labelledby="chef-story-title">
      <header className="chef-story-intro">
        <figure className="chef-story-portrait">
          <img src="/chef-tev-portrait.png" alt="Chef Tev cooking at the stove" width="950" height="950" />
          <figcaption>Chef Tev <span>THE HEART BEHIND KUON</span></figcaption>
        </figure>
        <div>
          <p className="chef-story-kicker">AFRICAN ROOTS. GLOBAL PERSPECTIVE.</p>
          <h2 id="chef-story-title">Meet <em>Chef Tev</em></h2>
          <p className="chef-story-role">Kenyan chef · Culinary consultant · Founder of KUON</p>
          <p className="chef-story-summary">Chef Tevin Gregory Omondi brings African heritage and global inspiration to the table. Through KUON by Chef Tev, he creates thoughtful dining experiences and helps hospitality brands turn distinctive ideas into memorable concepts.</p>
          <ul className="chef-story-highlights" aria-label="Career highlights">
            <li><strong>Master of the Craft 2024</strong><span>Winner · South Florida Edition</span></li>
            <li><strong>Dinners at the Embassy of France</strong><span>Refined dining in diplomatic settings</span></li>
          </ul>
        </div>
      </header>

      <section className="chef-story-services" aria-labelledby="story-services-title">
        <p className="chef-story-kicker">BEYOND THE PLATE</p>
        <h3 id="story-services-title">What we can <em>create together.</em></h3>
        <div className="chef-story-services-grid">
          <div><h4>Private dining</h4><p>Bespoke dinners and carefully curated menus for personal celebrations, intimate gatherings and distinguished occasions.</p></div>
          <div><h4>Culinary consulting</h4><p>Restaurant concepts, menu development and kitchen direction that bring creativity, consistency and commercial understanding together.</p></div>
          <div><h4>Brand collaborations</h4><p>Food-led experiences and creative partnerships for hospitality brands with a clear identity and a story to tell.</p></div>
        </div>
      </section>

      <section className="chef-story-vision" aria-labelledby="story-vision-title">
        <h3 id="story-vision-title">Heritage at heart.<br/><em>Imagination on the plate.</em></h3>
        <div><p>KUON takes its name from the Luo word for ugali—a symbol of nourishment and connection. Our approach pairs familiar African flavours with contemporary techniques and global influences.</p><blockquote>Every dish tells a story.</blockquote></div>
      </section>

      <section className="chef-story-invitation" aria-labelledby="story-invitation-title">
        <h3 id="story-invitation-title">Your next experience <em>starts here.</em></h3>
        <p>A special dinner, a new concept, or a creative collaboration—let’s make it meaningful.</p>
        <div><a className="button" href="/bookings" onClick={e=>follow(e,'bookings')}>Request a booking</a><a className="text-link" href="/menu" onClick={e=>follow(e,'menu')}>Explore the menu</a></div>
      </section>
    </article>
  );
}

import React from 'react';

export default function StoryPage() {
  return (
    <article className="chef-story" id="story" aria-labelledby="chef-story-title">
      <header className="chef-story-intro">
        <figure className="chef-story-portrait">
          <img src="/chef-tev-portrait.png" alt="Chef Tev cooking at the stove" width="950" height="950" />
          <figcaption>Chef Tev <span>THE HEART BEHIND KUON</span></figcaption>
        </figure>
        <div>
          <p className="chef-story-kicker">THE VISION BEHIND THE FLAVOUR</p>
          <h2 id="chef-story-title">Meet <em>Chef Tev</em></h2>
          <p className="chef-story-role">Award-Winning Chef | Culinary Consultant | Creative Entrepreneur</p>
          <p className="chef-story-manifesto"><strong>Rooted in heritage. Inspired by the world. Defined by creativity.</strong></p>
        </div>
      </header>

      <div className="chef-story-opening">
        <p>Chef Tevin Gregory Omondi, professionally known as Chef Tev, is an award-winning Kenyan chef, culinary consultant and creative entrepreneur redefining the intersection of food, culture and contemporary hospitality.</p>
        <p>As the founder and creative force behind KUON by Chef Tev, he brings a distinctive culinary perspective that celebrates African heritage, embraces global influences and transforms food into meaningful experiences.</p>
        <p>Winner of the Master of the Craft 2024 – South Florida Edition, Chef Tev has demonstrated his culinary creativity and commitment to excellence on an international platform. His portfolio also includes hosting dinners at the Embassy of France, reflecting his ability to deliver refined culinary experiences within distinguished diplomatic settings.</p>
        <p>With a multidisciplinary background in luxury hospitality, culinary innovation, executive kitchen leadership and restaurant development, he brings both creative vision and commercial understanding to every project.</p>
      </div>

      <section className="chef-story-chapter" aria-labelledby="philosophy-title">
        <h3 id="philosophy-title">A Culinary Philosophy <em>Without Boundaries</em></h3>
        <div>
          <p>For Chef Tev, food is more than nourishment. It is an expression of identity, a language of culture and a powerful medium for human connection.</p>
          <p>His culinary philosophy is deeply rooted in his African heritage while drawing inspiration from the diversity of global gastronomy. Through contemporary techniques, thoughtful ingredient selection and creative interpretation, he transforms familiar flavours into distinctive culinary experiences.</p>
          <p>His approach is not defined by geographical boundaries or conventional expectations, but by curiosity, authenticity and the pursuit of excellence.</p>
          <blockquote>Every dish tells a story. Every experience has a purpose. Every detail matters.</blockquote>
        </div>
      </section>

      <section className="chef-story-chapter" aria-labelledby="beyond-title">
        <h3 id="beyond-title">Beyond <em>the Plate</em></h3>
        <div>
          <p>Chef Tev’s expertise extends beyond the kitchen into the business, strategy and creative direction of hospitality.</p>
          <p>As a culinary consultant, he partners with individuals, entrepreneurs, restaurants and hospitality brands to develop distinctive concepts, elevate dining experiences and build commercially sustainable culinary operations.</p>
          <p>His approach combines artistic expression with strategic thinking, ensuring that creativity is supported by functionality, consistency and a clear sense of identity.</p>
          <p>From bespoke private dining and diplomatic engagements to restaurant development and culinary brand collaborations, Chef Tev brings a personalised and considered approach to every partnership.</p>
        </div>
      </section>

      <section className="chef-story-chapter" aria-labelledby="kuon-vision-title">
        <h3 id="kuon-vision-title">The Vision <em>Behind KUON</em></h3>
        <div>
          <p>Derived from the Luo word for ugali, KUON embodies heritage, identity, nourishment and connection.</p>
          <p>KUON by Chef Tev is more than a culinary brand. It is a creative platform where African heritage meets global imagination.</p>
          <p>Built on the belief that African gastronomy deserves a prominent place within the global culinary conversation, KUON explores the possibilities of contemporary dining through innovation, storytelling and cultural expression.</p>
          <p>Through curated experiences, strategic hospitality partnerships and creative collaborations, Chef Tev is building a brand that transcends the traditional boundaries of the kitchen.</p>
        </div>
      </section>

      <section className="chef-story-chapter" aria-labelledby="connections-title">
        <h3 id="connections-title">Creating Experiences. Building Concepts. <em>Inspiring Connections.</em></h3>
        <div>
          <p>Whether curating an exclusive dining experience, developing an ambitious hospitality concept or collaborating with brands that value creativity and authenticity, Chef Tev brings a distinctive vision, professional expertise and an unwavering commitment to quality.</p>
          <p>His mission is simple: to create experiences that are as meaningful as they are memorable.</p>
        </div>
      </section>

      <div className="chef-story-signoff">
        <p>African at heart. Global in perspective.<br /><em>Limitless in creativity.</em></p>
        <span>CHEF TEV · KUON</span>
      </div>
    </article>
  );
}

---
layout: default
title: Collaboration and Contribute
permalink: /opportunities/
description: How to collaborate with the WASP NLP Cluster, and how to contribute.
nav: true
nav_order: 5
---

<div class="cl-page">
  <header class="cl-head">
    <h1>Plug into the cluster.</h1>
    <p>For researchers, students and industry partners. Pick what you came for.</p>
  </header>

  <div class="cl-net" id="cl-net">
    <div class="cl-intents" role="group" aria-label="What did you come for?">
      <button type="button" data-intent="work" aria-pressed="true">I want to collaborate</button>
      <button type="button" data-intent="give" aria-pressed="false">I want to contribute</button>
    </div>
    <ul class="cl-paths" data-group="work">
      <li><a href="{{ '/contact/?topic=collaborate' | relative_url }}"><strong>Joint research projects</strong><span>Work with our researchers on advanced NLP projects.</span></a></li>
      <li><a href="{{ '/events/' | relative_url }}"><strong>Workshops and seminars</strong><span>Take part in, and contribute to, the cluster's workshops and seminars.</span></a></li>
      <li><a href="{{ '/contact/?topic=collaborate' | relative_url }}"><strong>Study visits</strong><span>Visit, learn from the research environment and give something back.</span></a></li>
      <li><a href="{{ '/contact/?topic=collaborate' | relative_url }}"><strong>Industry collaboration</strong><span>Use NLP technologies on real-world cases with us.</span></a></li>
    </ul>
    <ul class="cl-paths" data-group="give" hidden>
      <li><a href="{{ '/contact/?topic=question' | relative_url }}"><strong>Share research</strong><span>Send your recent papers or findings for discussion in our meetings.</span></a></li>
      <li><a href="{{ '/events/#host' | relative_url }}"><strong>Host a session</strong><span>Volunteer to run a workshop, reading group or seminar.</span></a></li>
      <li><a href="{{ '/contact/?topic=question' | relative_url }}"><strong>Mentor members</strong><span>Support students and early-career researchers in the cluster.</span></a></li>
      <li><a href="{{ '/contact/?topic=question' | relative_url }}"><strong>Provide resources</strong><span>Contribute datasets, tools or funds to our research.</span></a></li>
    </ul>
  </div>

  <section class="cl-block cl-closing cl-reveal">
    <h2>Speak at one of our events</h2>
    <p class="cl-sub">Share what you are working on. Guest speakers are welcome.</p>
    <div class="cl-actions">
      <a class="cl-btn cl-btn-main" href="{{ '/contact/?topic=speak' | relative_url }}">Write to us</a>
      <a class="cl-btn" href="{{ '/#join' | relative_url }}">Add yourself</a>
    </div>
  </section>
</div>
<script src="{{ '/assets/js/pages.js' | relative_url }}?v={{ site.time | date: '%s' }}"></script>

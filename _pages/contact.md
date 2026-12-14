---
layout: default
title: Contact
permalink: /contact/
description: Get in touch with the WASP NLP Cluster.
nav: true
nav_order: 6
---

<div class="cl-page">
  <header class="cl-head">
    <h1>Say hello.</h1>
    <p>Questions, ideas or a wish to join: write to the cluster leads.</p>
  </header>

  <div class="cl-contact">
    <form class="cl-form" id="cl-mail" novalidate data-to="{{ site.data.contacts | map: 'email' | join: ',' }}">
      <fieldset class="cl-wide">
        <legend>What is it about?</legend>
        <div class="cl-chips">
          <label><input type="radio" name="topic" value="join" data-subject="I would like to join the cluster" checked><span>Joining</span></label>
          <label><input type="radio" name="topic" value="collaborate" data-subject="Collaboration with the cluster"><span>Collaborating</span></label>
          <label><input type="radio" name="topic" value="speak" data-subject="Speaking at a cluster event"><span>Speaking</span></label>
          <label><input type="radio" name="topic" value="question" data-subject="A question for the cluster"><span>Something else</span></label>
        </div>
      </fieldset>
      <label class="cl-wide">Your name<input name="name" autocomplete="name" maxlength="80"></label>
      <label class="cl-wide">Message<textarea name="message" rows="6" maxlength="1500"></textarea></label>
      <p class="cl-wide cl-error" role="alert"></p>
      <div class="cl-wide cl-actions"><button class="cl-btn cl-btn-main" type="submit">Open in my email</button></div>
    </form>

    <div>
      <h2>Cluster leads</h2>
      <ul class="cl-leads">
        {% for lead in site.data.contacts %}
          <li><strong>{{ lead.name }}</strong><span>{{ lead.place }}</span><a href="mailto:{{ lead.email }}">{{ lead.email }}</a></li>
        {% endfor %}
      </ul>

      <h2>New here?</h2>
      <ul class="cl-wire">
        <li><strong><a href="https://www.lyyti.fi/reg/Cluster_registration">Fill in the registration form</a></strong><span>It tells WASP you are part of the cluster.</span></li>
        <li><strong>Write to the leads</strong><span>Ask for an invitation to the meetings.</span></li>
        <li><strong><a href="{{ '/#join' | relative_url }}">Add yourself to the site</a></strong><span>So others can find your work.</span></li>
      </ul>

      <p class="cl-more">
        <a href="https://internal.wasp-sweden.org/natural-language-processing/">The cluster at WASP</a>
        <a href="https://github.com/orgs/wasp-nlp-cluster/discussions">GitHub discussions</a>
        <a href="https://github.com/{{ site.cluster_repo }}#readme">How to edit this site</a>
      </p>
    </div>
  </div>
</div>
<script src="{{ '/assets/js/pages.js' | relative_url }}?v={{ site.time | date: '%s' }}"></script>

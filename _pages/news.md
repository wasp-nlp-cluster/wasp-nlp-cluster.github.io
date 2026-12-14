---
layout: default
title: News
long_title: WASP NLP Cluster News
permalink: /news/
description: >
  Keep up with the latest news and announcements from the WASP NLP Cluster, including key updates, events, and our community’s achievements. 
nav: true
nav_order: 1
---

<div class="cl-page">
  <header class="cl-head">
    <h1>{{ page.long_title }}</h1>
    <p>{{ page.description }}</p>
  </header>
  {% assign items = site.news | sort: "date" | reverse %}
  {% if items.size > 0 %}
    <ul class="cl-list">
      {% for item in items %}
        <li><a href="{{ item.url | relative_url }}"><span>{{ item.title }}</span><small>{{ item.date | date: "%-d %b %Y" }}</small></a></li>
      {% endfor %}
    </ul>
  {% else %}
    <p class="cl-empty">No news yet.</p>
  {% endif %}
</div>

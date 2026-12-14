---
layout: default
permalink: /blog/
title: Blog
description: "Insightful Horizons: news and academic posts for the WASP NLP Cluster."
nav: true
nav_order: 4
---

<div class="cl-page">
  <header class="cl-head">
    <h1>{{ site.blog_name }}</h1>
    <p>{{ site.blog_description }}</p>
  </header>
  {% if site.posts.size > 0 %}
    <ul class="cl-list">
      {% assign newest = site.posts | sort: "date" | reverse %}
      {% for post in newest limit: 40 %}
        <li><a href="{% if post.redirect %}{{ post.redirect }}{% else %}{{ post.url | relative_url }}{% endif %}"><span>{{ post.title }}</span><small>{{ post.date | date: "%-d %b %Y" }}</small></a></li>
      {% endfor %}
    </ul>
  {% else %}
    <p class="cl-empty">No posts yet.</p>
  {% endif %}
</div>

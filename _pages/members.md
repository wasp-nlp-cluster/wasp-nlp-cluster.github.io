---
layout: default
title: Members
long_title: WASP NLP Cluster Members
permalink: /members/
description: >
  Meet the members of the WASP NLP Cluster, including our current members and alumni who have contributed to our research and development.
nav: true
nav_order: 3
---

<div class="cl-page">
  <header class="cl-head">
    <h1>{{ page.long_title }}</h1>
    <p>{{ page.description }}</p>
  </header>

  <section class="cl-block">
    <h2>Current members</h2>
    {% assign current_members = site.members | where: "state", "current" %}
    {% include members.liquid members=current_members %}
  </section>

  <section class="cl-block">
    <h2>Alumni</h2>
    {% assign alumni_members = site.members | where: "state", "alumni" %}
    {% if alumni_members.size > 0 %}
      <ul class="people">
        {% for member in alumni_members %}
          <li>
            {% if member.image and member.image != "" %}<img src="{% if member.image contains '://' %}{{ member.image | escape }}{% else %}{{ member.image | relative_url }}{% endif %}" alt="" width="64" height="64" loading="lazy">{% endif %}
            <a href="{{ member.url | relative_url }}">{{ member.fullname | escape }}</a>
          </li>
        {% endfor %}
      </ul>
    {% else %}
      <p class="cl-empty">No alumni yet.</p>
    {% endif %}
  </section>
</div>

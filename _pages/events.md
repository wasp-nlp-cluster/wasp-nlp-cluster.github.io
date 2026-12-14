---
layout: default
title: Events
permalink: /events/
description: Cluster events, and how to host your own.
nav: true
nav_order: 2
display_categories: [Workshop, Regular Meeting, Reading Group, Conference, Study Trip]
---

{% assign now = site.time | date: "%s" | plus: 0 %}
{% assign all_events = site.events | sort: "start" %}
{% assign upcoming_count = 0 %}
{% assign previous_count = 0 %}
{% for event in all_events %}
  {% assign starts = event.start | date: "%s" | plus: 0 %}
  {% assign ends = event.end | date: "%s" | plus: 0 %}
  {% if starts >= now %}{% assign upcoming_count = upcoming_count | plus: 1 %}{% endif %}
  {% if ends < now %}{% assign previous_count = previous_count | plus: 1 %}{% endif %}
{% endfor %}

<div class="cl-page">
  <header class="cl-head">
    <h1>Meet, read, build.</h1>
    <p>Cluster events, and how to host your own.</p>
    <a class="cl-btn cl-btn-main" href="#host">Host an event</a>
  </header>

  <section class="cl-block">
    <h2>Coming up</h2>
    {% if upcoming_count > 0 %}
      <ul class="cl-events">
        {% for event in all_events %}
          {% assign starts = event.start | date: "%s" | plus: 0 %}
          {% if starts < now %}{% continue %}{% endif %}
          <li class="cl-reveal">
            <a href="{{ event.url | relative_url }}">
              <time><b>{{ event.start | date: "%-d" }}</b>{{ event.start | date: "%b %Y" }}</time>
              <span>
                <strong>{{ event.title }}</strong>
                <small>{{ event.category }}, {{ event.start | date: "%H:%M" }}. {{ event.location_type }}{% if event.location %}: {{ event.location }}{% endif %}{% if event.host %}. Hosted by {{ event.host }}{% endif %}</small>
                {% if event.short_description %}<em>{{ event.short_description }}</em>{% endif %}
              </span>
            </a>
          </li>
        {% endfor %}
      </ul>
    {% else %}
      <div class="cl-blank cl-reveal">
        <strong>Nothing is scheduled yet.</strong>
        <p>A paper you want to discuss is enough for a reading group.</p>
      </div>
    {% endif %}
  </section>

  {% if previous_count > 0 %}
    <section class="cl-block">
      <h2>Already happened</h2>
      <ul class="cl-list">
        {% assign newest_first = all_events | reverse %}
        {% for event in newest_first %}
          {% assign ends = event.end | date: "%s" | plus: 0 %}
          {% if ends >= now %}{% continue %}{% endif %}
          <li><a href="{{ event.url | relative_url }}"><span>{{ event.title }}</span><small>{{ event.category }}, {{ event.start | date: "%-d %b %Y" }}</small></a></li>
        {% endfor %}
      </ul>
    </section>
  {% endif %}

  <section class="cl-block" id="host">
    <h2>Host an event</h2>
    <p class="cl-sub">Agree a date with the others, fill this in, and GitHub opens with the event file ready. It is listed once a maintainer merges your pull request.</p>
    <div class="cl-host">
      <form class="cl-form" id="cl-event" novalidate data-repo="{{ site.cluster_repo }}" data-branch="{{ site.cluster_branch }}">
        <fieldset class="cl-wide">
          <legend>What kind?</legend>
          <div class="cl-chips">
            {% for category in page.display_categories %}
              <label><input type="radio" name="category" value="{{ category }}" {% if category == 'Reading Group' %}checked{% endif %}><span>{{ category }}</span></label>
            {% endfor %}
          </div>
        </fieldset>
        <label class="cl-wide">Title<input name="title" maxlength="90"></label>
        <label>Date<input name="date" type="date"></label>
        <div class="cl-pair">
          <label>From<input name="from" type="time" value="13:00"></label>
          <label>To<input name="to" type="time" value="14:00"></label>
        </div>
        <label>Where
          <select name="location_type"><option>Online</option><option>In person</option><option>Hybrid</option></select>
        </label>
        <label>Room or link<input name="location" maxlength="120"></label>
        <label class="cl-wide">Your name<input name="host" autocomplete="name" maxlength="80"></label>
        <label class="cl-wide">One line about it<input name="short_description" maxlength="160"></label>
        <p class="cl-wide cl-error" role="alert"></p>
        <div class="cl-wide cl-actions"><button class="cl-btn cl-btn-main" type="submit">Continue on GitHub</button></div>
      </form>
      <aside class="cl-ticket" id="cl-ticket" aria-hidden="true">
        <time><b data-t="day">?</b><span data-t="month">Pick a date</span></time>
        <p data-t="category">Reading Group</p>
        <strong data-t="title">Your event</strong>
        <p data-t="when">13:00 to 14:00, Online</p>
        <p data-t="host">Hosted by you</p>
      </aside>
    </div>
  </section>
</div>
<script src="{{ '/assets/js/pages.js' | relative_url }}?v={{ site.time | date: '%s' }}"></script>

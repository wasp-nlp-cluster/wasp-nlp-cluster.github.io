# WASP NLP Cluster website

The source of <https://wasp-nlp-cluster.github.io>: a small [Jekyll](https://jekyllrb.com) site,
published with GitHub Pages.

## Add or change something

Everything goes through a pull request (GitHub flow). `master` is what is online.

1. Create a branch from `master` (members without write access: fork first).
2. Make your change and commit it.
3. Open a pull request. GitHub builds the site to check it; nothing is published yet.
4. A maintainer reviews and merges. The site is then published automatically.

The forms on the site do steps 1 to 3 for you:
[Add yourself](https://wasp-nlp-cluster.github.io/#join) and
[Host an event](https://wasp-nlp-cluster.github.io/events/#host).

| To change          | Edit                                                            |
| ------------------ | --------------------------------------------------------------- |
| A member           | `_members/first-last.md` (copy `_members/_template-current.md`) |
| An event           | `_events/2027-03-10-title.md` (the form on the Events page writes it) |
| News               | `_news/short-title.md`                                          |
| Cluster leads      | `_data/contacts.yml`                                            |
| Research areas     | `_data/fields.yml`                                              |
| Fonts and colors   | `_sass/_looks.scss` and `assets/js/look.js`                     |

## Run it on your computer

You need Ruby 3.0 or newer.

```bash
bundle install
```

```bash
bundle exec jekyll serve
```

Then open <http://localhost:4000>. The news from WASP is read from their feed, so it needs a
network connection; without one the site still builds.

## Where things are

```
_pages/     the pages            _layouts/   page shapes
_includes/  head, header, forms  _sass/      styles
assets/js/  interactions         _plugins/   reads the WASP news feed
```

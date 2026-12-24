# tolgaoa.github.io

Source of my website, built by GitHub Pages with Jekyll.

Every page has a large cloud with something else in it: a self-healing network of servers on the home page, sketches of the two projects, the sites of a study on the research page, the papers, the committees and the reviews, and the places where I studied and worked. Every first-author paper has a page of its own, with its animation in the cloud. Three agents work in and around it, and they carry a small cloud from tab to tab.

## Editing

| What | Where |
| --- | --- |
| Papers | `_data/publications.yml` |
| The page of a paper: summary, abstract, related papers | `publications/<id>.md` |
| The two projects | `_data/projects.yml` and `projects/` |
| Committees, reviewing, talks | `_data/service.yml` |
| Education and work | `_data/path.yml` |
| Papers on the home page | `_data/wall.yml` |
| Names of the research sections | `_data/topics.yml` |
| Cloud regions and edge zones | `_data/sites.yml` |
| Text of the home page and the five situations under the cloud | `index.html` |
| Text of the other pages | `research/`, `publications/`, `service/`, `about/` |
| Photo on the home page and on About | `assets/img/tolga-o-atalay.jpg` |
| Tabs | `menu` in `_config.yml` |
| Title and description of a page for search engines | `head` and `description` at the top of the page |
| The rest of what search engines and link previews read | `_includes/meta.html`, `_includes/graph.html`, `_includes/person.html` |
| Pictures of shared links, 1200 by 630 | `assets/img/og.jpg` and `assets/img/share/` |
| Day of the last change, for search engines | `last_modified_at` in `_config.yml` |
| Colors and layout | `assets/site.css` |
| Page changes, paper filter | `assets/site.js` |
| The cloud: its shape, the servers, users and requests, the papers | `assets/cloud.js` |
| The small animations of the papers, one drawing per `id` | `assets/papers.js` |
| The two sketches of the projects | `assets/projects.js` |
| The map in the cloud, and the way from tab to tab | `assets/map.js` |
| The interactive figures | `assets/figures.js` |
| The traffic figure | `_includes/traffic.html` |
| Paper PDFs | `publications/<id>/`, next to the page of the paper. The ones in `files/pdf/` are for old links |

To add a paper, put a new entry at the top of its year in `_data/publications.yml`. The cloud, the counts and the topics update themselves.

```yaml
- title: "Paper title"
  short: Name in the list
  authors: [First Author, Second Author]
  venue: "IEEE INFOCOM"
  city: Tokyo             # conferences only
  year: 2026
  kind: conference        # journal, conference, workshop, preprint, tutorial, dissertation
  topics: [cloud]         # any of: cloud, systems, security, performance, learning, positioning
  doi: 10.1109/...
```

Optional fields: `detail` (volume, pages), `award`, `arxiv`, `open`, `pdf`, `code`, and `id` for papers mentioned on the home and research pages.

A first-author paper gets its own page with four things:

1. an `id` and a `line`, the sentence under its animation, in `_data/publications.yml`
2. a file `publications/<id>.md` like the others
3. a drawing with the same `id` in `assets/papers.js`
4. a picture `assets/img/share/<id>.jpg` for shared links

## Preview on your own machine

```
gem install jekyll jekyll-sitemap jekyll-redirect-from kramdown-parser-gfm
jekyll serve
```

## Credits

Font: a reduced version of Mona Sans, under the SIL Open Font License (see `assets/fonts`).

Map: land from Natural Earth, public domain.

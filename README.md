# tolgaoa.github.io

Source of my website, built by GitHub Pages with Jekyll.

Every page has a large cloud with something else in it: servers on the home page, the sites of a study on the research page, the papers, the committees and the reviews, and the places where I studied and worked. Three agents work in and around it, and they carry a small cloud from tab to tab.

## Editing

| What | Where |
| --- | --- |
| Papers | `_data/publications.yml` |
| Committees, reviewing, talks | `_data/service.yml` |
| Education and work | `_data/path.yml` |
| Papers on the home page | `_data/wall.yml` |
| Names of the research sections | `_data/topics.yml` |
| Cloud regions and edge zones | `_data/sites.yml` |
| Text of the home page and the five situations under the cloud | `index.html` |
| Text of the other pages | `research/`, `publications/`, `service/`, `about/` |
| Photo on the home page and on About | `assets/img/portrait.jpg` |
| Tabs | `menu` in `_config.yml` |
| Colors and layout | `assets/site.css` |
| Page changes, paper filter | `assets/site.js` |
| The cloud: its shape, the servers, users and requests, the papers | `assets/cloud.js` |
| The small animations of the papers, one drawing per `id` | `assets/papers.js` |
| The map in the cloud, and the way from tab to tab | `assets/map.js` |
| The interactive figures | `assets/figures.js` |
| The traffic figure | `_includes/traffic.html` |
| Paper PDFs | `files/pdf/` |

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

Optional fields: `detail` (volume, pages), `award`, `arxiv`, `open`, `pdf`, `code`, and `id` for papers mentioned on the home and research pages. A paper with a small animation also needs an `id` and a `line`, the sentence under the animation.

## Preview on your own machine

```
gem install jekyll jekyll-sitemap jekyll-redirect-from kramdown-parser-gfm
jekyll serve
```

## Credits

Font: a reduced version of Mona Sans, under the SIL Open Font License (see `assets/fonts`).

Map: land from Natural Earth, public domain.

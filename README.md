# Robotics Software Engineering

A scientific knowledge portal connecting the methods, evidence, tools and communities involved in engineering robotic software.

**Website:** [robotics-se.github.io](https://robotics-se.github.io/)

## Explore the portal

- [Research areas](https://robotics-se.github.io/research/) — definitions, methods, reading lists and open questions.
- [Publication library](https://robotics-se.github.io/publications/) — curated bibliographic records and links to original work.
- [RSE Research Atlas](https://robotics-se.github.io/atlas/) — institutional collaboration across the curated library, with year, topic and affiliation-evidence filters.
- [Tools and research artefacts](https://robotics-se.github.io/resources/) and [research projects](https://robotics-se.github.io/projects/).
- [Scientific communities](https://robotics-se.github.io/communities/), [researchers](https://robotics-se.github.io/researchers/), [groups](https://robotics-se.github.io/groups/) and [events](https://robotics-se.github.io/events/).
- [RSE Perspectives](https://robotics-se.github.io/perspectives/) — scientific viewpoints and research directions.
- [The Team](https://robotics-se.github.io/about/team/) and [contribution guidance](https://robotics-se.github.io/contribute/).

The initiative was founded by Patrizio Pelliccione. The initial team includes Ricardo Diniz Caldas, Gianluca Filippone and Sara Pettinari. Ricardo contributed the original collaboration-map concept and implementation. Researcher, institution and community listings do not imply participation in or endorsement of the initiative.

## What this repository contains

This repository contains the **generated, deployable website**. It uses HTML, CSS, JavaScript, SVG and structured data files. GitHub Pages serves these files directly; no PHP, Node.js, database or application server is required for production.

| Path | Purpose |
| --- | --- |
| `index.html` | Homepage |
| `research/`, `publications/`, `resources/`, `projects/` | Scientific pages and directories |
| `atlas/` | Interactive Research Atlas |
| `about/team/` | Team and contributor recognition |
| `assets/` | Stylesheets, scripts, illustrations, map geography and bundled libraries |
| `data/` | Public scientific records, graph, Atlas data, coverage report, CSV and BibTeX |
| `bibtex/`, `publications.bib` | Individual and whole-library citation exports |
| `search-index.json`, `citations.json` | Browser search and citation data |
| `robots.txt`, `sitemap.xml` | Crawling and indexing configuration |
| `404.html` | Custom missing-page response |
| `.nojekyll` | Keeps the prepared static files outside Jekyll processing |
| `build-info.json` | Release date, deployment target and collection counts |

The maintained scientific source records, shared templates and generation scripts are held in the separate source project. The JSON files in `data/` are public exports; changing an export alone does not regenerate the website.

## Preview locally

Run a static web server from this repository folder. For example, if Python is installed locally:

```sh
python3 -m http.server 8000
```

Open [http://localhost:8000/](http://localhost:8000/). A local server supports the same JSON loading and interactive Atlas behaviour as the hosted website. Python is only an optional preview tool, not a production requirement.

## Publish an update

1. Update and review the scientific records or templates in the maintained source project, then generate the GitHub Pages production release.
2. Copy the generated release contents into this repository's publishing root, preserving `.git`, this README and any repository-specific configuration. Include `.nojekyll`.
3. Review the changes, commit and push to the publishing branch.
4. For branch-based publishing, select **Settings → Pages → Deploy from a branch → main → /(root)** when publishing from `main`. Wait for the Pages deployment to complete.
5. Check the homepage, a research page, search, the Atlas, Team links and a missing URL.

The production origin is `https://robotics-se.github.io` and the base path is `/`. Keep `index.html`, `assets/` and the page directories directly at the publishing root. Navigation and data requests must use root paths such as `/research/` and `/data/atlas.json`. Canonical URLs and the sitemap must use the production origin.

Direct edits to generated HTML or exported data may be overwritten by the next release. Apply lasting scientific corrections in the maintained source project as well.

## Suggest additions or corrections

Use the [contribution page](https://robotics-se.github.io/contribute/), [open an issue](https://github.com/robotics-se/robotics-se.github.io/issues/new), or contact the initiative through the website. For a paper suggestion, a DOI or official publication link is enough to start; a relevance note and proposed research area are helpful.

Scientific additions are reviewed before publication. Include authoritative sources, preserve ordered authors and distinguish current affiliations from affiliations reported for a particular paper. Contributor authorship, review and technical work are credited separately.

## Research Atlas and public data

The Atlas derives from the portal's curated library, not a census or ranking of the whole field. Every library paper is included in its timeline and publication list. Geographical placement depends on available publication-time affiliation evidence; papers with missing evidence remain visible. Reviewed, imported and inferred evidence are distinguished, and partial author-affiliation coverage is labelled.

Consult the live [methodology](https://robotics-se.github.io/atlas/#methodology), [dataset documentation](https://robotics-se.github.io/dataset/), [`data/coverage.json`](data/coverage.json) and `build-info.json` for current scope, counts and limitations.

## Attribution and rights

Consult the website's [use and licensing information](https://robotics-se.github.io/terms/) before reusing content. Third-party papers, tools, datasets and brands retain their original rights; inclusion in this portal does not grant redistribution rights.

Bundled map dependencies retain their licence notices:

- [D3](assets/vendor/D3-LICENSE.txt)
- [TopoJSON client](assets/vendor/TOPOJSON-LICENSE.txt)
- [World Atlas](assets/vendor/WORLD-ATLAS-LICENSE.txt)

The original collaboration-map contribution is credited to Ricardo Diniz Caldas. No blanket licence over the combined scientific dataset or third-party material is asserted by this README.

## Aggregate analytics

Production-only GoatCounter measures visits and selected link clicks. See [ANALYTICS.md](ANALYTICS.md) for configuration, query exclusions, event names, disabling and the owner’s post-deployment checks. No account secrets are stored in this repository.

Research Atlas history and retained third-party notices: [Atlas provenance and acknowledgements](docs/ATLAS_PROVENANCE.md).

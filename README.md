# skevinci.github.io

Source of [skevinci.github.io](https://skevinci.github.io), built by GitHub Pages (Jekyll) from `main`.

## Where things are

| What | File |
| --- | --- |
| Bio (top of the page) | `_pages/about.md` |
| Landing tagline and background reel, research directions and their demo clips, education, experience, service, hobbies | `_data/home.yml` |
| News | `_data/news.yml` |
| Publications | `_data/publications.yml` (field notes at the top of the file) |
| Page structure | `_layouts/home.html` |
| Styles / behaviour | `assets/css/home.css`, `assets/js/home.js` |
| Publication teasers | `images/teasers/` (`name.mp4` + poster `name.jpg`) |
| Research demo clips | `images/demos/` (`name.mp4` + poster `name.jpg`) |
| Landing reel clips | `images/reel/` (1280x720 `name.mp4` + poster `name.jpg`, played in order; speeds as on the DexTutor blog) |
| CoorDex project page | `coordex/` (static, served at `/coordex/`) |

Videos are muted H.264 MP4 loops (about 1 MB each, `-movflags +faststart`); each needs a `.jpg` poster
with the same name. They load and play only while on screen.

## Local preview

```bash
bundle install
bundle exec jekyll serve   # http://127.0.0.1:4000
```

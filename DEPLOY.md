# Deploying your own copy

This repository (`HSinghExperiments/gurbani-sync`) is a fork of `desijattgrewal/gurbani-sync`.
Everything below deploys **your fork only**. Nothing is pushed to the original repository.

The app is a static site (HTML, CSS, JavaScript, no build step and no server), so the simplest
host is **GitHub Pages**, which is free for public repositories.

## 1. Keep the original repository untouched

- Your local clone's only remote, `origin`, is your fork. Check with `git remote -v`: every line
  should say `HSinghExperiments/gurbani-sync`.
- If you ever add the original to pull in its updates, make it impossible to push there by mistake:

  ```bash
  git remote add upstream https://github.com/desijattgrewal/gurbani-sync.git
  git remote set-url --push upstream DISABLED   # fetch works, push fails
  ```

- **Pull requests:** when you open a pull request from a fork, GitHub sets the *base
  repository* to the **original** (`desijattgrewal/gurbani-sync`) by default. Always change
  it to `HSinghExperiments/gurbani-sync` before pressing *Create pull request*. Or skip pull
  requests and merge locally (step 2).
- You can't push to the original anyway unless its owner gave you write access. If you want the
  fork fully separate, GitHub Support can detach it from the fork network.
- `CNAME` was removed: it claimed the original author's domain (gurbanisync.com) for GitHub
  Pages. If you buy your own domain, add a `CNAME` file containing it.

## 2. Get the code onto your `main` branch

The changes are on `dev`. Merge them into your fork's `main`:

```bash
git fetch origin
git checkout main
git merge origin/dev
git push origin main
```

(Or, on github.com, open a pull request **with base repository `HSinghExperiments/gurbani-sync`**,
base branch `main`.)

## 3. Turn on GitHub Pages

1. Go to https://github.com/HSinghExperiments/gurbani-sync/settings/pages
2. **Source:** *Deploy from a branch*. **Branch:** `main`, folder `/ (root)`. Save.
3. After a minute or two the site is live at
   **https://hsinghexperiments.github.io/gurbani-sync/**
   - Listening: `…/gurbani-sync/`
   - Read Sri Guru Granth Sahib Ji by ang: `…/gurbani-sync/ang.html` (e.g. `ang.html#14`)

Every push to `main` redeploys. Pages serves over HTTPS, which the microphone needs.

Other static hosts work the same way, with no build command and the repository root as the
output folder: Cloudflare Pages, Netlify, Vercel.

To try it on your computer first:

```bash
python3 -m http.server 8765
# open http://localhost:8765 and http://localhost:8765/ang.html
```

## API keys: what you need

| Service | Used for | Key needed? |
|---|---|---|
| BaniDB (`api.banidb.com`, Khalis Foundation) | Gurbani text, transliteration, translations, ang, author, raag | **No.** Public API. Keep the "Powered by BaniDB" credit. |
| Browser speech recognition (Web Speech API) | Listening | **No.** Chrome and Edge send audio to their makers' online services; Apple devices use Apple's recognizer. |
| Google Fonts | Gurmukhi fonts | **No** |
| GitHub Pages | Hosting | **No.** Just your GitHub account. |

**As it stands, the app needs no API keys at all.** You only need accounts or keys if you add a
speech model of your own (below):

| Option | What to register |
|---|---|
| `karansea/indicconformer-stt-pa-ctc-shabad-preview` run **in the browser** | Nothing. The model is MIT-licensed and public (not gated), so it downloads with no token. |
| The same model on **your own server** | An account with the host (e.g. Hugging Face Inference Endpoints, Modal, Google Cloud Run, Fly.io). A Hugging Face access token is optional (faster, rate-limit-free downloads). |
| Google Cloud Speech-to-Text (Chirp), Azure Speech, etc. | A cloud account with billing and an API key or service account. |

Never put a key in this site's JavaScript: anyone can read it. If you call a paid service, put a
small proxy in between (e.g. a Cloudflare Worker or Cloud Run function) that holds the key as a
secret, and call the proxy from the page.

## Improving speech-to-text

See **Future enhancements** in [README.md](README.md#future-enhancements): the Gurbani-trained
`karansea/indicconformer-stt-pa-ctc-shabad-preview` model, decoding limited to Gurbani, the
captioning benchmark, and quick wins with the current recogniser, each with steps.

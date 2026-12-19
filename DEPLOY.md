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

The changes are on `claude/practical-dijkstra-rhwjs6`. Merge them into your fork's `main`:

```bash
git fetch origin
git checkout main
git merge origin/claude/practical-dijkstra-rhwjs6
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
| Browser speech recognition (Web Speech API) | Listening | **No.** Chrome and Edge send audio to Google; Apple devices use Apple's recognizer. |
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

### Today

`app.js` uses the browser's built-in recognizer (`SpeechRecognition`): Punjabi (`pa-IN`) on
Chrome and Edge, and Hindi converted to Gurmukhi on Apple devices. Its results go through
`gurbani.js`, which fuzzily matches the words heard against Gurbani lines. That recognizer is a
general Punjabi model. It wasn't trained on Gurbani's vocabulary (Sant Bhasha), struggles with
kirtan (music, held notes, repeated lines), and on iPhone has no Punjabi at all.

### Use the Gurbani-trained model: `karansea/indicconformer-stt-pa-ctc-shabad-preview`

What it is (from its model card): a CTC-only fine-tune of AI4Bharat's IndicConformer Punjabi
model, trained in April 2026 for live Gurbani captioning. MIT license, not gated.

- Files: `model.int8.onnx` (184 MB, quantized: use this one), `model.onnx` (480 MB),
  `tokenizer.model` (SentencePiece), `edge-vocab.json`.
- Input `audio`: float32 `[1, T]`, **16 kHz mono**, plus `audio_len` int64 `[1]`.
- Output `log_probs`: `[1, T', 257]` (256 Gurmukhi pieces, with the CTC blank at index 256),
  plus `out_len`.
- The author says raw transcripts **should not be shown to users**. They must be snapped to real
  Gurbani first, and this app's matcher in `gurbani.js` already does that.

How to plug it into this app:

1. **Capture audio** with `getUserMedia` and an `AudioWorklet`. Downsample to 16 kHz mono
   float32 and keep a rolling buffer.
2. **Run the model** every ~1–2 s on the last ~5–8 s of audio. Two ways:
   - *In the browser*, with `onnxruntime-web` (WebGPU, or WASM as a fallback). It costs nothing
     to run, keeps audio private, works offline after the first load, and works on iPhone. But
     it's a 184 MB download (load it straight from
     `https://huggingface.co/karansea/indicconformer-stt-pa-ctc-shabad-preview/resolve/main/model.int8.onnx`
     and keep it in the Cache Storage API). Don't commit it to the repo: GitHub rejects files
     over 100 MB. Slower phones may not keep up.
   - *On a server*: a small Python service (FastAPI + `onnxruntime` CPU, as in the model card's
     example) behind a WebSocket. The browser streams 16 kHz PCM to it and gets text back. Any
     phone works, but you pay for and run a server.
3. **Decode.** Greedy CTC decoding (the model card's example: take the argmax per frame, collapse
   repeats, drop blanks, then use SentencePiece to decode) is the starting point. It's more
   accurate to *constrain decoding to Gurbani*: beam search with a language model built from the
   Gurbani corpus (e.g. `pyctcdecode` + KenLM trained on BaniDB's text), or score the
   candidate lines directly against the CTC output.
4. **Feed the text into the existing pipeline.** Call the same code `onSpeech` in `app.js`
   calls today. `gurbani.js` (first-letter search, `followLine`, `followRunning`) needs no change.
   Keep the Web Speech recognizer as a fallback for devices that can't run the model.
5. **Measure it.** Score changes with
   https://github.com/karanbirsingh/live-gurbani-captioning-benchmark-v1 (kirtan recordings with
   line-level ground truth in BaniDB shabad and line IDs). The author's prototype is at
   https://bani.karanbirsingh.com.

### Smaller wins with the current recognizer

- Ask for `maxAlternatives = 3–5` and match every alternative, not just the top one. The recognizer's
  second guess is often the right Gurbani word.
- Once a shabad is open, search its lines first (the app already does this for paaths) and
  require less evidence to move forward one line than to jump.
- Microphone placement matters more than anything: near the speaker or a line-out from the
  Gurdwara sound desk beats a phone in the sangat.

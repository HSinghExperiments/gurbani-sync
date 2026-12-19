# Gurbani Sync

Tap the microphone near paath, katha or kirtan: Gurbani Sync hears the Gurbani, finds the shabad
and shows it, following along line by line, as a **slideshow** (one line at a time, full screen,
for a TV or Gurdwara projector) or **in full**.
Text, transliteration and meanings come from [BaniDB](https://www.banidb.com/) (Khalis Foundation).

## Run it

```bash
python3 -m http.server 8765 --directory gurbani-sync
```

Then open http://localhost:8765 in **Google Chrome** or **Microsoft Edge** (best), or **Safari**.
Listening uses the browser's speech recognition:

- Chrome and Edge on a computer or Android recognise Punjabi (the audio is sent to the browser
  maker's online speech service).
- Every browser on iPhone and iPad, and Safari on a Mac, uses Apple's recognition, which has no
  Punjabi. There the app listens in Hindi and writes what it hears in Gurmukhi (the two scripts
  match letter for letter). It is less accurate than Punjabi. The iPhone needs Dictation on and the
  Hindi keyboard added, which is what turns on Hindi dictation (Settings → General → Keyboard).
- Other browsers (Firefox) are told to switch.

## Read by Ang

`ang.html` shows Sri Guru Granth Sahib Ji one ang (page) at a time, 1 to 1430. Each shabad is
headed with its **author** and raag, and every line shows the **Gurmukhi**, the **English
transliteration** and the **English translation** (BaniDB, Sant Singh Khalsa or Manmohan Singh).
Go to an ang with the box, the arrows, the `←` `→` keys, or a link like `ang.html#14`.

## Deploying your own copy

See [DEPLOY.md](DEPLOY.md): GitHub Pages, and which API keys you need (none as it stands). This
repository is a fork of [desijattgrewal/gurbani-sync](https://github.com/desijattgrewal/gurbani-sync);
changes are pushed to the fork only.

## Listening

1. Press **Tap to listen** and hold the phone near the sound. The words it hears appear under the
   microphone.
2. Once a few words clearly match a line of Gurbani (usually 3–4 words), it opens that shabad, as a
   slideshow or in full, whichever **Open as** is set to.
3. It keeps listening and following line by line, and moves to the next shabad when the reading
   does. A paath (bani) stays open and is followed even if something else is read for a while.
4. **Stop** (top bar or slideshow) ends listening. Stopping before anything was found shows the
   closest matches to what was heard.

It searches all of BaniDB: Sri Guru Granth Sahib Ji, Dasam Granth, Bhai Gurdas Ji's Vaaran and
more. Clear paath and katha work best; kirtan is harder because of the music and repeated lines.

## Slideshow

The current line, large, with its transliteration and meaning. For a paath, the next 2 lines show
underneath so the reader can see what's coming.

- **Black or white background** (`B`), remembered between visits
- `Space`, `→` or tapping the line: next line. `←`: previous line.
- `F` full screen, `N` next lines on/off (paath), `Esc` exit to the full shabad at the line reached
- The controls hide when the mouse is still. The Gurbani Sync logo and "Powered by BaniDB" stay
  in the bottom corners.

## Display

**Display** (top right) sets transliteration, English and Punjabi meanings, larivaar, and the paath
**version**: SGPC (Sikh Rehat Maryada), Damdami Taksal or Buddha Dal. The versions differ most in
Chaupai Sahib (104, 130 and 173 lines).

## Sources and credits

Everything the app uses that it did not write itself:

| Source | What it provides | Where it's used | Terms |
|---|---|---|---|
| [desijattgrewal/gurbani-sync](https://github.com/desijattgrewal/gurbani-sync) | The original app: listening, matching, slideshow, full view, saved banis | All files except the Ang reader | The original repository has no licence file, so by default its author keeps all rights. Ask them before publishing your copy widely. |
| [BaniDB](https://www.banidb.com/) API by the [Khalis Foundation](https://khalisfoundation.org/) (`https://api.banidb.com/v2`) | Gurbani text (Gurmukhi and larivaar), English transliteration, translations, ang (page) number, author (writer), raag, source, bani versions (SGPC, Damdami Taksal, Buddha Dal) | `app.js`, `banis.js`, `ang.js`, `tools/fetch_banis.py` | Public, no key. Credited on every screen ("Powered by BaniDB"). |
| BaniDB translations | English: **BaniDB** (`en.bdb`), **Sant Singh Khalsa** (`en.ssk`), **Manmohan Singh** (`en.ms`). Punjabi: **Prof. Sahib Singh** (`pu.ss`) | Listening and banis show Sant Singh Khalsa first; the Ang reader lets you pick | As BaniDB |
| `banis/*.json` | Saved copies of the 7 Nitnem banis, downloaded from BaniDB by `tools/fetch_banis.py` | `banis.js` | As BaniDB |
| `assets/banidb-logo.png` | BaniDB's logo, unaltered from banidb.com | The "Powered by BaniDB" credit only | BaniDB's |
| Web Speech API (`SpeechRecognition`) | Speech to text. Chrome and Edge use their makers' online services (Punjabi, `pa-IN`); iPhone, iPad and Safari use Apple's recogniser (Hindi, `hi-IN`, turned into Gurmukhi by `gurbani.js`) | `app.js` | Built into the browser, no key. Audio leaves the device. |
| [Google Fonts](https://fonts.google.com/) | Noto Serif Gurmukhi, Noto Sans Gurmukhi, Inter | `index.html`, `ang.html` | SIL Open Font License |
| [GitHub Pages](https://pages.github.com/) | Hosting (see [DEPLOY.md](DEPLOY.md)) | — | Free for public repositories |

Not used yet, but researched for the future enhancements below:
[karansea/indicconformer-stt-pa-ctc-shabad-preview](https://huggingface.co/karansea/indicconformer-stt-pa-ctc-shabad-preview)
(MIT), its base model
[ai4bharat/indicconformer_stt_pa_hybrid_ctc_rnnt_large](https://huggingface.co/ai4bharat/indicconformer_stt_pa_hybrid_ctc_rnnt_large)
(MIT), and the
[live Gurbani captioning benchmark](https://github.com/karanbirsingh/live-gurbani-captioning-benchmark-v1)
by Karanbir Singh, with its prototype at [bani.karanbirsingh.com](https://bani.karanbirsingh.com).

## Banis saved in the app

The Nitnem banis (Japji Sahib, Jaap Sahib, Tav Prasad Savaiye, Chaupai Sahib, Anand Sahib,
Rehras Sahib, Kirtan Sohila) are saved in `banis/` so they open instantly. When listening hears
a line from one of them, the whole bani opens as a paath, with the next 2 lines showing under the
current one. To save more, use their BaniDB IDs:

```bash
python3 tools/fetch_banis.py 31
```

then add them to `NITNEM_BANIYAN` in `banis.js`.

## Files

- `index.html`, `app.js`: the page: listening, matching, results, full view
- `present.js`: the slideshow
- `gurbani.js`: matching heard Gurmukhi against Gurbani lines, and following a reading
- `banis.js`: loading banis
- `ang.html`, `ang.js`, `ang.css`: reading Sri Guru Granth Sahib Ji by ang
- `style.css`
- `assets/banidb-logo.png`: BaniDB's logo, for the credit
- `tools/fetch_banis.py`: saves banis from BaniDB into `banis/`
- `DEPLOY.md`: deploying your own copy, and API keys

## Future enhancements

In order of impact. None needs an API key unless it says so.

### 1. A Gurbani-trained speech model (`karansea/indicconformer-stt-pa-ctc-shabad-preview`)

**Why:** the browser's recogniser is a general Punjabi model. It wasn't trained on Gurbani's
vocabulary (Sant Bhasha), struggles with kirtan (music, held notes, repeated lines), and iPhones
have no Punjabi at all. This model is fine-tuned for live Gurbani captioning.

**What it is** (from its model card): a CTC-only fine-tune of AI4Bharat's IndicConformer Punjabi
model, trained in April 2026. MIT licence, public, no token needed.

- Files: `model.int8.onnx` (184 MB, use this one), `model.onnx` (480 MB),
  `tokenizer.model` (SentencePiece), `edge-vocab.json`.
- In: `audio`, float32 `[1, T]` at **16 kHz mono**, and `audio_len`, int64 `[1]`.
- Out: `log_probs`, `[1, T', 257]` (256 Gurmukhi pieces, with the CTC blank at 256), and `out_len`.
- Its author says raw transcripts **must not be shown to users**: they must be matched to real
  Gurbani first. `gurbani.js` already does that with what the browser hears today.

**Steps:**

1. **Try it offline first.** Run the model card's Python example on a few 16 kHz WAV recordings
   of paath and kirtan, and compare its Gurmukhi with what the app hears now.
2. **Choose where it runs:**
   - *In the browser* with [`onnxruntime-web`](https://onnxruntime.ai/docs/get-started/with-javascript/web.html)
     (WebGPU, or WASM as a fallback). Free to run, audio stays on the device, works on iPhone and
     offline after the first load. But it's a 184 MB download, and slow phones may not keep up.
     Load it from `https://huggingface.co/karansea/indicconformer-stt-pa-ctc-shabad-preview/resolve/main/model.int8.onnx`
     and keep it with the Cache Storage API. Don't commit it: GitHub rejects files over 100 MB.
   - *On a server*: a small Python service (FastAPI + `onnxruntime` on CPU) behind a WebSocket.
     Works on any phone, but needs an account with a host (e.g. Google Cloud Run, Fly.io,
     Hugging Face Inference Endpoints) and costs money to run.
3. **Capture audio** in a new file, e.g. `stt.js`: `getUserMedia` and an `AudioWorklet`,
   downsampled to 16 kHz mono float32, in a rolling buffer.
4. **Run the model** every 1–2 s on the last 5–8 s of audio and decode greedily, as in the model
   card: take the most likely piece per frame, collapse repeats, drop blanks, then decode with the
   SentencePiece tokenizer.
5. **Feed the text into the existing matcher.** Call the same code `onSpeech` in `app.js` calls
   today. `gurbani.js` needs no change. Keep the browser recogniser as a fallback, with a
   setting to choose between them.
6. **Measure it** (enhancement 3) before making it the default.

### 2. Decoding limited to Gurbani

**Why:** greedy decoding can produce words that aren't in Gurbani. Limiting decoding to Gurbani's
own words makes the text, and so the matching, more accurate.

**Steps:**

1. Download all Gurbani lines from BaniDB (as `tools/fetch_banis.py` does for banis).
2. Build a word-level language model from them (e.g. [KenLM](https://github.com/kpu/kenlm)), and
   decode with beam search ([`pyctcdecode`](https://github.com/kensho-technologies/pyctcdecode) on
   a server).
3. Or, once a shabad is open, score each of its lines directly against the model's output and pick
   the best: a smaller job that also runs in the browser.

### 3. Measure accuracy with the live Gurbani captioning benchmark

**Why:** without a benchmark there's no way to tell whether a change helped.
[live-gurbani-captioning-benchmark-v1](https://github.com/karanbirsingh/live-gurbani-captioning-benchmark-v1)
has 4 kirtan recordings (about 57 minutes scored) with the line being sung at each second, in
BaniDB shabad and line IDs.

**Steps:**

1. Follow its README to download the audio (`yt-dlp`, `ffmpeg`) and the ground truth.
2. Write a small script that feeds a recording through the app's matching (`gurbani.js`) and writes
   the `(shabad_id, line_idx)` predictions in the benchmark's format.
3. Score today's browser recogniser, then each enhancement, with its `eval.py`.

### 4. Quick wins with the current recogniser

1. In `startListening` in `app.js`, set `rec.maxAlternatives = 3`–`5`, and in `onSpeech` match every
   alternative, not just the first. The second guess is often the right Gurbani word.
2. Once a shabad is open, require less evidence to move forward one line than to jump elsewhere.
3. Recommend good microphone placement: near the speaker, or a line-out from the Gurdwara sound
   desk, beats a phone in the sangat.

### 5. Ang reader

1. **Link from listening to the ang:** in the full view, make "Ang N" a link to `ang.html#N`.
2. **Punjabi translation and larivaar**, already in BaniDB's answer (`translation.pu.ss`,
   `larivaar`), as checkboxes like the listening page's **Display** menu.
3. **Other granths:** `ang.js` asks for source `G` (Sri Guru Granth Sahib Ji). Other sources have
   their own IDs in BaniDB; add a source picker and use each source's last ang.
4. **Offline:** a service worker that caches the app's files and the angs already read.

### 6. Gurdwara projectors

Projectors in many Gurdwaras run SikhiToTheMax (STTM) Desktop, which can be driven remotely by its
Bani Controller (see the captioning benchmark's README). Sending the line the app is following
would put it on the Gurdwara screen.

**Steps:** read the STTM Bani Controller protocol, then add a "Send to STTM" setting that sends each
line `app.js` moves to.

### 7. Your own domain

Buy a domain, add a `CNAME` file containing it, and point its DNS at GitHub Pages
([GitHub's guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site)).

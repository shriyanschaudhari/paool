# Voices

The spoken lines in Paool are synthetic, and the page says so. Every speaker is an unnamed ordinary person. No real person's voice is copied, and no historical figure is given a voice.

- **Marathi and Maharashtri Prakrit:** [Maya 2 Native](https://huggingface.co/maya-research/maya2-native) (Apache-2.0) with the [Mimi](https://huggingface.co/kyutai/mimi) codec (CC BY 4.0). Ten Indian voices. No voice made for Hindi is used.
- **British English:** [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache-2.0), run with `kokoro-onnx`, with its own ready-made British voices.
- **Checking:** Whisper large-v3 writes down what it hears, and that is compared with the line. It cannot judge Prakrit, so there only the length is checked. Nobody who speaks Marathi or Prakrit for a living has checked the recordings yet.

## The lines

- `talk.txt`: conversations. `id|voice|language|words|who|how it is said`
- `street.txt`, `events.txt`, `calls.txt`: `voice|speaker mr|speaker en|Marathi|English|Prakrit|language`

A person keeps one voice everywhere: it is chosen from who they are (`lines.py`).

## Recording again

Put the models in one folder (`maya/`, `mimi/`, `src/maya2/`) and name it in `VOICE_MODELS`. Then, in this order:

1. `marathi.py TAKES 1` and `english.py KOKORO_DIR TAKES 1`: only what is missing is recorded. About 8 GB of memory is needed.
2. `check.py TAKES WHISPER`: scores each take.
3. For poor ones: `marathi.py TAKES 2 keys.txt`, then check again.
4. `pack.py TAKES`: trims, evens the loudness and writes one MP3 for each person, event and street age, and the timings into the page's data.

Better still, record a Marathi speaker: save `KEY.1.wav` and a `KEY.1.json` with the line's fields and `"score": 1`, and only step 4 is needed.

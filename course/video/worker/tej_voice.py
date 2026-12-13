#!/usr/bin/env python3
"""The owner's approved narration voice: ElevenLabs "Tej_voice", exactly as CourseSmith calls it.

    python3 tej_voice.py --text-file line.txt --out c01.mp3
    python3 tej_voice.py --text "Now let's write it." --out a-end.mp3

POST /v1/text-to-speech/HRs5R8FwJBHvsw52nKMv?output_format=mp3_44100_192, model eleven_multilingual_v2,
stability 0.6, similarity_boost 0.8, style 0.0, use_speaker_boost true, speed 0.95. Plain text only (this model
takes no emotion tags). Use the clip as it comes back: no tempo change, atempo, time-stretch or speed-up/slow-down.
The key is read from ELEVENLABS_API_KEY or the Keyframes folder's .env.local; it is never printed or logged.
Prints the clip's path, length and the request's character count.
"""
import argparse, json, os, re, subprocess, sys, urllib.error, urllib.request
from pathlib import Path

VOICE = "HRs5R8FwJBHvsw52nKMv"
URL = f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_192"
BODY = {"model_id": "eleven_multilingual_v2",
        "voice_settings": {"stability": 0.6, "similarity_boost": 0.8, "style": 0.0, "use_speaker_boost": True, "speed": 0.95}}
ENV = Path(os.environ.get("KEYFRAMES_DIR", Path.home() / "keyframes")) / ".env.local"


def key():
    k = os.environ.get("ELEVENLABS_API_KEY", "")
    if not k and ENV.exists():
        k = next((l.split("=", 1)[1].strip().strip("\"'") for l in ENV.read_text().splitlines() if l.startswith("ELEVENLABS_API_KEY=")), "")
    return k or sys.exit("tej_voice: no ELEVENLABS_API_KEY in the environment or in .env.local")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    g = ap.add_mutually_exclusive_group(required=True)
    g.add_argument("--text")
    g.add_argument("--text-file", type=Path)
    ap.add_argument("--out", required=True, type=Path)
    a = ap.parse_args()
    text = (a.text if a.text is not None else a.text_file.read_text()).strip()
    if re.search(r"\[[a-z ]+\]", text):
        sys.exit("tej_voice: remove [tags]: eleven_multilingual_v2 reads them aloud")
    req = urllib.request.Request(URL, data=json.dumps({**BODY, "text": text}).encode(), method="POST",
                                 headers={"xi-api-key": key(), "Content-Type": "application/json", "Accept": "audio/mpeg"})
    # Many workers voice at once: a 429 (too many concurrent requests / rate limit) or a 5xx is retried with
    # backoff (up to ~6 minutes). Any other error, or the last retry, stops with the provider's message.
    import random, time
    for attempt in range(9):
        try:
            with urllib.request.urlopen(req, timeout=180) as r:
                audio = r.read()
                chars = r.headers.get("x-character-count") or r.headers.get("character-cost")
            break
        except urllib.error.HTTPError as e:
            if (e.code == 429 or e.code >= 500) and attempt < 8:
                time.sleep(min(60, 2 ** attempt) + random.uniform(0, 3))
                continue
            sys.exit(f"tej_voice: ElevenLabs answered {e.code}: {e.read().decode(errors='replace')[:300]}")
        except (urllib.error.URLError, TimeoutError) as e:
            if attempt < 8:
                time.sleep(min(60, 2 ** attempt) + random.uniform(0, 3))
                continue
            sys.exit(f"tej_voice: ElevenLabs request failed: {e}")
    a.out.parent.mkdir(parents=True, exist_ok=True)
    a.out.write_bytes(audio)
    d = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(a.out)],
                       capture_output=True, text=True).stdout.strip()
    print(json.dumps({"out": str(a.out), "seconds": float(d or 0), "characters": int(chars) if chars else len(text)}))


if __name__ == "__main__":
    main()

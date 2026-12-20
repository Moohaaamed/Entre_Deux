"""Build offline EN/AR text packs from the published French atlas pages.

Set DEEPL_AUTH_KEY in the process environment before running this script.
The key is only read from the environment and is never written to disk.
"""
from __future__ import annotations

import html
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGES = [ROOT / "index.html", ROOT / "methodologie.html", ROOT / "transversal.html"]
PAGES += sorted((ROOT / "sections").glob("*/index.html"))
PACK_DIR = ROOT / "assets" / "i18n"
ENDPOINT = "https://api-free.deepl.com/v2/translate"
BRAND_RE = re.compile(r"entre[-\u2010-\u2011\u2012\u2013\u2014]deux", re.I)
JS_STRING_RE = re.compile(r"(['\"`])((?:\\.|(?!\1)[\s\S])*)\1")
JSX_TEXT_RE = re.compile(r">([^<>{}\n]+)<")
ACRONYMS = ("RGPH", "HCP", "AMO", "MSPS", "ACAPS", "ANAM", "CERED", "ESSP", "BIT", "ODD")


class TextInventory(HTMLParser):
    """Collect user-facing text/attributes and candidate JS display strings."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.skip_tags = 0
        self.in_script = False
        self.script_parts: list[str] = []
        self.items: set[str] = set()

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag in ("script", "style", "noscript", "template"):
            self.skip_tags += 1
        if tag == "script":
            self.in_script = True
            self.script_parts = []
        for name, value in attrs:
            if name in {"alt", "title", "aria-label", "placeholder", "value"} and value:
                self.add(value)

    def handle_endtag(self, tag: str) -> None:
        if tag == "script":
            self.in_script = False
            self.add_script_strings("".join(self.script_parts))
        if tag in ("script", "style", "noscript", "template") and self.skip_tags:
            self.skip_tags -= 1

    def handle_data(self, data: str) -> None:
        if self.in_script:
            self.script_parts.append(data)
        elif not self.skip_tags:
            self.add(data)

    def add(self, text: str) -> None:
        text = text.strip()
        if text and re.search(r"[A-Za-zÀ-ÖØ-öø-ÿ\u0600-\u06ff]", text):
            self.items.add(text)

    def add_script_strings(self, script: str) -> None:
        for quote, raw in JS_STRING_RE.findall(script):
            if quote == "`" and "${" in raw:
                continue
            try:
                if quote == '"':
                    value = json.loads('"' + raw.replace('"', '\\"') + '"')
                else:
                    value = re.sub(r"\\u([0-9a-fA-F]{4})", lambda m: chr(int(m.group(1), 16)), raw)
                    value = re.sub(r"\\x([0-9a-fA-F]{2})", lambda m: chr(int(m.group(1), 16)), value)
                    value = value.replace("\\'", "'").replace('\\"', '"').replace("\\n", " ").replace("\\r", " ").replace("\\t", " ").replace("\\\\", "\\")
            except (ValueError, UnicodeDecodeError):
                value = raw.replace("\\'", "'").replace('\\"', '"').replace("\\n", " ")
            value = html.unescape(value).strip()
            if len(value) < 2 or len(value) > 5000 or not re.search(r"[A-Za-zÀ-ÖØ-öø-ÿ]", value):
                continue
            if "<" in value or ">" in value or "${" in value:
                continue
            # Display strings generally contain spaces, accents, or title case.
            # This avoids translating identifiers, CSS classes, paths, and code.
            if (any(ch.isspace() for ch in value) or
                    re.search(r"[À-ÖØ-öø-ÿ]", value) or
                    (value[:1].isupper() and len(value.split()) == 1 and len(value) <= 40)):
                if not re.fullmatch(r"[A-Za-z0-9_-]+", value) or value.isupper():
                    self.add(value)


def protected(text: str) -> tuple[str, list[str]]:
    brands: list[str] = []
    def hide(match: re.Match[str]) -> str:
        brands.append(match.group(0))
        return f"ZXQBRAND{len(brands)-1}QXZ"
    return BRAND_RE.sub(hide, text), brands


def restore(text: str, brands: list[str]) -> str:
    for i, brand in enumerate(brands):
        text = text.replace(f"ZXQBRAND{i}QXZ", brand)
    return text


def batches(items: list[str], max_items: int = 45, max_chars: int = 95000):
    batch: list[str] = []
    size = 0
    for text in items:
        if batch and (len(batch) >= max_items or size + len(text) > max_chars):
            yield batch
            batch, size = [], 0
        batch.append(text)
        size += len(text)
    if batch:
        yield batch


def translate(items: list[str], target: str, key: str) -> dict[str, str]:
    result: dict[str, str] = {}
    for batch_no, batch in enumerate(batches(items), 1):
        hidden = [protected(text) for text in batch]
        payload = {
            "text": [text for text, _ in hidden],
            "source_lang": "FR",
            "target_lang": target,
            "context": "Atlas territorial de Casablanca-Settat : démographie, urbanisation, ménages, éducation, santé, emploi et conditions de vie. Conserver les noms de lieux et les sigles institutionnels.",
            "preserve_formatting": True,
        }
        req = urllib.request.Request(
            ENDPOINT,
            data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
            headers={"Authorization": f"DeepL-Auth-Key {key}", "Content-Type": "application/json"},
            method="POST",
        )
        for attempt in range(4):
            try:
                with urllib.request.urlopen(req, timeout=60) as response:
                    data = json.load(response)
                break
            except urllib.error.HTTPError as exc:
                # Never print a response body: it may contain request details.
                if exc.code in (429, 500, 502, 503, 504) and attempt < 3:
                    time.sleep(2 ** attempt)
                    continue
                raise RuntimeError(f"DeepL request failed with HTTP {exc.code} (batch {batch_no}).") from None
            except (urllib.error.URLError, TimeoutError) as exc:
                if attempt < 3:
                    time.sleep(2 ** attempt)
                    continue
                raise RuntimeError(f"DeepL network request failed on batch {batch_no}: {type(exc).__name__}.") from None
        translations = data.get("translations", [])
        if len(translations) != len(batch):
            raise RuntimeError(f"DeepL returned an incomplete batch {batch_no}.")
        for source, translated, (_hidden, brands) in zip(batch, translations, hidden):
            result[source] = restore(translated["text"], brands)
        print(f"{target}: batch {batch_no}, {len(batch)} strings")
    return result


def main() -> None:
    key = os.environ.get("DEEPL_AUTH_KEY", "").strip()
    if not key:
        raise SystemExit("Set DEEPL_AUTH_KEY in the process environment; the key is never stored by this tool.")
    source_texts: set[str] = set()
    for page in PAGES:
        parser = TextInventory()
        parser.feed(page.read_text(encoding="utf-8"))
        source_texts.update(parser.items)
    film_source = ROOT / "film-player-src" / "src"
    if film_source.exists():
        for source in sorted([*film_source.rglob("*.tsx"), *film_source.rglob("*.ts")]):
            text = source.read_text(encoding="utf-8")
            parser = TextInventory()
            parser.add_script_strings(text)
            for jsx_text in JSX_TEXT_RE.findall(text):
                parser.add(jsx_text)
            source_texts.update(parser.items)
    sources = sorted(source_texts)
    PACK_DIR.mkdir(parents=True, exist_ok=True)
    print(f"Found {len(sources)} unique page and script strings ({sum(map(len, sources)):,} characters).")
    for target, filename in (("EN-GB", "en.json"), ("AR", "ar.json")):
        translated = translate(sources, target, key)
        json_text = json.dumps(translated, ensure_ascii=False, indent=2) + "\n"
        (PACK_DIR / filename).write_text(json_text, encoding="utf-8")
        lang = filename[:2]
        js_text = f"window.ENTRE_DEUX_I18N=window.ENTRE_DEUX_I18N||{{}};window.ENTRE_DEUX_I18N.{lang}={json.dumps(translated, ensure_ascii=False, separators=(',', ':'))};\n"
        (PACK_DIR / f"{lang}.js").write_text(js_text, encoding="utf-8")
        print(f"Wrote {filename}: {len(translated)} entries.")


if __name__ == "__main__":
    main()

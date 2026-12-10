#!/usr/bin/env python3
"""Generate the stock WebP previews from a running local Vite dev server."""

import argparse
import base64
import hashlib
import json
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "public/model-thumbnails"
MANIFEST = ROOT / "src/components/editor/modelThumbnailAssets.json"
WIDTHS = (480, 960)


def webp_bytes(data_url):
    prefix, data = data_url.split(",", 1)
    if prefix != "data:image/webp;base64":
        raise ValueError("Chromium did not encode WebP")
    return base64.b64decode(data)


def generate(url, requested_ids):
    harness = url.rstrip("/") + "/__generate_model_thumbnails"
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        page = browser.new_page()
        page.route(harness, lambda route: route.fulfill(content_type="text/html", body="<!doctype html>"))
        page.goto(harness)
        ids = page.evaluate("""async () => {
          const { modelRepository } = await import('/src/core/models/modelRepository.ts');
          const { createModelDraft } = await import('/src/components/editor/useModelDrafts.ts');
          const { getModelThumbnail } = await import('/src/components/editor/modelThumbnailRenderer.ts');
          window.renderStockThumbnail = async id => {
            const consist = modelRepository.getConsist(id);
            const theme = createModelDraft(consist).theme;
            const large = await getModelThumbnail(consist, theme, new AbortController().signal);
            if (!large) throw new Error(`No thumbnail rendered for ${id}`);
            const image = new Image();
            image.src = large;
            await image.decode();
            if (image.width !== 960 || image.height !== 540) throw new Error(`Unexpected thumbnail size for ${id}`);
            const small = document.createElement('canvas');
            small.width = 480;
            small.height = 270;
            const context = small.getContext('2d');
            context.imageSmoothingQuality = 'high';
            context.drawImage(image, 0, 0, small.width, small.height);
            return [small.toDataURL('image/webp', 0.88), large];
          };
          return modelRepository.getManifest().map(model => model.id);
        }""")
        ids = set(ids)
        if requested_ids - ids:
            raise ValueError(f"Unknown model IDs: {', '.join(sorted(requested_ids - ids))}")
        selected = sorted(requested_ids or ids)
        images = {}
        for index, model_id in enumerate(selected, start=1):
            data_urls = page.evaluate("id => window.renderStockThumbnail(id)", model_id)
            images[model_id] = tuple(map(webp_bytes, data_urls))
            if index % 10 == 0 or index == len(selected):
                print(f"Rendered {index}/{len(selected)} models", flush=True)
        browser.close()
    return images


def publish(images, partial):
    previous = json.loads(MANIFEST.read_text()) if MANIFEST.exists() else {}
    versions = previous.copy() if partial else {}
    ASSETS.mkdir(parents=True, exist_ok=True)
    for model_id, variants in images.items():
        version = hashlib.sha256(b"".join(variants)).hexdigest()[:12]
        versions[model_id] = version
        for width, variant in zip(WIDTHS, variants):
            asset = ASSETS / f"{model_id}.{version}-{width}.webp"
            if not asset.exists() or asset.read_bytes() != variant:
                asset.write_bytes(variant)

    manifest_text = json.dumps(versions, indent=2, sort_keys=True) + "\n"
    if not MANIFEST.exists() or MANIFEST.read_text() != manifest_text:
        temporary = MANIFEST.with_suffix(".tmp")
        temporary.write_text(manifest_text)
        temporary.replace(MANIFEST)

    for model_id, old_version in previous.items():
        if versions.get(model_id) != old_version:
            for width in WIDTHS:
                (ASSETS / f"{model_id}.{old_version}-{width}.webp").unlink(missing_ok=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url", default="http://localhost:3000", help="Local Vite dev server URL")
    parser.add_argument("--model", action="append", default=[], help="Only regenerate this model ID (repeatable)")
    args = parser.parse_args()
    images = generate(args.url, set(args.model))
    publish(images, bool(args.model))

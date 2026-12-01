"""Prepare 9:16 portrait videos, matching posters and a frontend manifest."""

import argparse
import json
from pathlib import Path
import shutil
import subprocess
import tempfile


ROOT = Path(__file__).resolve().parents[1]


def prepare(directory):
    directory = directory.resolve()
    relative_directory = directory.relative_to(ROOT)
    if not directory.is_dir():
        raise ValueError(f"Directory does not exist: {directory}")
    if not shutil.which("ffmpeg"):
        raise RuntimeError("FFmpeg is missing. Install it and add it to PATH.")

    sources = sorted(
        path for path in directory.iterdir()
        if path.suffix.lower() == ".mp4"
        and not path.stem.endswith(".optimized")
    )
    if not sources:
        raise ValueError(f"No source MP4 files found in {directory}")

    manifest = {}
    with tempfile.TemporaryDirectory(dir=directory) as temporary:
        for source in sources:
            video = Path(temporary) / f"{source.stem}.optimized.mp4"
            poster = Path(temporary) / f"{source.stem}.webp"
            subprocess.run([
                "ffmpeg", "-hide_banner", "-loglevel", "error", "-nostdin",
                "-y", "-i", str(source), "-map", "0:v:0", "-an",
                "-vf", (
                    "scale=576:1024:force_original_aspect_ratio=increase:force_divisible_by=2,"
                    "crop=576:1024,setsar=1"
                ),
                "-c:v", "libx264", "-preset", "slow", "-crf", "23",
                "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(video),
            ], check=True)
            # Use decoded frame zero of the final video to match playback.
            subprocess.run([
                "ffmpeg", "-hide_banner", "-loglevel", "error", "-nostdin",
                "-y", "-i", str(video), "-map", "0:v:0", "-frames:v", "1",
                "-vf", "format=rgb24", "-c:v", "libwebp",
                "-lossless", "1", str(poster),
            ], check=True)
            video.replace(directory / video.name)
            poster.replace(directory / poster.name)
            manifest[source.stem] = {
                "video": (relative_directory / video.name).as_posix(),
                "poster": (relative_directory / poster.name).as_posix(),
            }
            print(f"Prepared {source.name}")

        manifest_path = Path(temporary) / "animations.json"
        manifest_path.write_text(
            json.dumps(manifest, indent=2) + "\n", encoding="utf-8"
        )
        manifest_path.replace(directory / "animations.json")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", nargs="?", type=Path, default=ROOT / "images")
    arguments = parser.parse_args()
    try:
        prepare(arguments.directory)
    except (ValueError, RuntimeError, OSError, subprocess.CalledProcessError) as error:
        parser.exit(1, f"Error: {error}\n")

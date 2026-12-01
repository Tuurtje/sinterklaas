import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest

from prepare_portraits import ROOT, prepare


@unittest.skipUnless(
    shutil.which("ffmpeg") and shutil.which("ffprobe"),
    "FFmpeg and ffprobe are required",
)
class PreparePortraitsTests(unittest.TestCase):
    def test_batch_has_matching_portrait_posters_and_preserves_sources_on_rerun(self):
        with tempfile.TemporaryDirectory(dir=ROOT) as temporary:
            directory = Path(temporary)
            for name, size in [("sophie", "360x640"), ("ton", "640x360")]:
                subprocess.run([
                    "ffmpeg", "-v", "error", "-nostdin",
                    "-f", "lavfi", "-i", f"testsrc2=size={size}:rate=10",
                    "-f", "lavfi", "-i", "sine=frequency=440",
                    "-t", "0.3", "-c:v", "libx264", "-c:a", "aac",
                    str(directory / f"{name}.mp4"),
                ], check=True)
            original_hashes = {
                path.name: hashlib.sha256(path.read_bytes()).digest()
                for path in directory.glob("*.mp4")
            }

            for _ in range(2):
                prepare(directory)
                manifest = json.loads((directory / "animations.json").read_text())
                self.assertEqual(set(manifest), {"sophie", "ton"})
                for name, entry in manifest.items():
                    video = ROOT / entry["video"]
                    streams = json.loads(subprocess.check_output([
                        "ffprobe", "-v", "error", "-show_streams",
                        "-of", "json", str(video),
                    ]))["streams"]
                    self.assertEqual(len(streams), 1)
                    self.assertEqual(streams[0]["codec_type"], "video")
                    self.assertEqual(streams[0]["codec_name"], "h264")
                    self.assertEqual((streams[0]["width"], streams[0]["height"]), (576, 1024))
                    self.assertEqual(
                        hashlib.sha256((directory / f"{name}.mp4").read_bytes()).digest(),
                        original_hashes[f"{name}.mp4"],
                    )

                    frames = []
                    for media in (video, ROOT / entry["poster"]):
                        frames.append(subprocess.check_output([
                            "ffmpeg", "-v", "error", "-i", str(media),
                            "-frames:v", "1", "-pix_fmt", "rgb24",
                            "-f", "rawvideo", "-",
                        ]))
                    self.assertEqual(len(frames[0]), 576 * 1024 * 3)
                    self.assertEqual(frames[0], frames[1])


if __name__ == "__main__":
    unittest.main()

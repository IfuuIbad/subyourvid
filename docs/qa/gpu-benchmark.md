# GPU (Vulkan) benchmark — whisper.cpp on this machine

Date: 2026-12-13
Machine: AMD Radeon RX 6600 XT (8GB VRAM), Windows 11.

## What changed

The whisper.cpp binary this app was using (`WHISPER_CPP_BIN` in `.env`, pinned to a prebuilt
`b5907` CI release — see `src/config/services.rs`) was a **CPU-only** build. Its own init log proved
it:

```
whisper_init_with_params_no_state: use gpu    = 1
whisper_init_with_params_no_state: devices    = 1
whisper_init_with_params_no_state: backends   = 1
whisper_backend_init_gpu: device 0: CPU (type: 0)
whisper_backend_init_gpu: no GPU found
```

`use gpu = 1` is whisper-cli's default — it *wants* a GPU — but this build only ever registered the
CPU backend, so it silently fell back every time.

Rebuilt from source (`https://github.com/ggml-org/whisper.cpp`, cloned to `F:/build/whisper.cpp`)
with the Vulkan backend enabled:

```
cmake -B build -G "Visual Studio 17 2022" -A x64 -DGGML_VULKAN=ON
cmake --build build --config Release --target whisper-cli
```

Note: current whisper.cpp names the Vulkan option `GGML_VULKAN` (ggml's backend registry), not the
older `WHISPER_VULKAN`. CPU stays enabled too (`GGML_CPU=ON`, the default) — this is CPU+Vulkan, not
Vulkan-only, so it still works on machines without a Vulkan driver.

Toolchain added to the machine: CMake (`winget install Kitware.CMake`) and the LunarG Vulkan SDK
1.4.363.0, neither previously installed. MSVC Build Tools 2022 (14.44.35207) were already present.

The old binary was kept as `whisper-cli.exe.cpu` next to the real one
(`C:\Users\paimon\AppData\Local\Programs\whisper.cpp\`) before the new build was copied over it,
along with its runtime DLLs (`ggml.dll`, `ggml-cpu.dll`, `ggml-vulkan.dll`, `ggml-base.dll`,
`whisper.dll` — the build is `BUILD_SHARED_LIBS=ON`, so the exe doesn't run without them next to it).

## Proof: GPU backend active

```
ggml_vulkan: Found 1 Vulkan devices:
ggml_vulkan: 0 = AMD Radeon RX 6600 XT (AMD proprietary driver) | uma: 0 | rebar: 0 | fp16: 1 | bf16: 0 | fp4: 0 | warp size: 32 | shared memory: 32768 | int dot: 1 | matrix cores: none
whisper_init_with_params_no_state: use gpu    = 1
whisper_init_with_params_no_state: devices    = 2
whisper_init_with_params_no_state: backends   = 2
whisper_model_load:      Vulkan0 total size =   487.01 MB
whisper_backend_init_gpu: device 0: Vulkan0 (type: 1)
whisper_backend_init_gpu: found GPU device 0: Vulkan0 (type: 1, cnt: 0)
whisper_backend_init_gpu: using Vulkan0 backend
```

`backends = 2` (CPU + Vulkan) and the device name confirm the GPU path is really selected, matching
the app's new `-ng` (no-gpu) flag being the only way to force CPU now (`src/services/whisper.rs`).

## Benchmark

- **Fixture**: `F:\build\gpu-benchmark\fixture.wav` — 30s, 16kHz mono, a synthesized 440Hz sine tone
  (`ffmpeg -f lavfi -i "sine=frequency=440:duration=30" -ar 16000 -ac 1 -c:a pcm_s16le fixture.wav`).
  No real-speech audio fixture exists in this repo; a tone fixture still exercises the full
  model-load + encode + decode pipeline, which is what the GPU path accelerates. Real speech of the
  same length would transcribe non-trivial text instead of near-silence, but the timing breakdown
  below is unaffected by that — whisper's encoder/decoder cost is driven by audio length and model
  size, not by what's actually said.
- **Model**: `ggml-small.bin` (487 MB) — the app's recommended default.
- **Command**: `whisper-cli -m ggml-small.bin -f fixture.wav -of <out> -oj` (same for both runs,
  only the binary differs).

| Backend | Wall time (`Start-Process` measured) | load time | encode time | total (whisper's own timer) |
| --- | --- | --- | --- | --- |
| CPU (`whisper-cli.exe.cpu`, original) | 14.19 s | 7738.62 ms | 4375.29 ms | 13107.56 ms |
| GPU (Vulkan, new build) | 9.10 s | 1027.91 ms | 1563.89 ms | 6909.35 ms |

GPU is **~35% faster wall-clock** and **~2.8x faster on the encoder** (the actual compute-heavy
step) on this 30s fixture. The gap is narrowed here by two things that matter more on a short clip
than a long one: fixed model-load overhead (which GPU also wins, 1.0s vs 7.7s — likely Vulkan
uploading weights faster than the CPU backend's init path) and Vulkan's `batchd` (decoder sampling)
step actually running *slower* than CPU's (3573.75ms vs 595.38ms) on this tiny, mostly-silent
fixture — per-token dispatch overhead on the GPU isn't worth it for a handful of decode steps.
On longer or speech-heavy audio, where the encoder dominates total time, the GPU's encoder win
should translate into a bigger overall speedup than this 35%.

Raw logs: `F:\build\gpu-benchmark\cpu-run.log`, `F:\build\gpu-benchmark\gpu-run.log` (scratch
directory, not committed).

## Settings used

- No VAD, no denoise, no language pin, default thresholds — a plain `whisper-cli` invocation, no
  per-project settings from the app layered on top of this particular benchmark run.
- `-ng` (no-gpu) was *not* passed to either run; the CPU timing comes from the literal CPU-only
  binary, not the Vulkan build forced onto CPU — that's the actual old-vs-new comparison the app's
  users experience.

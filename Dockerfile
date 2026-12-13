# syntax=docker/dockerfile:1

# SubYourVid image. Build: docker compose up --build
# Whisper models are NOT baked into the image — see README ("Whisper models").

ARG NODE_IMAGE=node:22-bookworm-slim
# trixie (Debian13): ort's prebuilt onnxruntime needs glibc>=2.38 + GCC13 libstdc++
# (__isoc23_strtol / _M_replace_cold) — bookworm's glibc2.36 failed the release link.
ARG RUST_IMAGE=rust:1.99-slim-trixie
ARG DEBIAN_IMAGE=debian:trixie-slim

# --- Stage 1: frontend assets ----------------------------------------
FROM ${NODE_IMAGE} AS frontend
WORKDIR /app
COPY package.json package-lock.json tsconfig.json vite.config.ts ./
COPY resources ./resources
COPY templates ./templates
# pages import the root lib/ TS-mirror ('../../../lib/...'); needed before npm run build.
COPY lib ./lib
RUN npm ci && npm run build

# --- Stage 2: whisper.cpp CLI (transcription backend) ----------------
FROM ${DEBIAN_IMAGE} AS whispercpp
ARG WHISPER_CPP_VERSION=v1.9.6
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl cmake g++ make \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /src
RUN curl -fsSL "https://github.com/ggml-org/whisper.cpp/archive/refs/tags/${WHISPER_CPP_VERSION}.tar.gz" \
        | tar -xz --strip-components=1 \
    && cmake -B build -DCMAKE_BUILD_TYPE=Release -DWHISPER_BUILD_TESTS=OFF \
    && cmake --build build --config Release -j "$(nproc)" --target whisper-cli

# --- Stage 3: Rust build ---------------------------------------------
FROM ${RUST_IMAGE} AS builder
RUN apt-get update \
    && apt-get install -y --no-install-recommends build-essential pkg-config libssl-dev \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY Cargo.toml Cargo.lock build.rs ./
COPY .cargo ./.cargo
COPY src ./src
COPY database ./database
RUN cargo build --release

# --- Stage 4: runtime ------------------------------------------------
FROM ${DEBIAN_IMAGE} AS runtime
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl ffmpeg \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --from=whispercpp /src/build/bin/whisper-cli /usr/local/bin/whisper-cli
COPY --from=builder /app/target/release/subyourvid /app/subyourvid
COPY public ./public
COPY --from=frontend /app/public/build ./public/build
COPY resources/views ./resources/views
COPY .env.example ./.env.example
COPY docker/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh \
    && mkdir -p storage/app storage/framework/sessions storage/logs
ENV SERVER_HOST=0.0.0.0 \
    SERVER_PORT=8000 \
    WHISPER_CPP_BIN=/usr/local/bin/whisper-cli \
    WHISPER_MODELS_DIR=storage/app/models
EXPOSE 8000
ENTRYPOINT ["/entrypoint.sh"]

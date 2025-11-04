# Svelte Frontend Dockerfile - SvelteKit with Bun
FROM oven/bun:1 as build

WORKDIR /app

# Copy package files first for better caching
COPY package.json bun.lock ./

# Install dependencies
RUN bun install

# Copy all source files
COPY . .

ENV ENVIRONMENT=docker
ENV BODY_SIZE_LIMIT=Infinity

# Build the app
RUN bun run build

# Production stage
FROM oven/bun:1

WORKDIR /app

# Install GraphicsMagick for PDF processing
RUN apt-get update && apt-get install -y graphicsmagick && rm -rf /var/lib/apt/lists/*

# Copy built files and dependencies from build stage
COPY --from=build /app/build ./build
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules

ENV PORT=80
ENV BODY_SIZE_LIMIT=Infinity
EXPOSE 80

CMD ["bun", "run", "./build"]

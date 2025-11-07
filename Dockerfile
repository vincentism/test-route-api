# Dockerfile for Next.js SSR Application with PM2
# 使用国内镜像站加速拉取（dockerproxy.com 是 Docker Hub 的镜像）
# 如果镜像站不可用，可以改回 node:20-alpine

ARG NODE_VERSION=20
ARG BASE_REGISTRY=docker.io/library

# Base image
FROM ${BASE_REGISTRY}/node:${NODE_VERSION}-alpine AS base

# Stage 1: Dependencies
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Install pnpm
RUN npm install -g pnpm

# Copy dependency files
COPY package.json pnpm-lock.yaml ./

# Install dependencies
RUN pnpm install --frozen-lockfile

# Stage 2: Builder
FROM base AS builder
WORKDIR /app

# Install pnpm
RUN npm install -g pnpm

# Copy dependencies from deps stage
COPY --from=deps /app/node_modules ./node_modules

# Copy source code
COPY . .

# Set environment variables for build
ENV NEXT_TELEMETRY_DISABLED 1
ENV NODE_ENV production

# Build Next.js application
RUN pnpm build

# Stage 3: Production runner
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1
ENV PORT 3000

# Install pnpm and pm2
RUN npm install -g pnpm pm2

# Create a non-root user for security
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy necessary files from builder
COPY --from=builder /app/public ./public

# Copy standalone server
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

# Copy PM2 configuration
COPY --chown=nextjs:nodejs ecosystem.config.cjs ./

# Copy package files for PM2 to work properly
COPY --chown=nextjs:nodejs package.json ./

# Create .next directory and set proper permissions
RUN mkdir -p .next/cache && chown -R nextjs:nodejs .next

# Switch to non-root user
USER nextjs

# Expose port
EXPOSE 3000

ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

# Start application with PM2
CMD ["pm2-runtime", "start", "ecosystem.config.cjs"]


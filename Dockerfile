ARG NODE_VERSION=26.15.1

################################################################################
# Use node image for base image for all stages.
FROM node:${NODE_VERSION}-alpine AS base

# Set working directory for all build stages.
WORKDIR /usr/src/app

# Change ownership so the node user can write to it
RUN chown -R node:node /usr/src/app

################################################################################
# pnpm for the build stages, in the version package.json pins. Node no longer
# ships corepack.
FROM base AS pnpm

COPY package.json /tmp/pnpm/
RUN npm install --global "$(node -p "require('/tmp/pnpm/package.json').packageManager")"

################################################################################
# Create a stage for installing production dependencies.
FROM pnpm AS deps

# Run as node user
USER node

# Copy package files with proper ownership
COPY --chown=node:node package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY --chown=node:node patches ./patches

# Download dependencies
RUN pnpm install --frozen-lockfile

################################################################################
# Production dependencies only, for the final image.
FROM pnpm AS prod-deps

USER node

COPY --chown=node:node package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY --chown=node:node patches ./patches

RUN pnpm install --frozen-lockfile --prod

################################################################################
# Create a stage for building the application.
FROM deps AS build

# Copy the rest of the source files into the image.
COPY --chown=node:node . .

# Run the build script.
RUN pnpm run build

################################################################################
# Create a new stage to run the application with minimal runtime dependencies
FROM base AS final

# Use production node environment by default.
ENV NODE_ENV=production

# The public origin comes from Railway's proxy, unless ORIGIN is set. Forms are
# rejected when it doesn't match the browser's.
ENV PROTOCOL_HEADER=x-forwarded-proto
ENV HOST_HEADER=x-forwarded-host

# Seconds for in-flight requests on SIGTERM. Closing the database can take 2
# more, and docker stop kills the process after 10.
ENV SHUTDOWN_TIMEOUT=6

# Run the application as a non-root user.
USER node

# Copy the production dependencies from the prod-deps stage and the built
# application from the build stage into the image.
COPY --chown=node:node package.json .
COPY --from=prod-deps --chown=node:node /usr/src/app/node_modules ./node_modules
COPY --from=build --chown=node:node /usr/src/app/build ./build
COPY --from=build --chown=node:node /usr/src/app/drizzle ./drizzle

# Container health: /health also checks the database
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD node -e "fetch('http://localhost:' + (process.env.PORT || 3000) + '/health').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"

# Expose the port that the application listens on.
EXPOSE 3000

# Run the application.
CMD ["node", "build"]

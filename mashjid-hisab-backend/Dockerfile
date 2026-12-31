FROM node:24-alpine

WORKDIR /app

# Install node dependencies
COPY package.json package-lock.json ./
RUN npm ci

# Copy schema and generate Prisma client
COPY prisma ./prisma
COPY prisma7.config.ts ./
RUN npx prisma generate

# Copy application source code
COPY . .

# Create non-root user and ensure upload directory is writable
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 appuser && \
    mkdir -p uploads && \
    chown -R appuser:nodejs /app

USER appuser

EXPOSE 5000 10000

ENV PORT=5000
ENV NODE_ENV=production

CMD ["sh", "-c", "npx prisma migrate deploy && npx tsx src/server.ts"]


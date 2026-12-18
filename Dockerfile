# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY prisma ./prisma/
COPY prisma.config.ts ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Generate Prisma Client
ENV DATABASE_URL="postgresql://postgres:postgres@db:5432/twagenda?schema=public"
RUN npx prisma generate

# Build application
RUN npm run build

# Production stage
FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install production dependencies only
RUN npm ci --omit=dev

# Copy Prisma schema and generate client
COPY prisma ./prisma/
COPY prisma.config.ts ./

# Copy built application from builder
COPY --from=builder /app/dist ./dist

# Expose port
EXPOSE 3333

# Start application
CMD ["npm", "start"]

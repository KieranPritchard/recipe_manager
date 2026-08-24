FROM node:20-slim

WORKDIR /app

# Copy package manifests first for caching
COPY package*.json ./

RUN npm ci

# Copy client source code
COPY . .

RUN npm run build

# Create non-root user
RUN groupadd -g 1001 appgroup && \
    useradd -u 1001 -g appgroup -s /bin/sh appuser

USER appuser

EXPOSE 5173

CMD ["npm", "run", "start"]
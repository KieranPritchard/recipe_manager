FROM node:20-slim

WORKDIR /app

# Copy package manifests first for caching
COPY package*.json ./

RUN npm ci

# Copy client source code
COPY . .

EXPOSE 5173

CMD ["npm", "run", "start"]
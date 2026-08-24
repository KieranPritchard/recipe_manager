FROM node:20-slim
LABEL authors="kieranpritchard"

# Sets app up the client directory
WORKDIR /app

# Copies everything accross
COPY . .

# Runs a clean install
RUN npm ci
RUN npm run build

# Adds a user group and user
RUN addgroup --system --gid 1001 users
RUN adduser --system --uid 1001 server

USER server

ENV PORT 3000

EXPOSE 3000

CMD ["npm", "run", "start"]
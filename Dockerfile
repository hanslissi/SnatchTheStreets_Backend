FROM node:22.17.0-alpine

# Working directory inside the container
WORKDIR /app

# Copying package.json and package-lock.json
COPY package.json package-lock.json ./

# Installing project dependencies based on NODE_ENV
RUN npm ci

COPY . .

# Build if production
RUN if [ "$NODE_ENV" = "production" ]; then npm run build; fi

# Starting the app
CMD ["sh", "-c", "if [ \"$NODE_ENV\" = 'production' ]; then npm start; else npm run dev; fi"]
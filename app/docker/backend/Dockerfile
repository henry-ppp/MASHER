# Base image
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package.json package-lock.json ./

# Install dependencies
RUN npm install

# Optional: Generate Drizzle client 
# RUN npm run drizzle:generate

# Copy backend source code
COPY . .

# Build backend (e.g., compile TypeScript)
#RUN npm run build

# Expose backend API port
EXPOSE 3001

# Start backend server
CMD ["node", "app/index.js"]

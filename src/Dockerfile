# Dev dockerfile
# Use the official Node.js 20 image as the base
FROM node:20

# Set the working directory inside the container
WORKDIR /app

# Copy dependency files first for efficient Docker caching
COPY package.json package-lock.json ./

# Install dependencies without running prepare script (husky)
RUN npm install --ignore-scripts

# Copy the rest of the application code
COPY . .

# Expose port 3000 for Next.js dev server
EXPOSE 3000

# Start Next.js in development mode
CMD ["npm", "run", "dev"]


# --------------------------------------
# Uncomment below for Production Build
# --------------------------------------

# # Dockerfile

# # Use the official Node.js 20 Alpine image as the base
# FROM node:20-alpine

# # Set the working directory inside the container
# WORKDIR /app

# # Copy dependency files first for efficient Docker caching
# COPY package.json package-lock.json ./

# # Install dependencies without running prepare script (husky)
# RUN npm install --ignore-scripts

# # Copy the rest of the application code
# COPY . .

# # Build the Next.js application
# RUN npm run build

# # Expose port 3000 for the Next.js app
# EXPOSE 3000

# # Start the Next.js application
# CMD ["npm", "start"]

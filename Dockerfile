# Use official lightweight Node.js image
FROM node:18-alpine

# Set working directory inside container
WORKDIR /usr/src/app

# Copy package configurations and install production dependencies
COPY package*.json ./
RUN npm install --only=production

# Copy the rest of your application code
COPY . .

# Cloud Run automatically injects a $PORT env variable, expose it
EXPOSE 3000

# Start the server
CMD [ "node", "server.js" ]

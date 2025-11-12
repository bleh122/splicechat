FROM node:22-slim

WORKDIR /usr/src/app

# Copies the files from the 'backend' dir
COPY . .
# Resolve dependencies
RUN npm install
# Container exposes its internal port of 8080
EXPOSE 8080
# Server starts using npm script
CMD ["npm", "start"]

FROM node:22-slim

WORKDIR /usr/src/app

# Copies files from root of project, as our context defined in the docker-compose is from the
# project's root. This is done to allow for us to access the interfaces present in the 'backend'
# directory that are imported into the frontend
COPY ./ .
# Changes the current dir to now be that of the frontend
WORKDIR /usr/src/app/frontend
RUN npm install

# Exposes containers internal port of 5173
EXPOSE 5173
# We use an alternative script to run the frontend, as we require vite to listen on addr '0.0.0.0'
CMD ["npm", "run", "container"]

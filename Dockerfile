# --- Build Stage ---
FROM node:21-alpine3.17 AS build

WORKDIR /app

# install dependencies
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts

# copy project files
COPY . ./

# build vite app
RUN npm run build

# --- Runtime Stage ---
FROM nginx:1.18.0-alpine

COPY --from=build /app/dist /usr/share/nginx/html

COPY nginx/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]

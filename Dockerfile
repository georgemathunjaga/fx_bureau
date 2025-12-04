# --- Build Stage ---
FROM node:21-alpine3.17 AS build

# working directory
WORKDIR /app

# add node_modules/.bin to PATH
ENV PATH /app/node_modules/.bin:$PATH

# install dependencies
COPY package.json yarn.lock ./
RUN yarn install --ignore-engines --frozen-lockfile

# copy project files
COPY . ./

# build vite app
RUN yarn build


# --- Runtime Stage ---
FROM nginx:1.18.0-alpine

# copy built assets from vite
COPY --from=build /app/dist /usr/share/nginx/html

# copy nginx config (optional)
COPY nginx/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]

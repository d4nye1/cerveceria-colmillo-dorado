# Etapa 1: Build de Angular
FROM node:22-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm install --no-audit --no-fund

COPY . .
RUN npm run build

# Etapa 2: Servir con Nginx
FROM nginx:1.27-alpine AS runtime
COPY nginx.conf /etc/nginx/conf.d/default.conf

RUN rm -rf /usr/share/nginx/html/*
COPY --from=build /app/dist/frontend /tmp/dist
RUN if [ -d /tmp/dist/browser ]; then cp -r /tmp/dist/browser/* /usr/share/nginx/html/; else cp -r /tmp/dist/* /usr/share/nginx/html/; fi && rm -rf /tmp/dist

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
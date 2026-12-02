FROM node:22-alpine AS test-runner
WORKDIR /app
COPY backend/package*.json ./backend/
WORKDIR /app/backend
RUN npm ci
COPY backend/ ./
COPY frontend/ /app/frontend/
RUN npx prisma generate
RUN npm test


FROM nginx:1.27-alpine AS runtime
WORKDIR /usr/share/nginx/html
COPY frontend/index.html frontend/cadastro.html frontend/style.css frontend/script.js frontend/tarefa.html ./
COPY frontend/img/ ./img/
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
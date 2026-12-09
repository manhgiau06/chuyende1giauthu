# Frontend React 19 + Vite — Multi-stage build:
#   - stage "dev"  : dùng cho phát triển cục bộ (compose.yml có hot-reload Vite)
#   - stage "prod" : đóng gói bản build tĩnh và phục vụ qua Nginx (mặc định cho CI/CD & Production)

# [1] Stage phát triển (Dev)
FROM node:22-alpine AS dev
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
EXPOSE 5173
CMD ["npx", "vite", "--host", "0.0.0.0", "--port", "5173"]

# [2] Stage build bản tối ưu Production (dist/)
FROM dev AS builder
RUN npm run build

# [3] Stage Production siêu nhẹ & bảo mật (chỉ phục vụ file tĩnh, tắt hoàn toàn Vite dev server)
FROM nginx:1.27-alpine AS prod
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 5173
CMD ["nginx", "-g", "daemon off;"]

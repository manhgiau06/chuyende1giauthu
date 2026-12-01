# 📚 Hệ Thống Quản Lý Thư Viện Tri Thức Số (Chuyên Đề 1)

Hệ thống quản lý thư viện số tích hợp mượn trả sách (kèm mã vạch Barcode & thẻ thư viện QR), đặt trước sách khi hết bản sao, mua sách trực tuyến, thanh toán VietQR tự động và nhắc hạn trả sách.

- **Frontend (FE)**: React 19 + Vite + Tailwind CSS (`frontend/` — cổng `5173`)
- **Backend (BE)**: Node.js + Next.js App Router API (`frontend-next/` — cổng `8000`)
- **Cơ sở dữ liệu (DB)**: MySQL 8.4 (`docker/mysql/init.sql` — cổng `3306` nội bộ / `3307` máy ngoài)
- **Caddy Reverse Proxy**: Lắng nghe cổng chuẩn `80` (tự động chuyển hướng `/api/*` và `/storage/*` vào Backend, còn lại vào Frontend)

---

## ☁️ HƯỚNG DẪN TRIỂN KHAI LÊN AZURE VIRTUAL MACHINE (Ubuntu 24.04)

Dành riêng cho máy ảo Azure (hoặc bất kỳ máy chủ Linux VPS nào):

### 1. Mở cổng mạng trên Azure Portal (Rất quan trọng!)
Mặc định máy ảo Azure chỉ mở cổng 22 (SSH). Để mọi người truy cập được trang web:
1. Vào **Azure Portal** -> Chọn máy ảo của bạn (`chuyende1`).
2. Vào mục **Networking** (hoặc **Network settings**).
3. Nhấn **Add inbound port rule**:
   - **Destination port ranges**: `80, 5173, 8000` (hoặc tối thiểu `80`)
   - **Protocol**: `TCP`
   - **Action**: `Allow`
   - **Priority**: `300`
   - **Name**: `Allow_Web_Traffic`
4. Nhấn **Add**.

---

### 2. Đăng nhập SSH vào máy ảo Azure
Mở Terminal trên máy tính của bạn và SSH vào máy ảo:
```bash
ssh <username>@20.196.136.171
# (Thay <username> bằng tên đăng nhập lúc tạo VM, ví dụ: azureuser hoặc ubuntu)
```

---

### 3. Cài đặt Docker & Tạo Swap RAM (Cực kỳ quan trọng cho gói 1GB RAM)
Vì máy ảo Azure gói `B2ats v2` có 1 GiB RAM, ta cần tạo 4GB Swap để máy không bị tràn RAM khi dựng Docker:

```bash
# Cập nhật hệ điều hành & cài đặt Docker, Git
sudo apt update && sudo apt install -y docker.io docker-compose-v2 git

# Tạo 4GB Swap RAM (chạy mất 5 giây)
sudo fallocate -l 4G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab

# Thêm quyền chạy Docker cho user hiện tại
sudo usermod -aG docker $USER
newgrp docker
```

---

### 4. Clone dự án và khởi chạy Docker
```bash
# Tải mã nguồn từ GitHub
git clone https://github.com/manhgiau06/chuyende1giauthu.git
cd chuyende1giauthu

# Tạo file .env từ file mẫu
cp .env.example .env

# Khởi động toàn bộ hệ thống
docker compose up -d --build
```
> **Dữ liệu ban đầu**: Container MySQL 8.4 sẽ **tự động nạp sẵn toàn bộ 17 đầu sách, tài khoản và giao dịch mẫu** từ file `docker/mysql/init.sql`.

---

### 5. Truy cập ứng dụng từ trình duyệt
Mở trình duyệt trên máy tính hoặc điện thoại:
👉 **`http://20.196.136.171`** (Cổng 80 - Không cần gõ số cổng!)

*(Hoặc nếu muốn vào trực tiếp từng cổng: React FE `http://20.196.136.171:5173`, Next.js BE `http://20.196.136.171:8000`)*

---

## 💻 CHẠY TRÊN MÁY CÁ NHÂN (LOCAL / LAPTOP)

### Cách 1: Chạy bằng Docker
```bash
git clone https://github.com/manhgiau06/chuyende1giauthu.git
cd chuyende1giauthu
cp .env.example .env
docker compose up -d --build
```
- Truy cập qua Caddy: [http://localhost](http://localhost) (cổng 80)
- Hoặc cổng React FE: [http://localhost:5173](http://localhost:5173)

### Cách 2: Chạy trực tiếp (Node.js + MySQL có sẵn)
1. **Import CSDL**: Tạo database `chuyende1` và import file `docker/mysql/init.sql`.
2. **Backend**:
   ```bash
   cd frontend-next && npm install && npx next dev -H 127.0.0.1 -p 8000
   ```
3. **Frontend**:
   ```bash
   cd frontend && npm install && npm run dev -- --host 127.0.0.1 --port 5173
   ```

---

## 🔑 Tài khoản đăng nhập có sẵn

| Vai trò | Email | Mật khẩu |
| :--- | :--- | :--- |
| **Quản trị viên (Admin)** | `admin@thuvien.vn` | `password` |
| **Thủ thư (Librarian)** | `thuthu@thuvien.vn` | `password` |
| **Độc giả (Reader)** | `docgia1@gmail.com` | `password` |

---

## 🛠️ Các lệnh quản lý Docker nhanh

```bash
docker compose up -d --build    # Bật và build lại toàn bộ hệ thống
docker compose ps               # Xem trạng thái hoạt động của các hộp
docker compose logs -f          # Xem nhật ký (logs) theo thời gian thực
docker compose down             # Dừng hệ thống (dữ liệu DB và uploads vẫn an toàn)
```

---

## 🚀 QUY TRÌNH CI/CD TỰ ĐỘNG (GitHub Actions → GHCR → VPS)

Dự án đã tích hợp sẵn dây chuyền **Continuous Integration / Continuous Deployment** theo đúng kiến trúc 3 Job nối tiếp:

1. **JOB 1 — `test` (CI — chạy trên mọi Pull Request & Push `main`)**:
   - Cài thư viện Frontend, chạy unit test (`node --test tests/ci.test.mjs`), build kiểm tra `vite build` và kiểm tra cả 2 `Dockerfile` bằng `hadolint/hadolint:v2.12.0`.
   - Nếu có lỗi → PR báo đỏ **✗** và bị khóa nút Merge (sau khi bật Branch Protection trên `main`).
2. **JOB 2 — `build` (CD — chỉ chạy khi merge vào `main`)**:
   - Đóng gói và đẩy đồng bộ 2 Docker image lên `ghcr.io` với **tag = mã commit 40 ký tự (`${{ github.sha }}`)**, không dùng `:latest`:
     - `ghcr.io/manhgiau06/chuyende1giauthu/backend:<commit-sha>`
     - `ghcr.io/manhgiau06/chuyende1giauthu/frontend:<commit-sha>`
3. **JOB 3 — `deploy` (CD — tự động SSH vào VPS)**:
   - Nạp khóa SSH riêng `DEPLOY_KEY` vào `ssh-agent`, đối chiếu vân tay máy chủ qua `KNOWN_HOSTS` (không dùng `StrictHostKeyChecking=no`).
   - Gọi `scripts/deploy.sh <commit-sha>`: kéo image mới → khởi động lại `backend` & `frontend` → kiểm tra sức khỏe `https://giauthu.duckdns.org/up` → ghi `.last-good-tag`. Nếu bản mới hỏng, script **tự quay lui về bản tốt gần nhất** và báo đỏ job trên GitHub.

### Lưu ý bảo mật & đánh đổi khi mở cổng SSH 22 trên Azure
- Mở cổng `22` cho `Any` trên Azure NSG để GitHub Actions runner kết nối được chỉ an toàn khi **đã tắt hoàn toàn đăng nhập bằng mật khẩu** (`PasswordAuthentication no`, `PermitRootLogin no`) và khuyến nghị cài thêm `fail2ban`.
- Tài khoản `deploy` thuộc nhóm `docker`, chỉ dùng khóa SSH riêng lưu trong **GitHub Secrets** (`DEPLOY_KEY`).

### Nhật ký đo đạc triển khai (Trước & Sau CI/CD)
| Tiêu chí | Triển khai thủ công (Trước) | Triển khai CI/CD (Sau) |
| :--- | :--- | :--- |
| Số lệnh gõ tay trên VPS | 6–8 lệnh SSH / Docker | **0 lệnh** (chỉ bấm Merge PR) |
| Thời gian từ Merge → Website cập nhật | ~8–15 phút (dễ quên bước) | *(Điền số đo thực tế sau lần merge đầu: ~3–5 phút)* |
| Khả năng quay lui khi bản mới lỗi | Sửa tay, mất nhiều phút | **Tự động quay lui** về `.last-good-tag` (hoặc chạy tay `scripts/deploy.sh <mã-cũ>`) |

### Thẻ lệnh nhanh trên VPS
```bash
# Xem bản commit đang chạy trên máy chủ
cat /opt/chuyende1/.last-good-tag

# Xem trạng thái container production
cd /opt/chuyende1 && docker compose -f compose.prod.yml ps

# Kiểm tra sức khỏe hệ thống (Caddy -> Backend -> MySQL)
curl -I https://giauthu.duckdns.org/up

# Quay lui thủ công về 1 commit cũ bất kỳ
sudo -iu deploy /opt/chuyende1/scripts/deploy.sh <mã-commit-cũ>
```

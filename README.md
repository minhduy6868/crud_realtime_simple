# CRUD Simple - Realtime Application

Ứng dụng CRUD đơn giản với tính năng realtime sử dụng PostgreSQL, Express.js và React.

## Cấu trúc dự án

```
crud_simple/
├── backend/          # Express.js API server
├── frontend/         # React application  
├── database/         # PostgreSQL scripts
└── README.md
```

## Công nghệ sử dụng

- **Database**: PostgreSQL
- **Backend**: Node.js + Express.js + Socket.IO
- **Frontend**: React + Socket.IO Client
- **Realtime**: WebSocket với Socket.IO

## Tính năng

- ✅ CRUD operations (Create, Read, Update, Delete)
- ✅ Realtime synchronization
- ✅ PostgreSQL database
- ✅ RESTful API
- ✅ Modern React UI

## Cài đặt và chạy

### 1. Cài đặt PostgreSQL
- Tải từ: https://www.postgresql.org/download/windows/
- Cài đặt và nhớ password cho user `postgres`

### 2. Tạo database
```cmd
# Thêm PostgreSQL vào PATH
$env:PATH += ";C:\Program Files\PostgreSQL\17\bin"

# Tạo database
psql -U postgres -c "CREATE DATABASE crud_simple;"
psql -U postgres -d crud_simple -f database/init.sql
```

### 3. Cấu hình Backend
```cmd
cd backend
# Cập nhật file .env với password PostgreSQL
npm run dev        # Chạy server
```

### 4. Chạy Frontend
```cmd
cd frontend
npm start
```

## API Endpoints

- `GET /api/users` - Lấy danh sách users
- `POST /api/users` - Tạo user mới
- `PUT /api/users/:id` - Cập nhật user
- `DELETE /api/users/:id` - Xóa user

## WebSocket Events

- `user_created` - User mới được tạo
- `user_updated` - User được cập nhật
- `user_deleted` - User bị xóa

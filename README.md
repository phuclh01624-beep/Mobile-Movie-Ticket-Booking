\# Mobile Movie Ticket Booking



\## 1. Giới thiệu



\*\*Mobile Movie Ticket Booking\*\* là dự án phát triển ứng dụng đặt vé xem phim trực tuyến trên nền tảng di động.



Hệ thống bao gồm ứng dụng dành cho người dùng, ứng dụng quản trị và backend API, hỗ trợ quản lý thông tin phim, người dùng và các hoạt động liên quan đến hệ thống rạp phim.



\## 2. Công nghệ sử dụng



| Thành phần | Công nghệ |

|---|---|

| Mobile Application | React Native, Expo |

| Admin Application | React Native, Expo |

| Programming Language | JavaScript |

| State Management | Redux Toolkit, React Redux |

| Navigation | React Navigation |

| Backend | Node.js, Express.js |

| Database | MySQL |

| API Communication | Axios |

| Authentication | JSON Web Token (JWT) |



\## 3. Cấu trúc dự án



```text

Mobile-Movie-Ticket-Booking/

│

├── backend/

│   ├── db.js

│   ├── server.js

│   └── package.json

│

├── dashboardQL/

│   ├── api/

│   ├── assets/

│   ├── components/

│   ├── Navigation/

│   ├── redux/

│   ├── screens/

│   └── package.json

│

├── database/

│   └── Dump20260616.sql

│

├── RapPhimOnline/

│   ├── api/

│   ├── assets/

│   ├── components/

│   ├── navigation/

│   ├── redux/

│   ├── screens/

│   └── package.json

│

├── .gitignore

└── README.md

```



\## 4. Các chức năng chính



\### 4.1. Ứng dụng người dùng (RapPhimOnline)



\- Đăng ký và đăng nhập tài khoản.

\- Xem danh sách phim.

\- Xem thông tin chi tiết phim.

\- Quản lý thông tin cá nhân.

\- Xem lịch sử hoạt động.

\- Giao diện nâng cấp tài khoản VIP.



\### 4.2. Ứng dụng quản trị (dashboardQL)



\- Dashboard tổng quan.

\- Quản lý phim.

\- Quản lý tập phim.

\- Quản lý thể loại phim.

\- Quản lý người dùng.

\- Quản lý bình luận.

\- Quản lý đánh giá.

\- Theo dõi doanh thu.



\### 4.3. Backend



\- Xây dựng REST API bằng Express.js.

\- Kết nối và thao tác với MySQL.

\- Xử lý xác thực người dùng bằng JWT.

\- Cung cấp API cho ứng dụng người dùng và ứng dụng quản trị.



\## 5. Hướng dẫn cài đặt và chạy dự án



\### Yêu cầu môi trường



\- Node.js và npm.

\- MySQL Server.

\- Expo Go hoặc Android Emulator.

\- Visual Studio Code (khuyến nghị).



\### 5.1. Cài đặt cơ sở dữ liệu



1\. Khởi động MySQL Server.

2\. Mở MySQL Workbench hoặc công cụ quản lý MySQL.

3\. Import file `database/Dump20260616.sql`.

4\. Kiểm tra cơ sở dữ liệu sau khi import.



\### 5.2. Chạy Backend



Mở terminal tại thư mục `backend`:



```bash

cd backend

npm install

```



Tạo file `.env` để cấu hình kết nối MySQL:



```env

DB\_HOST=localhost

DB\_USER=your\_mysql\_username

DB\_PASSWORD=your\_mysql\_password

DB\_NAME=your\_database\_name

```



Điền thông tin thực tế của máy tính và cấu hình các biến môi trường khác nếu backend yêu cầu.



Khởi chạy server:



```bash

npm start

```



Hoặc chạy chế độ phát triển:



```bash

npm run dev

```



\### 5.3. Chạy ứng dụng người dùng



Mở terminal tại thư mục `RapPhimOnline`:



```bash

cd RapPhimOnline

npm install

npx expo start

```



\### 5.4. Chạy ứng dụng quản trị



Mở terminal tại thư mục `dashboardQL`:



```bash

cd dashboardQL

npm install

npx expo start

```



\*\*Lưu ý:\*\* Cần cấu hình địa chỉ Backend API trong các file `axiosClient.js` của hai ứng dụng. Nếu chạy trên điện thoại thật, sử dụng địa chỉ IP LAN của máy tính thay vì `localhost`.



\## 6. Cơ sở dữ liệu



Dự án sử dụng MySQL để lưu trữ dữ liệu. File SQL khởi tạo và dữ liệu cơ sở dữ liệu được cung cấp tại:



`database/Dump20260616.sql`



\## 7. Bảo mật



\- Không đưa file `.env` chứa thông tin đăng nhập lên GitHub.

\- Không công khai mật khẩu MySQL hoặc JWT secret.

\- Sử dụng biến môi trường để lưu trữ thông tin cấu hình nhạy cảm.



\## 8. Mục đích dự án



Dự án được thực hiện trong khuôn khổ môn học \*\*Lập trình ứng dụng di động\*\*, nhằm vận dụng kiến thức React Native, xây dựng Backend API, kết nối cơ sở dữ liệu và phát triển hệ thống ứng dụng di động hoàn chỉnh.


# HỆ THỐNG PHẦN MỀM QUẢN LÝ NHÀ HÀNG TÍCH HỢP TRỢ LÝ ẢO

## Giới thiệu

Đây là dự án chuyên đề tốt nghiệp với đề tài:

**"Xây dựng hệ thống phần mềm quản lý nhà hàng tích hợp trợ lý ảo"**

Hệ thống được xây dựng nhằm hỗ trợ nhà hàng trong việc quản lý sản phẩm, đơn hàng, khách hàng, voucher, menu và hoạt động kinh doanh. Đồng thời tích hợp Chatbot AI RAG giúp tư vấn và hỗ trợ khách hàng tự động 24/7.

Ngoài ra hệ thống còn hỗ trợ gọi món tại bàn thông qua mã QR, giúp nâng cao trải nghiệm khách hàng và tối ưu quy trình phục vụ của nhà hàng.

---

## Các chức năng chính

### Đối với khách hàng

* Đăng ký tài khoản
* Đăng nhập hệ thống
* Tìm kiếm món ăn
* Lọc sản phẩm theo danh mục
* Xem chi tiết sản phẩm
* Thêm sản phẩm vào giỏ hàng
* Đặt hàng trực tuyến
* Áp dụng mã giảm giá
* Theo dõi trạng thái đơn hàng
* Đánh giá sản phẩm
* Chat với quản trị viên
* Chat với AI Chatbot
* Nhận gợi ý món ăn thông minh
* Gọi món tại bàn bằng mã QR

### Đối với quản trị viên

* Quản lý sản phẩm
* Quản lý loại sản phẩm
* Quản lý nhóm sản phẩm
* Quản lý menu
* Quản lý voucher
* Quản lý đơn hàng
* Quản lý đánh giá
* Quản lý hình ảnh website
* Quản lý video Youtube
* Quản lý tin nhắn khách hàng
* Quản lý hệ thống gọi món QR

---

## Chức năng AI Chatbot

Hệ thống tích hợp Chatbot AI theo mô hình RAG (Retrieval-Augmented Generation).

Chatbot có khả năng:

* Tư vấn món ăn
* Giải đáp thông tin nhà hàng
* Hỗ trợ khách hàng 24/7
* Trả lời dựa trên dữ liệu thực tế của hệ thống
* Hạn chế hiện tượng trả lời sai thông tin

---

## Công nghệ sử dụng

### Frontend

* ReactJS
* React Native
* Redux
* Axios

### Backend

* NodeJS
* ExpressJS
* JWT Authentication
* REST API

### Cơ sở dữ liệu

* MySQL

### Trí tuệ nhân tạo

* OpenAI API
* LangChainJS
* Qdrant Vector Database
* RAG (Retrieval-Augmented Generation)

### Dịch vụ bên ngoài

* ZaloPay
* Twilio SMS
* Google API
* MapBox API

---

## Kiến trúc hệ thống

Hệ thống được xây dựng theo mô hình Client – Server.

### Client

* Website ReactJS
* Ứng dụng React Native
* Hệ thống gọi món QR

### Server

* ExpressJS API
* Xử lý nghiệp vụ
* Xác thực người dùng
* Hệ thống AI Chatbot
* Hệ thống gợi ý sản phẩm

### Database

* MySQL

---

## Cấu trúc dự án

```text
CDTN
│
├── Restaurant_FE
│
├── Restaurant_App
│
├── Restaurant_Sever
│
└── billnewss.sql
```

### Restaurant_FE

Chứa mã nguồn Website dành cho:

* Khách hàng
* Quản trị viên

### Restaurant_App

Chứa mã nguồn ứng dụng gọi món trên thiết bị di động.

### Restaurant_Sever

Chứa mã nguồn Backend:

* API
* Xử lý nghiệp vụ
* AI Chatbot
* Kết nối cơ sở dữ liệu

### billnewss.sql

File cơ sở dữ liệu MySQL.

---

## Hướng dẫn cài đặt

### 1. Clone dự án

```bash
git clone https://github.com/hoanganhpp/CDTN.git
```

---

### 2. Cài đặt Backend

```bash
cd Restaurant_Sever

npm install

npm start
```

Server mặc định:

```bash
http://localhost:8080
```

---

### 3. Cài đặt Website

```bash
cd Restaurant_FE

npm install

npm start
```

Website mặc định:

```bash
http://localhost:3000
```

---

### 4. Cài đặt ứng dụng Mobile

```bash
cd Restaurant_App

npm install

npx react-native run-android
```

---

### 5. Cài đặt cơ sở dữ liệu

* Tạo Database MySQL
* Import file:

```text
billnewss.sql
```

* Cập nhật thông tin kết nối trong file `.env`

---

## Một số chức năng nổi bật

### Gọi món bằng QR

Khách hàng quét mã QR tại bàn để:

* Xem thực đơn
* Chọn món
* Gọi món trực tiếp
* Xem hóa đơn
* Yêu cầu thanh toán

### Hệ thống gợi ý sản phẩm

Hệ thống phân tích:

* Lịch sử mua hàng
* Hành vi người dùng
* Sản phẩm thường mua cùng

Từ đó đề xuất các món ăn phù hợp.

### Chatbot AI

Khách hàng có thể:

* Hỏi thông tin món ăn
* Hỏi chương trình khuyến mãi
* Hỏi thông tin nhà hàng
* Nhận tư vấn tự động 24/7

---

## Sinh viên thực hiện

**Trần Hoàng Anh**

Mã sinh viên: **A42651**

Chuyên ngành: **Công nghệ thông tin**

Trường Đại học Thăng Long

---

## Giảng viên hướng dẫn

**ThS. Đinh Thị Thúy**

---

## Bản quyền

Dự án được phát triển phục vụ mục đích học tập, nghiên cứu và thực hiện chuyên đề tốt nghiệp.

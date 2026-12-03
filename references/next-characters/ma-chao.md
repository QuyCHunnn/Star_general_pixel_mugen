# Mã Siêu — chuẩn bị nhân vật

Trạng thái: **đã chơi được trong bản bốn nhân vật**. Mẫu tham chiếu cơ sở: Motor Nuclear **MNP-XH17**. Một số cửa hàng ghi hậu tố 17A; chưa chọn biến thể màu khác.

## Tham chiếu đã kiểm tra

- [Thông báo của Motor Nuclear trên Sina/Weibo](https://www.sina.cn/news/detail/5321388925654281.html): giáp bất đối xứng, mũ phượng, xanh quân đội/xám bạc với vàng/đỏ; vũ khí trường sóc, lao, vũ khí tay và cung/nỏ nhiều cấu hình.
- [Gallery sản phẩm](https://www.zonegunpla.com/en/products/motor-nuclear-mnp-xh17-ma-chao).
- [Ảnh đã tải](ma-chao/product-reference.jpg): hình toàn thân quảng bá MNP-XH17, màu xanh lục/trắng bạc, vàng và đỏ, vũ khí dài và các vũ khí gắn sau lưng. Các phần khuất/góc sau của sprite là diễn giải từ ảnh này; chưa xác minh riêng cấu hình nỏ/khiên và chưa đưa vào gameplay.

## Gameplay đã triển khai

Mã Siêu có 950 HP, tốc độ 310, tầm đánh dài hơn 30 và sát thương cơ bản ×0,94. J → J → K nối đâm và chém hất bằng trường sóc. Phá Trận Lao phóng lao, hồi ba giây. Lục Thương Phá Trận phóng đúng sáu lao tự động trong 3,2 giây; có thể tiếp tục di chuyển, đỡ và đánh. Không có ngựa.

Tên chiêu, chỉ số và hiệu ứng là thiết kế riêng của bản game, không phải thông tin chính thức của hãng. Tạo hình AI dựa trên ảnh tham chiếu, chưa phải bản sao chính xác từng chi tiết.

## Tài nguyên và kiểm tra

- Tạo hình toàn thân: `assets/characters/machao-v1.png`.
- Atlas 30 khung: chạy, đâm, chém hất, phóng lao và tư thế hỗ trợ.
- Ultimate dùng sáu khung riêng trong `new-ultimates-v1.png`.
- Đã kiểm tra lao trúng, sáu lần phóng ultimate, AI và chọn đối thủ; các ảnh render nằm trong `mockups/v4-*`.

Đã đăng ký trong `roster.js` ở CHARACTERS và màn chọn bốn nhân vật; không dùng sprite tạm của nhân vật khác.

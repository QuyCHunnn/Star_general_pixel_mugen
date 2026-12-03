# Điển Vi — chuẩn bị nhân vật

Trạng thái: **đã chơi được trong bản bốn nhân vật**. Mẫu tham chiếu cơ sở: Motor Nuclear **MNP-XH16**. Một số cửa hàng ghi hậu tố 16A; chưa chọn biến thể màu khác.

## Tham chiếu đã kiểm tra

- [Thông báo của Motor Nuclear trên Sina/Weibo](https://www.sina.cn/news/detail/5303641722325427.html): motif săn sói, áo giáp/áo choàng cơ khí biến đổi, song kích và vuốt bổ trợ.
- [Gallery sản phẩm](https://vcagundam.sg/products/mnp-xh16-dian-wei).
- [Ảnh cận](dian-wei/product-reference.jpg), [toàn thân](dian-wei/full-body.jpg) và [vũ khí](dian-wei/weapons.jpg) đã tải từ gallery.

## Gameplay đã triển khai

Điển Vi có 1200 HP, tốc độ 225 và sát thương cơ bản ×1,18. J → J → K nối chém song kích và bổ nặng. Lang Trảo lao tới đánh cận chiến, hồi bốn giây. Ác Lai Cuồng Nộ kéo dài tám giây: sát thương ×1,4, nhận 50% sát thương, thời gian chuẩn bị/thu đòn ×0,8. Không có miễn sát thương hoặc ngựa.

Tên chiêu, chỉ số và hiệu ứng là thiết kế riêng của bản game, không phải thông tin chính thức của hãng. Tạo hình AI dựa trên ảnh tham chiếu, chưa phải bản sao chính xác từng chi tiết.

## Tài nguyên và kiểm tra

- Tạo hình toàn thân: `assets/characters/dianwei-v1.png`.
- Atlas 30 khung: chạy, chém, bổ, vuốt và tư thế đỡ/hurt/nhảy.
- Ultimate dùng sáu khung riêng trong `new-ultimates-v1.png`.
- Đã kiểm tra combo, lao vuốt trúng đối thủ, cuồng chiến, AI và lựa chọn đối thủ. Các ảnh render nằm trong `mockups/v4-*`.

Đã đăng ký trong `roster.js` ở CHARACTERS và màn chọn bốn nhân vật; không dùng sprite tạm của nhân vật khác.

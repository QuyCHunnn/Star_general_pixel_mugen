# Hướng thiết kế màn chọn chiến tướng

## Tham khảo

- [Street Fighter6 — ảnh màn chọn nhân vật trong bài đánh giá](https://www.presse-citron.net/test-street-fighter-6-pour-le-meilleur-et-aussi-pour-le-pire/): tham khảo thứ bậc giữa nhân vật, lưới roster và hướng dẫn thao tác.
- [Tekken8 — ảnh màn chọn nhân vật trong bài đánh giá](https://www.gamerbraves.com/tekken-8-review-engulfing-fierce-exciting-battles-with-heat-and-fiery-aggressions/): tham khảo cách đặt nhân vật lớn cạnh roster và nhóm thông tin hỗ trợ lựa chọn.

Đây là tham khảo bố cục. Toàn bộ portrait và nền dùng trong giao diện vẫn là tài nguyên hiện có của Star General; không đưa đồ họa của các game trên vào repo.

## Quyết định cho Star General

Portrait vuông lớn hai bên giữ nguyên đầu và thân trên. Lưới24 tướng có sáu cột trên desktop; 1P dùng coral, 2P dùng cyan. Tên tướng và ô chọn có thứ bậc rõ; tên đầy đủ vẫn có trong nhãn truy cập và tooltip khi ô nhỏ phải rút gọn.

Nền minh họa theo đấu trường đang chọn, phủ màu xanh của game để chữ rõ. Biểu đồ sáu chỉ số hiện trực tiếp trên desktop; trên điện thoại mở bằng nút “Chỉ số chiến tướng”. Bộ chiêu lấy dữ liệu thật và đổi phím gợi ý theo1P/2P.

Nút chọn chế độ được gom thành một hàng, giữ cố định ở đáy trên điện thoại, tablet và desktop thấp. Các nút này chỉ hiện ở màn chọn tướng. Trên điện thoại, roster được đưa trước ảnh sân và thông tin chi tiết; trang có thể cuộn để xem đủ nhân vật.

Đã kiểm tra1440,1160,768 và390px. Ảnh hiện tại: `images/lobby-desktop.png`, `images/lobby-compact.png`, `images/lobby-mobile.png`. Xem bằng chứng kiểm tra trong `QA.md`.

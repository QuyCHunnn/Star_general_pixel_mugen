# Star General Arena

Fan game đối kháng 2D lấy cảm hứng từ các mecha Motor Nuclear, IN ERA+ và Infinite Dimension. Chọn nhân vật, bước vào đấu trường và chiến đấu bằng những chuỗi đòn, vũ khí cùng tuyệt kỹ riêng.

Game chạy trực tiếp trên trình duyệt.

![Màn hình chọn chiến tướng](docs/images/polish-selection.png)

![Fenrir đối đầu Nemesis tại Thiên cảng](docs/images/nemesis-facing-left-fixed.png)

## Cài và chạy trên máy

Cần **Python 3** và trình duyệt Chrome, Edge hoặc Firefox. Không cần cài thư viện, database hay API key.

1. Trên GitHub, chọn **Code → Download ZIP**, rồi giải nén.
2. Mở Terminal hoặc PowerShell tại thư mục vừa giải nén, nơi có file `index.html`.
3. Chạy lệnh phù hợp với hệ điều hành:

**Windows**

```powershell
py -m http.server 8785 --bind 127.0.0.1
```

Nếu chưa có Python, cài Python 3 từ [python.org](https://www.python.org/downloads/), rồi mở lại PowerShell.

**Ubuntu / WSL / macOS**

```bash
python3 -m http.server 8785 --bind 127.0.0.1
```

4. Mở **[http://localhost:8785](http://localhost:8785)** trong trình duyệt.

Giữ cửa sổ Terminal chạy trong lúc chơi; nhấn **Ctrl+C** để dừng. Mở qua địa chỉ trên, thay vì nhấp đúp `index.html`.

## Điều khiển

| Thao tác | Người chơi 1 | Người chơi 2 |
| --- | --- | --- |
| Di chuyển | A / D | ← / → |
| Nhảy | W | ↑ |
| Đỡ đòn khi đứng đất | Giữ S | Giữ ↓ |
| Đánh thường | J | 1 |
| Đánh mạnh | K | 2 |
| Skill | L | 3 |
| Lướt | I | 4 |
| Ultimate | U | 5 |

Người chơi 2 dùng hàng số phía trên hoặc bàn phím số bên phải, trong chế độ **Hai người**. Trên điện thoại, dùng các nút cảm ứng hiện trong trận.

### Nối combo

- **J → J → J → J:** chuỗi bốn đòn; đòn cuối hất văng đối thủ.
- **J → J → K:** kết thúc sớm bằng trọng kích.
- **J → J → L:** nối sang skill khi skill đã hồi.

Người chơi 2 dùng **1 → 1 → 1 → 1**, **1 → 1 → 2** hoặc **1 → 1 → 3** tương ứng. Bấm từng nhịp; giữ phím không tự lặp đòn. Đứng đủ gần để các đòn cận chiến trúng đối thủ.

Ultimate cần **100 năng lượng**. Trong **Luyện tập**, năng lượng tự hồi để thử chiêu.

### Phím và nút tiện ích

| Phím / nút | Công dụng |
| --- | --- |
| Esc | Tạm dừng / tiếp tục trận |
| R | Chơi lại trận đang chơi; Survival bắt đầu lượt mới |
| ? | Mở bảng chiêu thức |
| Âm thanh | Bật / tắt tiếng ở đầu trang |
| Hiển thị | Chọn chất lượng hiệu ứng, mức rung và giảm chớp sáng / chuyển động |
| Toàn màn hình | Phóng game toàn màn hình nếu trình duyệt hỗ trợ |

Trong menu tạm dừng, chọn **Về màn hình đầu** để quay lại màn chọn tướng.

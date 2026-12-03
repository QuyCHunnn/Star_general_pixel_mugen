# Star General Arena

Fan game đối kháng 2D lấy cảm hứng từ các chiến tướng mecha Motor Nuclear. Chọn nhân vật, bước vào đấu trường và chiến đấu bằng những chuỗi đòn, vũ khí cùng tuyệt kỹ riêng.

Game chạy trực tiếp trên trình duyệt. Sau khi được đưa lên Vercel, người chơi chỉ cần mở đường link để chơi.

![Màn hình chọn chiến tướng](docs/images/portrait-size-1160.png)

![Lữ Bố và Mã Siêu cùng cưỡi ngựa đối đầu trong đấu trường](docs/images/lubu-vs-machao-mounted.png)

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

## Đưa game lên Vercel

1. Trên Vercel, chọn **Add New → Project**, rồi import repo GitHub này.
2. Giữ **Root Directory** ở thư mục gốc repo và chọn Framework **Other**. File `vercel.json` đã cấu hình lệnh build cùng thư mục xuất bản.
3. Chọn **Deploy**, chờ build hoàn tất rồi mở URL Vercel được cấp.

Không cần biến môi trường hay backend. Hướng dẫn thiết lập và kiểm tra bản build nằm trong [hướng dẫn Vercel](deploy/vercel/README.md).

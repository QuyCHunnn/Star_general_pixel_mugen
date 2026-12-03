# Phát triển và kiểm tra

## Cấu trúc repo

```text
index.html          Điểm vào của game
src/                Mã game, UI, roster, chế độ chơi và metadata animation
  styles/           CSS của game và các menu
assets/             Sprite, portrait, đấu trường và ghi chép tạo hình
references/         Tài liệu, ảnh và dữ liệu tham chiếu thiết kế
scripts/            Công cụ đo vùng ảnh và căn chân sprite
tests/             Kiểm tra mô phỏng chiến đấu, chế độ chơi và tài nguyên
docs/              Tài liệu kỹ thuật, QA và ảnh chụp game
  images/           Ảnh dùng trong README và bằng chứng giao diện
deploy/vercel/     Builder cùng hướng dẫn deploy
```

`docs/QA.md` ghi lại các lần kiểm tra theo phiên bản; đường dẫn ghi trong những mục cũ có thể thuộc cấu trúc trước khi dọn repo. Mã hiện tại nằm trong `src/`.

## Chạy và build

Cần Python 3 để xem thử tại máy; Node.js 22+ cho kiểm tra và build. Không có npm dependency cần cài.

```bash
npm start
npm test
npm run build
```

`npm start` dùng lệnh `python3`; Windows có thể dùng `py -m http.server 8785` như README. Build xuất riêng tài nguyên chạy game vào `deploy/vercel/public/`, giữ nguyên cấu trúc `src/` và `assets/`. Thư mục xuất bản được sinh tự động, không commit hay chỉnh sửa trực tiếp.

Xem thử bản đã build:

```bash
python3 -m http.server 8786 --directory deploy/vercel/public --bind 127.0.0.1
```

## Các phần mã chính

- `src/combat.js`: mô phỏng chiến đấu và AI, độc lập với Canvas.
- `src/app.js`: vòng lặp game, hiển thị, input và âm thanh.
- `src/selection.js`, `src/fighter-info.js`: chọn tướng và thông tin bộ chiêu/chỉ số.
- `src/solo*.js`: các chế độ chơi đơn và lưu tiến trình trên trình duyệt.
- `src/roster.js`, `src/extended-roster.js`, `src/ultimate-data.js`: nhân vật và cấu hình chiêu.
- `src/animation.js`, `src/*layout.js`: chọn khung hình và metadata cắt ảnh/căn chân.

`window.arenaState()` cung cấp ảnh chụp trạng thái chỉ đọc để kiểm tra trên trình duyệt.

Các script `scripts/calibrate*.py` cần Pillow, chỉ đọc pixel để đo và ghi metadata vào `src/`; không sửa ảnh. Các mô tả nguồn và prompt tạo hình nằm cùng tài nguyên trong `assets/animation/`. Thay ảnh cần đo lại metadata liên quan và kiểm tra trên trình duyệt.

## Phạm vi hiện tại

Campaign ngắn đang hoạt động. Story Mode có hội thoại/cốt truyện theo chương mới là ý tưởng trao đổi, chưa triển khai. Không xem thảo luận đó là chức năng đã có.

# Deploy Star General lên Vercel

## Cách nhanh nhất: import GitHub

1. Vào Vercel → **Add New → Project**.
2. Import repo **QuyCHunnn/Star_general_pixel_mugen**.
3. Giữ **Root Directory** ở thư mục gốc repo, Framework **Other**. File `vercel.json` ở gốc đã khai báo toàn bộ lệnh build và thư mục xuất bản.
4. Bấm **Deploy**. Không cần biến môi trường, Python, database hoặc backend.
5. Mở URL Vercel, chọn **Luyện tập**, thử **J J J J**, **L** và **U**. Thử Mã Siêu để kiểm tra ngựa và sáu thương. Khi đổi phiên bản, tải lại bằng Ctrl+F5 nếu tab cũ vẫn đang mở.

Mỗi lần push lên nhánh production đã liên kết, Vercel có thể build lại mã mới theo cấu hình Git của project. Chưa có URL production cho tới khi bạn import/deploy trong tài khoản Vercel.

## Nếu muốn chọn riêng folder này

Đặt **Root Directory** thành `deploy/vercel`, Framework **Other**, bật **Include files outside of the Root Directory in the Build Step**. Cấu hình `deploy/vercel/vercel.json` sẽ dùng cùng builder. Builder cần đọc thư mục `src/` và `assets/` từ repo; không upload riêng folder này mà bỏ mất phần nguồn.

## Kiểm tra build trên máy

Cần Node.js 22 trở lên; không cần cài npm package.

```sh
npm run build
python3 -m http.server 8786 --directory deploy/vercel/public
```

Mở `http://localhost:8786`. Folder `public/` được sinh tự động, không commit và không chỉnh tay. Builder kiểm tra đủ module JavaScript, CSS, atlas, portrait và đấu trường trước khi xuất; chỉ chép tài nguyên chạy game, không chép screenshot, QA, reference HTML hay file phát triển. Mã nguồn game nằm trong `src/`, CSS trong `src/styles/`; chỉ sửa nguồn rồi build lại.

Tài liệu Vercel: [Build/output/root directory](https://vercel.com/docs/builds/configure-a-build), [Project configuration](https://vercel.com/docs/project-configuration).

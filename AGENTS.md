# Hướng dẫn cập nhật GitHub profile của ngthanhvu

Áp dụng cho toàn bộ repo. Mặc định giữ nguyên thiết kế và hành vi hiện tại. Chỉ thay đổi những phần người dùng yêu cầu. Khi yêu cầu chỉ liên quan đến nội dung, giữ nguyên bố cục, màu sắc, font, hiệu ứng và quy trình tự động.

## Chỉnh đúng nguồn

- Chỉnh thông tin cá nhân, ảnh và vùng cắt, nhật ký, công nghệ, dự án và liên hệ trong `profile/config.json`. Giữ các trường không liên quan. Không tự suy đoán thành tích, thời gian hay tài khoản mới.
- Giữ `avatar.jpg` làm ảnh nguồn. Bốn nút hiện tại theo thứ tự Facebook, Instagram, GitHub và Email.
- `profile/render.mjs` tạo `README.md`, `profile/cards/*.svg` và `profile/preview.html`. Không sửa tay các tệp đầu ra vì lần render sau sẽ ghi đè.
- Dùng Node.js 24, ES modules, không framework. Giữ phiên bản dependency cố định và đồng bộ `package-lock.json`. Dùng sharp cho ảnh, simple-icons cho logo, biểu tượng nét đơn khi thiếu logo và subset-font cho font.

## Giữ giao diện

- Giữ thứ tự header, About dạng git log, Stack, Stats và Languages, Streak, Projects, Links, Footer. Giữ 8 ô công nghệ mỗi hàng, tối đa 16 công nghệ, 4 dự án và 4 liên kết.
- Header 1280×420, chân dung 40×40 ô vuông bo nhẹ với 7 sắc độ đảo theo theme, nền trống. Tên tối đa 8 ký tự dạng pixel 5×7, sáng dần từ trái sang phải trên nền contribution graph.
- Giữ bảng màu đỏ trong renderer. Nền sáng `#FBF3EC`, nền tối `#140A0B`. Nhúng JetBrains Mono dạng base64, chỉ gồm ký tự dùng trong từng SVG.
- Mỗi thẻ có bản sáng và tối. README dùng `<picture>` và `prefers-color-scheme`, luôn có alt. Thẻ rộng 1280 dùng 100%, thẻ 630 ghép đôi dùng 49%, nút dùng 23%. Mỗi dự án và nút có liên kết riêng bọc ngoài ảnh.
- SVG tự chứa, không JavaScript, không hover, không tải tài nguyên ngoài. Giữ CSS keyframes 12 giây với các ô xuất hiện lệch nhịp, giữ trạng thái hoàn chỉnh phần lớn chu kỳ rồi xóa và lặp lại. Khi tắt animation hoặc bật reduced motion, mọi nội dung phải hiện đầy đủ.
- Stats dùng thang log. Languages có 100 ô, mỗi ô 1%, tổng tỷ lệ bằng 100% khi có dữ liệu. Streak hiển thị cả năm và lần lượt làm sáng các ngày thuộc chuỗi dài nhất.

## Dữ liệu và tự động hóa

- `profile/fetch.mjs` đọc GitHub GraphQL bằng `GITHUB_TOKEN`. Thiếu token thì thoát thành công và giữ cache. `profile/data.mjs` chỉ dùng cache đúng tài khoản. Khi dùng dữ liệu mẫu, giữ nhãn “Sample data” trên từng thẻ liên quan.
- Không ghi token vào mã nguồn, log hoặc commit. Không đưa `profile/data/` hay `node_modules/` vào Git.
- Giữ workflow `.github/workflows/profile-cards.yml` chạy hằng ngày, thủ công và khi nguồn thay đổi, loại trừ `profile/cards/**`. Dùng token tích hợp và quyền `contents: write`. Workflow chỉ commit khi README hoặc các thẻ thay đổi.

## Kiểm tra trước khi bàn giao

1. Chạy từ thư mục gốc. Dùng `npm ci` khi chưa cài hoặc khi lockfile thay đổi. Chạy `node profile/fetch.mjs` nếu cần làm mới số liệu.
2. Sau khi sửa nội dung hoặc mã tạo thẻ, chạy `node profile/render.mjs`. Bố cục hiện tại tạo 16 thẻ × 2 theme, tổng cộng 32 SVG phải qua kiểm tra XML.
3. Khi thay đổi giao diện, chạy `node profile/preview.mjs` và xem cả hai theme tại http://127.0.0.1:4173/. Kiểm tra chữ dài, ảnh, căn hàng, liên kết, animation và reduced motion.
4. Xem `git status --short` và `git diff --stat`. Nếu chỉ sửa tài liệu hướng dẫn thì không cần tạo lại thẻ. Báo rõ nếu dùng dữ liệu mẫu hoặc chưa kiểm tra được phần nào. Không tự push khi người dùng chưa yêu cầu.

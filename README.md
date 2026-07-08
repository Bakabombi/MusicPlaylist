# Music Playlist Manager

Ứng dụng web theo đúng đề tài: người dùng có thể tạo playlist, thêm bài hát từ thư viện, sắp xếp thứ tự, bật/tắt bài hát, đồng thời admin có thể quản lý thư viện nhạc và nhiều playlist.

## Tính năng
- Trang chủ: xem thư viện nhạc, tìm kiếm theo tên/ca sĩ, thêm bài hát vào playlist bằng kéo thả đơn giản
- Playlist: tạo playlist, xem danh sách bài hát, sắp xếp thứ tự, bật/tắt bài
- Admin: CRUD thư viện nhạc và CRUD playlist
- Dữ liệu mock được lưu trong api.js qua localStorage, nên không cần server.py

## Cách chạy
Bạn có thể mở trực tiếp các file HTML trong trình duyệt, hoặc dùng Live Server để xem trực quan hơn.

## Cấu trúc chính
- index.html: giao diện người dùng
- admin.html: giao diện quản trị
- css/style.css: giao diện tùy chỉnh
- js/api.js: mock API cho playlists và songs
- js/main.js: logic trang người dùng
- js/admin.js: logic trang admin
- js/utils.js: validation và tiện ích

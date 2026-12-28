# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào và quyết gì |
|---|---|---|---|
| 1 | `Trong starter-booking-app, tôi chọn quy tắc: chỉ được đặt phòng trong giờ làm việc 08:00–17:00, từ chối ở máy chủ (không chỉ ẩn nút). Hãy ghi đặc tả vào docs/specs/office-hours.md, gồm lý do đáng làm và ít nhất ba tiêu chí: đường đúng, đường từ chối, ranh giới. Không dùng quy tắc của Bài 03, 06, 07.` | Tạo `docs/specs/office-hours.md` nêu vấn đề, lý do, quy tắc và các tiêu chí C1, C2, C2b, C2c, C3, C3b. | Tôi đọc lại file, đối chiếu với yêu cầu: đủ ba loại tiêu chí, nêu rõ hai đầu `08:00`/`17:00` được phép, có đường từ chối ở máy chủ, không trùng quy tắc các bài trước. Quyết định giữ nguyên; commit `750603b`. |
| 2 | `Viết test đỏ cho quy tắc office-hours trong tests/office-hours.test.js: đường đúng trong giờ, từ chối trước 08:00 và sau 17:00, ranh giới 08:00–17:00 / 07:59 / 17:01, lặp hằng tuần ngoài giờ. Dùng startTestServer với database tạm, không sửa mã nguồn, chạy npm test ghi evidence/red.txt rồi dừng.` | Tạo `tests/office-hours.test.js` với W1–W6; chạy `npm test`: tests 14, pass 10, fail 4 (W2, W3, W5, W6 fail vì `201 !== 400`). | Tôi kiểm `evidence/red.txt`: 4 test đỏ đúng là các đường từ chối, 2 test đường đúng/ranh giới hiện xanh vì máy chủ cũ nhận tất cả; test dùng `startTestServer` tạo DB tạm. Quyết định nhận bước đỏ và commit riêng tệp test `6972b92`, chưa sửa mã nguồn. |
| 3 | `Làm cho test xanh bằng cách chặn ở server/index.js, không sửa test. Chạy npm test và ghi evidence/green.txt.` | Thêm `isWithinOfficeHours` vào `src/date.js`, import và gọi trong `server/index.js`; vi phạm trả `400` với thông báo `Chỉ được đặt phòng trong giờ làm việc 08:00–17:00` trước khi ghi DB. | Tôi chạy lại `npm test`: 14/14 pass (`evidence/green.txt`). Kiểm tra chỉ có `src/date.js` và `server/index.js` đổi, test giữ nguyên. Quyết định commit xanh `8cd084b`. |
| 4 | `Dọn mã nhưng không đổi hành vi và không sửa test: tách hằng số giờ làm việc, parser giờ dùng chung và hằng số thông báo lỗi. Chạy lại npm test ghi evidence/refactor.txt.` | Refactor `src/date.js` (thêm `OFFICE_HOURS`, kiểm định dạng `HH:MM`, parse phút) và `server/index.js` (dùng `INVALID_BOOKING_ERROR`, `OFFICE_HOURS_ERROR`). | Tôi chạy `npm test`: 14/14 pass (`evidence/refactor.txt`); `git diff --stat 6972b92 -- tests` rỗng. Quyết định commit refactor `ea76fe8`. |
| 5 | `Thử làm hỏng ít nhất hai cách khác nhau: (1) bỏ kiểm tra giờ ở máy chủ, (2) đổi ranh giới thành điều kiện loại trừ. Mỗi lần chạy npm test ghi evidence/mutation-1.txt và mutation-2.txt, sau đó khôi phục và kiểm lại.` | Lần 1 bỏ khối kiểm tra `isWithinOfficeHours`: 4 test đỏ (W2, W3, W5, W6), pass 10/fail 4. Lần 2 đổi `>`/`<`: chỉ W4 đỏ, pass 13/fail 1. Sau mỗi lần khôi phục code và chạy lại 14/14 pass. | Tôi đọc log cả hai lần: đúng là test phát hiện cả kiểu thiếu quy tắc lẫn kiểu sai ranh giới; kiểm `git status` sạch sau khi khôi phục; lưu bằng chứng. Quyết định giữ kết quả và ghi vào bảng thử làm hỏng. |
| 6 | `Mở web bằng server + vite, đặt ngày 04/01/2027, khung giờ 07:00–08:00, nội dung Họp ngoài giờ, bấm Đặt phòng; chụp ảnh evidence/web-rejected.png, kiểm tra không lưu lịch và gửi thêm POST API trực tiếp ghi evidence/api-direct-rejected.txt.` | Chạy web, bấm nút trên Chrome, thấy lỗi `Chỉ được đặt phòng trong giờ làm việc 08:00–17:00`; POST API trực tiếp trả `400`, `saved matches: 0`; lưu ảnh và log. | Tôi xem ảnh `evidence/web-rejected.png` thấy rõ form ngày `04/01/2027`, giờ `07:00 AM`–`08:00 AM`, dòng lỗi đỏ; đọc `evidence/api-direct-rejected.txt` thấy status 400 và 0 bản ghi; dừng server/Vite và xóa DB tạm. Quyết định dùng làm bằng chứng. |

## 2. Kết quả test

| Mốc | Lệnh | Dòng tổng kết (tests, pass, fail) | Dòng lỗi chính | Commit |
|---|---|---|---|---|
| Trước khi làm | `npm test` | tests 8, pass 8, fail 0 | không có | `5d89986` |
| Đỏ (nếu bài có) | `npm test` | tests 14, pass 10, fail 4 | `Expected values to be strictly equal: 201 !== 400` ở W2, W3, W5, W6 | `6972b92` |
| Xanh | `npm test` | tests 14, pass 14, fail 0 | không có | `8cd084b` |
| Dọn (refactor) | `npm test` | tests 14, pass 14, fail 0 | không có | `ea76fe8` |
| Sau khi khôi phục thử làm hỏng | `npm test` | tests 14, pass 14, fail 0 | không có | `ea76fe8` |

## 3. Thử làm hỏng

| Làm hỏng chỗ nào | Test đỏ hay xanh | Mình làm gì tiếp |
|---|---|---|
| Bỏ hẳn khối `if (!isWithinOfficeHours(...))` trong `server/index.js` | Đỏ: pass 10, fail 4 — W2, W3, W5, W6 fail (`201 !== 400`) | Khôi phục bằng `git checkout -- server/index.js`, chạy lại `npm test` xanh 14/14; lưu `evidence/mutation-1.txt` |
| Đổi ranh giới thành loại trừ: `start > 08:00` và `end < 17:00` trong `src/date.js` | Đỏ: pass 13, fail 1 — W4 (`08:00–17:00`) fail (`400 !== 201`) | Khôi phục bằng `git checkout -- src/date.js`, chạy lại `npm test` xanh 14/14; lưu `evidence/mutation-2.txt` |

## 4. Một chỗ agent làm lệch hoặc làm thiếu

- Lệch gì: Khi chuẩn bị mở web để bấm thử, `npm install` lần đầu chạy trong môi trường có `NODE_ENV=production` và `npm config get omit` trả `dev`, nên bỏ qua `vite` và `@vitejs/plugin-react`; agent báo cài xong nhưng thực ra chưa đủ để chạy web.
- Phát hiện bằng cách nào: `npm run dev` nền thoát mã 1, kiểm tra `node_modules/.bin` và `node_modules/vite` không tồn tại; `npm config get omit` ra `dev`. Ngoài ra `npm install` còn sửa `package-lock.json` thêm 3 dòng `engines`.
- Đã xử lý và kiểm lại ra sao: Chạy `npm install --include=dev`, xác nhận có `node_modules/vite` và `.bin`; khôi phục `package-lock.json` bằng `git checkout -- package-lock.json`; khởi động lại `npm run server` và `npm run dev`, mở web thấy form và bấm được đường bị từ chối, lưu ảnh `evidence/web-rejected.png`. Kiểm tra lại `git status` không có thay đổi mã/test ngoài dự kiến và `npm test` vẫn 14/14 pass.

Không thấy chỗ lệch logic nào khác: đã kiểm `git diff --stat 6972b92 -- tests` rỗng, cả hai lần làm hỏng đều bị test bắt, thử web và API trực tiếp đều nhận lỗi không lưu dữ liệu, các server nền đã tắt và `server/data.db` đã xóa.

## 5. Giải thích bằng lời của mình

- Test nào canh quy tắc, nó gửi gì và mong gì?
  `tests/office-hours.test.js` có W1–W6, đều gọi `POST /api/bookings` qua máy chủ thật với database tạm:
  - W1 gửi `09:00–10:00` (trong giờ), mong `201` và lưu đúng giờ.
  - W2 gửi `07:30–08:30`, mong `400`, có lỗi nói về giờ làm việc và không lưu bản ghi nào.
  - W3 gửi `16:30–17:30`, mong `400`, có lỗi và không lưu.
  - W4 gửi đúng ranh giới `08:00–17:00`, mong `201` (hai đầu được phép).
  - W5 gửi `07:59–09:00` và `16:00–17:01`, mong cả hai đều `400` và không lưu.
  - W6 gửi chuỗi lặp hằng tuần `17:00–18:00` (3 tuần), mong `400` và không có buổi nào được tạo.
  Ngoài ra `tests/booking-basics.test.js` cũ vẫn giữ các quy tắc cũ (trùng giờ, liền kề, lặp tuần, hủy lịch).
- Bộ test còn chưa canh điều gì?
  Test chưa mở trình duyệt nên không canh được giao diện có hiện đúng thông báo lỗi, form có giữ dữ liệu sau khi bị từ chối, hay có lớp chặn phía client nào vô tình thay đổi hành vi hay không; cũng chưa canh ảnh hưởng lên màn hình `Phòng họp`/`Lịch của tôi`. Test chỉ dùng phòng 1 và giờ dạng `HH:MM` chuẩn, chưa thử giờ sai định dạng (`7:30`, `25:00`), nhiều phòng/ngày, tình huống vừa trùng lịch vừa ngoài giờ, body JSON lỗi (như body có BOM làm máy chủ dừng khi tôi thử `curl`), hay các request đồng thời. Tuy vậy test gọi thẳng API thật nên có canh được phần cốt lõi: từ chối ở máy chủ, không lưu dữ liệu.

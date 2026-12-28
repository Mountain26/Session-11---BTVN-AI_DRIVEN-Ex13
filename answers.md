# Session 11 – Ex13: TDD cho quy tắc giờ làm việc (`office-hours`)

## 1. Quy tắc đã chọn và vì sao đáng làm

Ứng dụng starter đang nhận mọi khung giờ khi đặt phòng: gửi `07:30–08:30` hay `16:30–17:30` vẫn trả `201` và lưu lịch. Tôi chọn quy tắc nghiệp vụ:

> Mọi lịch đặt mới phải nằm trọn trong giờ làm việc **08:00–17:00**. `startTime >= "08:00"` và `endTime <= "17:00"`. Hai đầu `08:00` và `17:00` được tính là hợp lệ. Quy tắc áp dụng cho cả lịch đơn và lịch lặp hằng tuần; vi phạm bị từ chối ở **máy chủ** (`400` kèm thông báo tiếng Việt) trước khi ghi bất kỳ bản ghi nào.

Lý do đáng làm: toà nhà chỉ mở cho người dùng phòng trong giờ làm việc; nếu không chặn ở máy chủ, người dùng vẫn tạo được lịch ngoài giờ qua biểu mẫu hoặc gọi API trực tiếp. Quy tắc có ranh giới rõ để kiểm thử (`08:00`/`17:00` được nhận, `07:59`/`17:01` bị từ chối), áp dụng cho cả chuỗi lặp và không trùng với quy tắc của Bài 03 (nội dung chỉ có dấu cách), Bài 06 (chỉ hủy lịch chưa bắt đầu) hay Bài 07 (đặt lặp hằng tuần).

Đặc tả đầy đủ ở [docs/specs/office-hours.md](docs/specs/office-hours.md).

## 2. Ba tiêu chí (trích theo đặc tả)

| Mã | Cho trước | Khi | Thì |
|---|---|---|---|
| C1 — đường đúng | Form/API đặt phòng | gửi lịch trong giờ (`09:00–10:00`) | máy chủ nhận (`201`), lưu đúng giờ |
| C2 — đường từ chối | Form/API đặt phòng | gửi `07:30–08:30` (bắt đầu trước `08:00`) | máy chủ từ chối (`400`), báo lỗi, không lưu |
| C2b — đường từ chối | Form/API đặt phòng | gửi `16:30–17:30` (kết thúc sau `17:00`) | máy chủ từ chối (`400`), báo lỗi, không lưu |
| C2c — đường từ chối | Bật lặp hằng tuần | gửi chuỗi lặp `17:00–18:00` | máy chủ từ chối (`400`), không tạo buổi nào |
| C3 — ranh giới | Form/API đặt phòng | gửi đúng `08:00–17:00` | máy chủ nhận (`201`) |
| C3b — ranh giới | Form/API đặt phòng | gửi `07:59–09:00` hoặc `16:00–17:01` | máy chủ từ chối (`400`), không lưu |

## 3. Kết quả TDD

| Mốc | Lệnh | Dòng tổng kết (tests, pass, fail) | Dòng lỗi chính | Commit | Bằng chứng |
|---|---|---|---|---|---|
| Trước khi làm | `npm test` | tests 8, pass 8, fail 0 | không có | `5d89986` | `evidence/before.txt` |
| Đỏ | `npm test` | tests 14, pass 10, fail 4 | W2/W3/W5/W6: `Expected 400`, `actual 201` (`201 !== 400`) | `6972b92` | `evidence/red.txt` |
| Xanh | `npm test` | tests 14, pass 14, fail 0 | không có | `8cd084b` | `evidence/green.txt` |
| Dọn (refactor) | `npm test` | tests 14, pass 14, fail 0 | không có | `ea76fe8` | `evidence/refactor.txt` |
| Khôi phục sau thử làm hỏng | `npm test` | tests 14, pass 14, fail 0 | không có | `ea76fe8` | `evidence/final-test.txt` |

- Bước đỏ chỉ commit tệp test (`tests/office-hours.test.js`), không sửa mã nguồn.
- Từ commit đỏ trở về sau không sửa test: `git diff --stat 6972b92 -- tests` trả về rỗng.
- Bộ test dùng máy chủ riêng và cơ sở dữ liệu tạm qua `tests/support/app-server.js` (không đụng `server/data.db`); dự án đã có sẵn `npm test` nên không cần cài thêm để chạy test.

## 4. Thử làm hỏng ít nhất hai cách khác nhau

| Lần | Làm hỏng chỗ nào | Test đỏ hay xanh | Mình làm gì tiếp |
|---|---|---|---|
| 1 | Bỏ hẳn khối `if (!isWithinOfficeHours(...))` trong `server/index.js` để máy chủ nhận lại lịch ngoài giờ | Đỏ: tests 14, pass 10, fail 4 — W2, W3, W5, W6 fail với `201 !== 400` | Khôi phục `server/index.js` bằng `git checkout -- server/index.js`, chạy lại `npm test` xanh 14/14; lưu `evidence/mutation-1.txt` |
| 2 | Đổi ranh giới thành điều kiện loại trừ trong `src/date.js`: `start > 08:00` và `end < 17:00` (làm mất đúng hai đầu mút) | Đỏ: tests 14, pass 13, fail 1 — W4 (`08:00–17:00`) fail với `400 !== 201` | Khôi phục `src/date.js` bằng `git checkout -- src/date.js`, chạy lại `npm test` xanh 14/14; lưu `evidence/mutation-2.txt` |

Hai kiểu làm hỏng khác nhau: một kiểu bỏ mất quy tắc (lỗi cả đường từ chối), một kiểu sai ranh giới bao gồm (chỉ lỗi đúng đường biên).

## 5. Tự bấm đường bị từ chối trên web

Tôi chạy `npm run server` và `npm run dev`, mở `http://localhost:5190` bằng Chrome, chọn **Phòng Sen**, nhập nội dung `Họp ngoài giờ`, chọn ngày **04/01/2027** (ngày tương lai để chắc chắn lý do từ chối chỉ là khung giờ), đặt **Từ `07:00`**, **Đến `08:00`**, rồi bấm **Đặt phòng**.

Kết quả: giao diện hiện dòng báo lỗi màu đỏ `Chỉ được đặt phòng trong giờ làm việc 08:00–17:00`, form vẫn giữ nguyên dữ liệu, và khi kiểm tra danh sách lịch thì không có bản ghi nào được lưu. Ảnh: `evidence/web-rejected.png`; ghi chú: `evidence/web-rejected-check.txt`.

Gửi thêm `POST /api/bookings` trực tiếp không qua giao diện (`07:30–08:30`, ngày `2027-01-05`) cũng nhận `400` và không lưu bản ghi nào (`evidence/api-direct-rejected.txt`), chứng minh quy tắc được chặn ở máy chủ chứ không chỉ ở nút/form.

### Điều bộ test vẫn chưa canh

Bộ test gọi API thật qua HTTP và kiểm tra trạng thái `400`/`201` cùng việc có hay không bản ghi trong DB, nên nó canh được phần máy chủ (kể cả gọi thẳng API không qua giao diện). Bộ test **chưa** mở trình duyệt nên không canh: giao diện có thực sự hiển thị thông báo lỗi tiếng Việt cho người dùng hay không; form có giữ nguyên dữ liệu sau khi bị từ chối hay không; có lớp kiểm tra phía client nào vô tình chặn/không chặn trước khi gửi; màn hình `Phòng họp` / `Lịch của tôi` có bị ảnh hưởng khi có lỗi hay không. Ngoài ra test hiện chỉ dùng phòng 1 và các giờ dạng `HH:MM` chuẩn (`07:30`, `16:30`...), chưa kiểm giờ sai định dạng (`7:30`, `25:00`), chưa kiểm nhiều phòng/ngày/năm khác nhau, chưa kiểm trường hợp vừa trùng lịch vừa ngoài giờ (chỉ mong đợi `400` và không lưu), và chưa kiểm xử lý lỗi khi body không phải JSON hợp lệ hay các yêu cầu đồng thời. Thực tế khi tôi gửi thử một body JSON có BOM qua `curl`, máy chủ đã dừng do `JSON.parse` ném lỗi — đó là lỗ hổng ngoài phạm vi quy tắc này mà bộ test không canh.

## 6. Danh sách evidence

- `evidence/before.txt` — `npm test` trước khi làm (8/8 pass).
- `evidence/red.txt` — `npm test` ở bước đỏ (14 tests, 10 pass, 4 fail).
- `evidence/green.txt` — `npm test` sau khi cài đặt (14/14 pass).
- `evidence/refactor.txt` — `npm test` sau khi dọn mã (14/14 pass).
- `evidence/mutation-1.txt` — log lần làm hỏng 1.
- `evidence/mutation-2.txt` — log lần làm hỏng 2.
- `evidence/final-test.txt` — `npm test` cuối sau khi khôi phục (14/14 pass).
- `evidence/web-rejected.png` — ảnh chụp web báo lỗi khi bấm đặt ngoài giờ.
- `evidence/web-rejected-check.txt` — ghi chú lần bấm thử trên web.
- `evidence/api-direct-rejected.txt` — kết quả gọi API trực tiếp bị từ chối.

## 7. Ghi chú môi trường

Môi trường có `NODE_ENV=production` và `npm config get omit` trả `dev`, nên lần `npm install` đầu tiên bỏ qua `vite`/`@vitejs/plugin-react`. Tôi đã chạy `npm install --include=dev` để mở web, khôi phục `package-lock.json` về HEAD sau khi cài, và kiểm tra `node_modules` vẫn nằm trong `.gitignore` (không đưa lên git). Các tiến trình `npm run server` và `npm run dev` đã được dừng sau khi kiểm tra; `server/data.db` sinh ra khi chạy web đã được xóa.

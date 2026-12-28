# Đặc tả quy tắc: Chỉ được đặt phòng trong giờ làm việc (`office-hours`)

## 1. Vấn đề

Ứng dụng `Đặt phòng họp` hiện cho phép đặt phòng ở bất kỳ khung giờ nào trong ngày, kể cả lúc toà nhà đã đóng cửa (ví dụ `07:30–08:30` hoặc `16:30–17:30`). Biểu mẫu `Đặt phòng` vẫn gửi được các giờ này và máy chủ vẫn trả `201`, lưu lịch vào cơ sở dữ liệu.

Thực tế toà nhà chỉ mở cho người dùng phòng trong **giờ làm việc `08:00–17:00`**. Nếu hệ thống nhận lịch ngoài khung giờ đó, người dùng sẽ đến phòng khi không có người hỗ trợ, và dữ liệu lịch có các buổi không thể diễn ra.

## 2. Vì sao quy tắc này đáng làm

- Đây là ràng buộc nghiệp vụ rõ ràng của toà nhà, ảnh hưởng mọi lịch đặt mới trong ứng dụng.
- Quy tắc áp dụng cho cả **đặt một buổi** lẫn **đặt lặp hằng tuần**, nên nếu không chặn ở máy chủ, chỉ cần gửi yêu cầu API hoặc dùng form là dữ liệu sai vẫn được tạo.
- Có ranh giới rất rõ để kiểm thử: hai đầu `08:00` và `17:00` được phép, `07:59` và `17:01` bị từ chối.
- Cần từ chối ở **máy chủ** (trả `400` kèm thông báo), không chỉ ẩn/khóa nút trên giao diện, để không thể lách bằng cách gọi API trực tiếp.

## 3. Quy tắc

Mọi yêu cầu tạo lịch đặt mới (`POST /api/bookings`) phải có khung giờ nằm trọn trong `08:00–17:00` của cùng ngày:

- `startTime >= "08:00"`
- `endTime <= "17:00"`

Hai đầu được tính là hợp lệ (`08:00` và `17:00` được phép). Quy tắc này áp dụng cho cả lịch đơn và lịch lặp hằng tuần; nếu vi phạm, toàn bộ yêu cầu bị từ chối trước khi ghi bất kỳ bản ghi nào.

## 4. Tiêu chí nghiệm thu

| Mã | Cho trước | Khi | Thì |
|---|---|---|---|
| C1 — đường đúng | Form/API đặt phòng hợp lệ | gửi lịch `09:00–10:00` | máy chủ nhận (`201`), lưu đúng giờ, không ảnh hưởng lịch khác |
| C2 — đường từ chối | Form/API đặt phòng | gửi lịch bắt đầu trước `08:00` (`07:30–08:30`) | máy chủ từ chối (`400`), có thông báo lỗi bằng tiếng Việt, không lưu bản ghi nào |
| C2b — đường từ chối | Form/API đặt phòng | gửi lịch kết thúc sau `17:00` (`16:30–17:30`) | máy chủ từ chối (`400`), có thông báo lỗi, không lưu bản ghi nào |
| C2c — đường từ chối | Bật lặp hằng tuần | gửi chuỗi lặp có giờ `17:00–18:00` | máy chủ từ chối (`400`), không tạo buổi nào trong chuỗi |
| C3 — ranh giới đúng | Form/API đặt phòng | gửi đúng `08:00–17:00` | máy chủ nhận (`201`) |
| C3b — ranh giới từ chối | Form/API đặt phòng | gửi `07:59–09:00` hoặc `16:00–17:01` | máy chủ từ chối (`400`), không lưu bản ghi nào |

## 5. Ngoài phạm vi

- Không đổi quy tắc thứ/ngày (ví dụ cuối tuần) hay ngày trong quá khứ.
- Không đổi cách hủy lịch, đặt lặp hằng tuần hay xử lý trùng lịch hiện có.
- Không chỉ dựa vào việc ẩn nút hay giới hạn `min`/`max` trên ô nhập giờ: kiểm tra bắt buộc nằm ở máy chủ.

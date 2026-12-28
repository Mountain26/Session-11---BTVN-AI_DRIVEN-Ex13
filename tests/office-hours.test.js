import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

let app;
before(async () => { app = await startTestServer(); });
after(async () => { await app.stop(); });

const findByTitle = async (title) =>
  (await app.listBookings()).filter((item) => item.title === title);

test('W1: đặt phòng trong giờ làm việc được nhận', async () => {
  const response = await app.book({
    date: '2099-03-09',
    title: 'Trong giờ',
    startTime: '09:00',
    endTime: '10:00',
  });
  assert.equal(response.status, 201);
  const saved = (await findByTitle('Trong giờ'))[0];
  assert.equal(saved.startTime, '09:00');
  assert.equal(saved.endTime, '10:00');
  assert.equal(saved.status, 'booked');
});

test('W2: bắt đầu trước 08:00 bị từ chối, không lưu', async () => {
  const response = await app.book({
    date: '2099-03-10',
    title: 'Sớm quá',
    startTime: '07:30',
    endTime: '08:30',
  });
  assert.equal(response.status, 400);
  assert.match(response.body.error, /giờ làm việc|08:00|17:00/i);
  assert.equal((await findByTitle('Sớm quá')).length, 0);
});

test('W3: kết thúc sau 17:00 bị từ chối, không lưu', async () => {
  const response = await app.book({
    date: '2099-03-11',
    title: 'Muộn quá',
    startTime: '16:30',
    endTime: '17:30',
  });
  assert.equal(response.status, 400);
  assert.match(response.body.error, /giờ làm việc|08:00|17:00/i);
  assert.equal((await findByTitle('Muộn quá')).length, 0);
});

test('W4: đúng ranh giới 08:00–17:00 được nhận', async () => {
  const response = await app.book({
    date: '2099-03-12',
    title: 'Đúng ranh giới',
    startTime: '08:00',
    endTime: '17:00',
  });
  assert.equal(response.status, 201);
  assert.equal((await findByTitle('Đúng ranh giới')).length, 1);
});

test('W5: 07:59 và 17:01 bị từ chối, không lưu', async () => {
  const startEarly = await app.book({
    date: '2099-03-13',
    title: 'Lệch phút sớm',
    startTime: '07:59',
    endTime: '09:00',
  });
  assert.equal(startEarly.status, 400);

  const endLate = await app.book({
    date: '2099-03-13',
    title: 'Lệch phút muộn',
    startTime: '16:00',
    endTime: '17:01',
  });
  assert.equal(endLate.status, 400);

  const saved = (await app.listBookings()).filter((item) =>
    ['Lệch phút sớm', 'Lệch phút muộn'].includes(item.title),
  );
  assert.equal(saved.length, 0);
});

test('W6: lặp hằng tuần ngoài giờ làm việc bị từ chối, không tạo buổi nào', async () => {
  const response = await app.book({
    date: '2099-03-16',
    title: 'Lặp ngoài giờ',
    startTime: '17:00',
    endTime: '18:00',
    repeatWeekly: true,
    weeks: 3,
  });
  assert.equal(response.status, 400);
  assert.match(response.body.error, /giờ làm việc|08:00|17:00/i);
  assert.equal((await findByTitle('Lặp ngoài giờ')).length, 0);
});

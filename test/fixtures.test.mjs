import assert from 'node:assert/strict';
import test from 'node:test';
import { readRecords, startPeer } from '../local/peer.mjs';

test('呼叫、中继和合成短帧使用各自的编号域', async () => {
  const data = await readRecords();
  for (const item of data.candidates.filter(candidate => candidate.kind === 'relay')) {
    assert.ok(data.allocations.some(event => event.allocation === item.allocation &&
      event.call === item.call && event.generation === item.generation && event.endpoint === item.endpoint));
  }
  for (const item of [...data.checks, ...data.nominations]) {
    assert.ok(data.candidates.some(candidate => candidate.candidate === item.local &&
      candidate.call === item.call && candidate.generation === item.generation && candidate.endpoint === item.reporter));
    assert.ok(data.candidates.some(candidate => candidate.candidate === item.remote &&
      candidate.call === item.call && candidate.generation === item.generation && candidate.endpoint !== item.reporter));
  }
  const repeated = data.frames.filter(item => item.seq === 401 && item.flow === 'program');
  assert.equal(new Set(repeated.map(item => item.generation)).size, 2);
  assert.equal(new Set(repeated.map(item => item.payload)).size, 1);
  assert.ok(data.allocations.some(item => item.state === 'release-pending'));
});

test('观察端从回环地址收到原样合成消息', async t => {
  const observations = await readRecords();
  const entries = Object.values(observations).find(value => Array.isArray(value) && value.length);
  const payload = Buffer.from(JSON.stringify(entries[0]));
  const receiver = await startPeer();
  t.after(() => receiver.close());
  const response = await fetch(receiver.base + '/observe', { method: 'POST', body: payload });
  assert.equal(response.status, 202);
  const received = await (await fetch(receiver.base + '/observations')).json();
  assert.equal(received.length, 1);
  assert.deepEqual(Buffer.from(received[0].body, 'base64'), payload);
});

// notices.json을 가족 비밀번호로 암호화해 docs/data.enc.json으로 저장합니다.
// 비밀번호는 macOS 키체인(set-password.sh로 저장)에서 읽어요.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ITER = 300000;
const subtle = globalThis.crypto.subtle;

function getPassword() {
  if (process.env.SCHOOL_NOTICE_PW) return process.env.SCHOOL_NOTICE_PW; // 테스트용
  try {
    return execFileSync('security', ['find-generic-password', '-s', 'school-notice', '-a', 'family', '-w'],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    console.error('키체인에 비밀번호가 없어요. 먼저 ./set-password.sh 를 실행하세요.');
    process.exit(1);
  }
}

const b64 = buf => Buffer.from(buf).toString('base64');
const notices = JSON.parse(readFileSync(join(HERE, 'notices.json'), 'utf8'));
// 주간학습안내(weekly/*.json)도 함께 묶어서 암호화
const wdir = join(HERE, 'weekly');
notices.weeks = existsSync(wdir)
  ? readdirSync(wdir).filter(f => f.endsWith('.json'))
      .map(f => JSON.parse(readFileSync(join(wdir, f), 'utf8')))
      .sort((a, b) => b.start.localeCompare(a.start))
  : [];
const plain = new TextEncoder().encode(JSON.stringify(notices));
const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const base = await subtle.importKey('raw', new TextEncoder().encode(getPassword()), 'PBKDF2', false, ['deriveKey']);
const key = await subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' },
  base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const ct = await subtle.encrypt({ name: 'AES-GCM', iv }, key, plain);
writeFileSync(join(HERE, 'docs', 'data.enc.json'),
  JSON.stringify({ v: 1, iter: ITER, salt: b64(salt), iv: b64(iv), ct: b64(ct) }));
console.log('ENCRYPTED docs/data.enc.json');

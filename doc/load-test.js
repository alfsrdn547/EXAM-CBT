import http from 'k6/http';
import { check, sleep } from 'k6';

// Konfigurasi skenario "bom" trafik (Ramp-up bertahap)
export const options = {
  stages: [
    { duration: '15s', target: 50 },  // Naik ke 50 peserta bersamaan dalam 15 detik
    { duration: '30s', target: 200 }, // Lonjakan ke 200 peserta bersamaan selama 30 detik
    { duration: '15s', target: 0 },   // Turun kembali ke 0 (selesai)
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // Target: 95% request harus selesai di bawah 500ms
    http_req_failed: ['rate<0.01'],   // Target: Error rate harus di bawah 1%
  },
};

// Ganti dengan URL Supabase/Backend kamu & Anon/Publishable Key dari .env
const BASE_URL = 'https://xxxxxxxxxxxx.supabase.co/rest/v1/rpc';
const API_KEY = 'sb_publishable_xxxxxxxxxxxxxxxxxxxx';

export default function () {
  const headers = {
    'Content-Type': 'application/json',
    'apikey': API_KEY,
    'Authorization': `Bearer ${API_KEY}`,
  };

  // 1. Simulasi peserta memasukkan Token Ujian secara bersamaan
  const startPayload = JSON.stringify({ p_token: 'UTS2026' });
  const resStart = http.post(`${BASE_URL}/start_exam_session`, startPayload, { headers });

  check(resStart, {
    'Mulai ujian berhasil (200)': (r) => r.status === 200,
  });

  // Simulasi jeda peserta membaca & mengerjakan soal (2 - 5 detik)
  sleep(Math.random() * 3 + 2);

  // 2. Simulasi sinkronisasi / submit jawaban
  // (Gunakan attempt_id dummy/test jika menguji endpoint sync)
  const syncPayload = JSON.stringify({
    p_attempt_id: '00000000-0000-0000-0000-000000000000',
    p_answers: { 'q-101': 'opt-b' },
    p_violations: [],
    p_is_final: false,
  });

  const resSync = http.post(`${BASE_URL}/sync_and_submit_exam`, syncPayload, { headers });

  check(resSync, {
    'Endpoint sync merespons': (r) => r.status === 200 || r.status === 400,
  });
}
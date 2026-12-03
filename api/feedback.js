// '세 가지 질문으로 읽기' 실습 웹앱의 AI 점검 서버 (Vercel 서버리스 함수)
// 필요한 환경 변수
//   GEMINI_API_KEY : Google AI Studio에서 만든 API 키 (필수)
//   GEMINI_MODEL   : 사용할 모델 (선택, 기본 gemini-3.5-flash-lite)
//   ACCESS_CODE    : 접속 코드 (선택, 넣으면 주소 뒤 ?code=코드 로 들어온 사람만 AI 피드백 사용)

const PREFIX = '당신은 초등 교원 직무연수';
const MAX_PROMPT = 12000;
const PER_MIN = 8; // 한 사람(IP)이 1분에 보낼 수 있는 요청 수
const hits = new Map();

function limited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 60000);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > PER_MIN;
}

async function callGemini(model, key, prompt) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.4, maxOutputTokens: 2048 },
    }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) {
    const err = new Error((d.error && d.error.message) || `HTTP ${r.status}`);
    err.status = r.status;
    throw err;
  }
  const parts = (d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts) || [];
  return parts.filter((p) => !p.thought).map((p) => p.text || '').join('').trim();
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST만 받습니다' });

  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: 'GEMINI_API_KEY가 설정되지 않았습니다' });

  const code = process.env.ACCESS_CODE;
  if (code && req.headers['x-access-code'] !== code) return res.status(401).json({ error: '접속 코드가 맞지 않습니다' });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (limited(ip)) return res.status(429).json({ error: '잠시 후 다시 시도해 주세요' });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const prompt = body && body.prompt;
  if (typeof prompt !== 'string' || !prompt.startsWith(PREFIX) || prompt.length > MAX_PROMPT) {
    return res.status(400).json({ error: '요청 형식이 맞지 않습니다' });
  }

  const models = [process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite', 'gemini-3.6-flash'];
  let lastErr;
  for (const m of [...new Set(models)]) {
    try {
      const text = await callGemini(m, key, prompt);
      if (text) return res.status(200).json({ text, model: m });
    } catch (e) {
      lastErr = e;
      if (e.status === 429) return res.status(429).json({ error: '요청이 많습니다' });
      if (e.status !== 404 && e.status !== 400) break; // 모델 이름 문제일 때만 다음 모델로
    }
  }
  console.error('Gemini 오류:', lastErr && lastErr.message);
  return res.status(502).json({ error: 'AI 응답을 받지 못했습니다' });
};

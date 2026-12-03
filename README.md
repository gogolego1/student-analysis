# 검사 결과를 세 가지 질문으로 읽기 — Vercel 배포 안내

연수생은 **로그인 없이 주소만 열면** 실습하고 AI 점검을 받을 수 있어요. AI 점검은 강사의 Gemini API 키로 처리됩니다.

## 폴더 구성

| 파일 | 역할 |
|---|---|
| `index.html` | 실습 화면 (학생 번호 선택, 다섯 자료, 읽기 힌트, 세 질문, 점검, 발표 카드 저장) |
| `api/feedback.js` | AI 점검 서버. API 키는 서버에만 있어 연수생 화면에 보이지 않음 |
| `package.json` | 프로젝트 정보 |

> 지난번 '수업 설계' 앱을 배포했다면 1단계(키 만들기)는 건너뛰고 **같은 키**를 쓰면 됩니다.

## 1. Gemini API 키 (이미 있으면 건너뛰기)

1. https://aistudio.google.com → **Get API key** → **Create API key**
2. `AIza…`로 시작하는 키를 복사해 둡니다. 다른 사람에게 보여 주지 마세요.
3. (권장) 결제를 연결해 유료 등급으로 둡니다. 무료 등급은 입력 내용이 구글 제품 개선에 쓰일 수 있어요. 이 앱은 학생 검사 결과를 보내므로 **유료 등급을 꼭 권합니다.**

## 2. GitHub에 올리기

1. https://github.com → 오른쪽 위 **+** → **New repository**
2. 이름 `read-three-questions`, **Private** 선택 → **Create repository**
3. **uploading an existing file** → `index.html`, `package.json`, `README.md`, **`api` 폴더째로** 끌어다 놓기
   - `api/feedback.js`가 `api` 폴더 안에 있어야 해요.
4. **Commit changes**

## 3. Vercel에 배포하기

1. https://vercel.com → **Add New… → Project** → 방금 만든 저장소 **Import**
2. Framework Preset은 `Other` 그대로, Build 설정은 건드리지 않기
3. **Environment Variables**에 아래를 넣기

| Name | Value | |
|---|---|---|
| `GEMINI_API_KEY` | 1단계의 키 | 필수 |
| `ACCESS_CODE` | 연수생과 나눌 짧은 코드 (예: `read2026`) | 권장 |
| `GEMINI_MODEL` | 다른 모델을 쓸 때만 | 선택 |

4. **Deploy** → 1분 뒤 `https://read-three-questions-xxxx.vercel.app` 주소가 생겨요.

> 환경 변수를 나중에 바꾸면 **Deployments → 최신 배포 ⋯ → Redeploy**를 눌러야 반영돼요.

## 4. 연수생에게 나눠 줄 주소

```
https://read-three-questions-xxxx.vercel.app/?code=read2026
```

- 한 번 이 주소로 들어오면 코드가 브라우저에 기억되고, 주소창에서는 코드가 사라져요.
- 코드 없이 들어오면 AI 대신 **스스로 점검** 결과가 나와요(실습은 계속 가능).
- QR 코드로 만들어 51번 슬라이드에 넣으면 편해요.

## 5. 연수 전 점검

- [ ] 휴대폰으로 주소를 열고, 1번 학생에 답을 적어 **AI 점검 받기** → 영역별 칸(파랑·빨강)으로 나오는지
- [ ] '접속 코드가 없어…' 문구가 나오면 → 주소의 `?code=` 값과 `ACCESS_CODE`가 같은지
- [ ] 'AI 연결이 되지 않아…'가 나오면 → Vercel **Logs**에서 `Gemini 오류:` 줄 확인 (키 오타, 모델 이름, 결제)
- [ ] **발표 카드 저장**으로 PNG가 받아지는지

## 6. 연수가 끝나면 (꼭!)

이 앱에는 실제 학급 검사 결과가 번호로 들어 있어요.

- Vercel **Settings → Delete Project**로 내리고,
- 필요 없으면 AI Studio에서 API 키도 삭제하세요.

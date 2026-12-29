# 빙고링 (Bingoring)

KBO 원정 직관 여행을 계획하는 앱이에요. 웹으로 먼저 만들고, 나중에 Capacitor로 iOS와 Android 앱을 만들어요.

## 실행

Node 24.24.0 이상이 필요해요(`nvm install`이 `.nvmrc`를 읽어요). 더 낮으면 `npm install`이 멈춰요.

```bash
npm install
npm run dev        # http://localhost:5173
npm run check      # 타입, lint, 규칙, 대응표, 테스트, 빌드 (CI와 같음)
npm run test:db    # 마이그레이션과 권한 규칙. 로컬 Postgres 필요 (PGHOST, PGUSER, ...)
```

## 폴더

| 경로 | 내용 |
|---|---|
| `src/app` | 라우터, 앱 틀, 콘텐츠 불러오기 |
| `src/features` | 영역별 화면: onboarding, home, stadium, plan, record, share, settings |
| `src/components` | 함께 쓰는 부품 |
| `src/domain` | 화면 없는 규칙: 계획, 결과, 승률, 빙고 줄, 콘텐츠 형식 |
| `src/platform` | 웹과 앱에서 다른 기기 기능: 저장, 사진, 공유, 오프라인 |
| `src/styles` | `tokens.css`(값), `teams.css`(팀 색 역할), `index.css`(Tailwind 연결) |
| `src/locales` | 화면 문구 |
| `content` | 구장, 구장 정보, 미션, 경기 일정. 테스트가 형식을 검사 |
| `supabase` | DB 마이그레이션과 권한 테스트 |
| `scripts` | `npm run rules`, `npm run trace` |
| `docs` | `harness/`(일하는 방식), `VERSION.md`(결정과 변경), `changes/`(아직 모으지 않은 기록) |

## 지금 동작하는 방식

계획, 체크, 사진, 점수를 모두 기기(IndexedDB)에 저장해요. 로그인과 서버는 아직 없고, `supabase/`의 테이블은 그 단계에서 써요. 계획은 경기 다음 날이나 당일에 직접 마치면 기록이 돼요.

`content/games.json`은 2027 일정이 나올 때까지 비어 있어요. 그때까지는 날짜와 경기를 직접 입력해요.

## 배포

Cloudflare Workers 정적 파일로 배포해요(`wrangler.jsonc`). Cloudflare에서 레포를 연결하고 빌드 명령은 `npm run build`, 배포 명령은 `npx wrangler deploy`로 둬요.

## 아직 정하지 않은 것

- **경기 결과 출처.** `games` 테이블은 어느 출처든 받을 수 있어요. KBO 사용 허락과 API-Sports는 아직 확인하지 않았어요.

# ERD와 서버 구조

hj · 함께 보는 문서: `CLAUDE.md`(데이터 규칙), `docs/harness/협업.md`(브랜치)

앱의 값이 서버 어디에 들어가는지, 어떤 길로 가는지 적는다. 2026-12-30의 코드가 기준이다: `supabase/migrations/20261228000000_initial_schema.sql`, `supabase/tests/access.test.sql`, `src/domain/plan.ts`, `src/platform/store.ts`, `src/platform/settings.ts`.

- **지금**: 마이그레이션 파일에 있다. 실제 서버는 아직 없고(#25), 앱은 기기에만 저장한다.
- **#26, #28, #30**: 그 이슈에서 더한다. 새 칸의 이름과 타입은 제안이고, 마이그레이션을 쓰는 이슈에서 확정한다.

## 1. 결정 세 가지

추천대로 적용, hj 확인 전이다.

| 정할 것 | 적용한 추천 | 바꿀 때 |
|---|---|---|
| 구장 정보와 미션을 둘 곳 | 앱에 넣은 JSON(`content/`). 테이블을 만들지 않는다 | 앱을 다시 내지 않고 고쳐야 할 때 테이블로 옮긴다 |
| 공유 카드 꾸미기 값 | `records`의 JSON 한 칸 | 5번의 첫째 문제를 보고 #26 전에 확정한다 |
| 거점 상권과 장소 | 자리만 둔다. 테이블과 칸을 정하지 않는다 | 추천 하나의 모양을 #51에서 정한 뒤 |

## 2. ERD

설명 칸에 이슈 번호가 있으면 앞으로 더할 칸이고, 없으면 지금 있는 칸이다.

```mermaid
erDiagram
    auth_users ||--o| profiles : "계정을 지우면 함께 삭제"
    auth_users ||--o{ plans : "계정을 지우면 함께 삭제"
    games |o--o{ plans : "경기를 지우면 game_id만 비움"
    plans ||--o{ plan_cells : "계획을 지우면 함께 삭제"
    plans ||--o{ supplies : "계획을 지우면 함께 삭제"
    plans ||--o| records : "계획을 지우면 함께 삭제"
    plans ||--o{ photos : "계획을 지우면 함께 삭제"
    photos |o--o| storage_files : "자동으로 지워지지 않음"

    auth_users {
        uuid id PK "Supabase가 관리"
    }
    profiles {
        uuid user_id PK, FK
        text team "응원 팀, 없을 수 있음"
        timestamptz updated_at
        timestamptz synced_at
    }
    plans {
        uuid id PK "기기에서 만듦"
        uuid user_id FK
        text stadium_id "9개 구장"
        uuid game_id FK "직접 입력한 경기면 비움"
        date visit_date
        text team "그때의 응원 팀"
        timestamptz arrives_at
        timestamptz starts_at "#26"
        text home_team "#26"
        text away_team "#26"
        text origin "#26 출발지"
        smallint[] visit_order "#26 0~8을 한 번씩"
        timestamptz finished_at "#26 하루를 마친 시각"
        timestamptz updated_at
        timestamptz synced_at
        timestamptz deleted_at
    }
    plan_cells {
        uuid plan_id PK, FK
        smallint position PK "0~8"
        uuid user_id FK
        text card_id "앱에 짝이 없음"
        text title "비면 빈 칸"
        text memo
        timestamptz checked_at
        timestamptz updated_at
        timestamptz synced_at
    }
    supplies {
        uuid id PK "기기에서 만듦"
        uuid plan_id FK
        uuid user_id FK
        text name
        integer sort_order
        boolean checked
        timestamptz updated_at
        timestamptz synced_at
        timestamptz deleted_at
    }
    records {
        uuid plan_id PK, FK "계획 하나에 하나"
        uuid user_id FK
        smallint manual_home_score "직접 입력"
        smallint manual_away_score "직접 입력"
        boolean manual_cancelled "#26 점수와 함께 못 씀"
        jsonb share "#26 공유 카드 꾸미기"
        timestamptz updated_at
        timestamptz synced_at
    }
    photos {
        uuid id PK "기기에서 만듦"
        uuid plan_id FK
        uuid user_id FK
        smallint position "비면 칸이 아닌 계획의 사진"
        text storage_path "파일을 올리기 전에는 비움"
        timestamptz created_at "#30 사진을 넣은 시각"
        timestamptz updated_at
        timestamptz synced_at
        timestamptz deleted_at
    }
    games {
        uuid id PK
        date game_date UK
        text home_team UK
        text away_team UK
        smallint game_no UK "더블헤더 2차전은 2"
        timestamptz starts_at
        text stadium_id "보조 구장도 들어감"
        game_status status
        smallint home_score
        smallint away_score
        text source UK
        text source_game_id UK
        timestamptz updated_at
    }
    storage_files {
        text path PK "#30 사용자/계획/사진"
    }
```

- **기본 키**: `plan_cells`는 `(plan_id, position)`이 함께 기본 키다. `records`는 `plan_id`가 기본 키라 계획 하나에 하나만 있다.
- **주인 확인**: 자식 테이블은 `(plan_id, user_id)`로 `plans (id, user_id)`를 가리킨다. 남의 계획에 줄을 넣을 수 없다.
- **`games`의 겹침 막기**: `(game_date, home_team, away_team, game_no)`와 `(source, source_game_id)`가 각각 하나뿐이어야 한다.
- **함께 지워지는 것**: 계정(`auth.users`)을 지우면 `profiles`와 `plans`, 그 아래 네 테이블이 모두 지워진다. `access.test.sql`이 확인한다.
- **사용자가 지울 때**: 앱에는 서버의 `delete` 권한이 없다. 동기화할 때 `plans`, `supplies`, `photos`에 `deleted_at`을 적는다. 이때 자식 줄은 그대로 남는다. 지금 앱은 사진을 기기에서 바로 지운다(5번의 셋째 문제).
- **사진 파일**: `storage_files`는 테이블이 아니라 Supabase Storage의 파일이다(#30). 외래 키가 없어서 `photos` 줄이 지워져도 파일은 남는다.
- **거점 상권과 장소**: 구조가 기획에서 미정이라 그리지 않았다. 지금 칸은 제목 글자만 저장하므로, 테이블이 생겨도 저장된 계획은 바뀌지 않는다.

## 3. 앱의 값이 들어갈 곳

### 계획 (`Plan`, IndexedDB `plans`)

| 앱 | 서버 | 상태 | 옮길 때 |
|---|---|---|---|
| `id` | `plans.id` | 지금 | 로그인 전에 만든 id를 그대로 쓴다 |
| `stadiumId` | `plans.stadium_id` | 지금 | |
| `visitDate` | `plans.visit_date` | 지금 | |
| `startTime` | `plans.starts_at` | #26 | 앱은 한국 시각 `HH:MM`. `visitDate`와 합쳐 `Asia/Seoul`로 바꾼다 |
| `homeTeam`, `awayTeam` | `plans.home_team`, `plans.away_team` | #26 | 앱에서는 늘 있다. `games`처럼 두 팀이 달라야 한다 |
| `team` | `plans.team` | 지금 | |
| `arriveTime` | `plans.arrives_at` | 지금 | `startTime`과 같은 방법 |
| `origin` | `plans.origin` | #26 | 입력 칸이 60자까지다. 빈 값은 `''` |
| `order` | `plans.visit_order` | #26 | 0~8이 한 번씩 있어야 한다 |
| `finishedAt` | `plans.finished_at` | #26 | |
| `cells` | `plan_cells` | 지금 | 배열의 순번이 `position` |
| `supplies` | `supplies` | 지금 | 배열의 순번이 `sort_order` |
| `result` | `records` | 일부 #26 | 아래 표 |
| `share` | `records.share` | #26 | 아래 표 |
| `updatedAt` | `plans.updated_at` | 지금 | 5번의 둘째 문제 |
| `deletedAt` | `plans.deleted_at` | 지금 | 5번의 셋째 문제 |

### 칸, 준비물, 기록, 꾸미기

| 앱 | 서버 | 상태 | 옮길 때 |
|---|---|---|---|
| `Cell.title` | `plan_cells.title` | 지금 | 60자까지. `null`이면 빈 칸 |
| `Cell.memo` | `plan_cells.memo` | 지금 | 1,000자까지. 앱의 빈 값은 `''`이고 서버는 `null`도 받는다. 꺼낼 때 `''`로 맞춘다 |
| `Cell.checkedAt` | `plan_cells.checked_at` | 지금 | |
| `Cell.updatedAt` | `plan_cells.updated_at` | 지금 | |
| `Supply.id`, `name`, `checked` | `supplies.id`, `name`, `checked` | 지금 | `name`은 60자까지 |
| `Supply.updatedAt`, `deletedAt` | `supplies.updated_at`, `deleted_at` | 지금 | |
| `result.homeScore`, `awayScore` | `records.manual_home_score`, `manual_away_score` | 지금 | 둘 다 있거나 둘 다 비어 있다 |
| `result = 'cancelled'` | `records.manual_cancelled` | #26 | 점수와 함께 들어가지 못하게 막는다 |
| `result = null` | 위 세 칸이 모두 비거나 거짓 | #26 | |
| 없음 | `records.updated_at` | 서버는 지금, 앱은 #28 | 꼭 있어야 하는 칸인데 `result`와 `share`에 고친 시각이 없다 |
| `share.ratio` | `records.share` 안 | #26 | `4:5` 또는 `9:16` |
| `share.photoId` | `records.share` 안 | #26 | JSON 안이라 외래 키가 없다. 사진이 없으면 앱이 지금처럼 팀 색 배경을 쓴다 |
| `share.zoom`, `photoX`, `photoY` | `records.share` 안 | #26 | |
| `share.dim`, `stamp`, `stampAt`, `art` | `records.share` 안 | #26 | |

### 사진 (`StoredPhoto`, IndexedDB `photos`)

| 앱 | 서버 | 상태 | 옮길 때 |
|---|---|---|---|
| `id`, `planId`, `position` | `photos.id`, `plan_id`, `position` | 지금 | |
| `blob` | Storage 파일. 위치는 `photos.storage_path` | 칸은 지금, 파일은 #30 | 앱이 긴 쪽 1,600px JPEG로 줄인 것 |
| `createdAt` | `photos.created_at` | #30 | 사진을 보여 주는 순서다 |
| 없음 | `photos.updated_at`, `deleted_at` | 서버는 지금, 앱은 #28 | 지금은 지우면 기기에서 바로 없어진다 |

### 기기 설정 (localStorage)

| 앱 | 서버 | 상태 | 옮길 때 |
|---|---|---|---|
| `bingoring.team` | `profiles.team` | 지금 | 앱에 고친 시각이 없다. 5번의 다섯째 문제 |
| `bingoring.onboarded` | 보내지 않음 | | 기기마다 다르다 |
| `bingoring.hint.check` | 보내지 않음 | | 기기마다 다르다 |

### 서버에만 있는 값

| 서버 | 누가 채우나 |
|---|---|
| `user_id` | 서버가 로그인한 사용자로 채운다 |
| `synced_at` | 서버가 쓴 시각. 「마지막으로 받은 뒤 바뀐 것」을 찾는 데 쓴다 |
| `plans.game_id` | 아직 없음. 5번의 여섯째 문제 |
| `plan_cells.card_id` | 아직 없음. `content/missions.json`에 id가 없어 넣을 값이 없다. 비워 둔다 |

진행률, 빙고 줄, 승패, 승률, 「기록인지 계획인지」는 저장하지 않는다. 앱이 위의 값으로 계산한다.

### 앱에 넣은 JSON

`content/stadiums.json`, `facts.json`, `missions.json`은 테이블이 없다(1번). `content/games.json`은 모양이 비슷한 `games` 테이블이 있지만 둘은 아직 이어져 있지 않다.

## 4. 데이터가 가는 길

```mermaid
flowchart LR
    screen["화면"] -->|"고치기"| device["기기 저장소<br/>메모리 + IndexedDB"]
    device -->|"보여 주기"| screen
    json["앱에 넣은 JSON<br/>구장 정보, 미션, 일정"] --> screen
    device -.->|"올리기 #29, #31"| server["Supabase<br/>테이블 + 사진 파일"]
    server -.->|"바뀐 것만 받기 #29, #31"| device
    job["서버 함수"] -.->|"비밀 키로 쓰기"| server
```

실선은 지금 되는 것, 점선은 앞으로 만들 것이다.

1. 화면은 기기 저장소만 읽고 쓴다. 서버의 답을 기다리지 않는다.
2. 로그인했으면 올리지 않은 변경을 나중에 올린다. `plans`를 먼저 올려야 자식 줄이 들어간다.
3. 서버는 줄마다 `updated_at`을 견줘 더 오래된 수정을 버린다(`apply_sync_rules`). 오류가 아니라 0줄로 답한다. 그때 앱은 서버의 줄을 받아 온다.
4. 로그인하지 않았으면 2와 3이 없다. 데모 1(#23)과 첫 스토어 심사가 이 상태다(hj 결정 2026-12-29, #27).

| 누가 | 무엇을 | 어떻게 막나 |
|---|---|---|
| 앱이 직접 | 자기 계획, 칸, 준비물, 기록, 사진 정보, 프로필 읽기·넣기·고치기 | 로그인과 줄 단위 권한 규칙(RLS) |
| 앱이 직접 | `games` 읽기. 로그인하지 않아도 된다 | 읽기 권한만 있음 |
| 앱이 직접 | 자기 사진 파일 올리기와 받기 | 비공개 저장소와 폴더 규칙(#30) |
| 서버 함수 | `games`에 일정과 결과 쓰기. 출처는 미정 | 비밀 키는 서버에만 |
| 서버 함수 | 계정 삭제. 공개 전에 필요하고 데모에는 없다 | 비밀 키는 서버에만 |

계정을 지울 때는 순서가 있다. Storage에 자기 파일이 남은 사용자는 지울 수 없다([Supabase 문서](https://supabase.com/docs/guides/auth/managing-user-data)). SQL로 파일 목록만 지우면 파일이 남는다([Supabase 문서](https://supabase.com/docs/guides/storage/management/delete-objects)). 그래서 ① Storage API로 파일 지우기 ② 계정 지우기 순서로 한다. 나머지 줄은 함께 지워진다.

사진 하나를 지웠을 때 파일을 앱이 지울지 서버 함수가 지울지는 #30과 #31에서 정한다.

## 5. 코드와 맞지 않는 점

지금 서버가 없어 문제가 되지 않는다. 동기화(#29) 전에 풀어야 한다.

1. **꾸미기와 점수가 고친 시각 하나를 함께 쓴다.** 꾸미기를 `records`에 두면 줄의 `updated_at`이 하나다. 기기 A에서 점수를, B에서 꾸미기를 고치면 나중 것이 줄 전체를 덮는다. 직접 입력한 점수가 사라질 수도 있다. 그런데 #28은 기록과 꾸미기의 고친 시각을 따로 남긴다고 적어 추천과 맞지 않는다. hj가 셋 중에서 정한다.
   - 그대로 둔다. 드문 경우를 받아들인다. 가장 간단하다.
   - `records`에 꾸미기 시각을 하나 더 두고, 칸을 나눠 견주는 트리거를 새로 쓴다.
   - 꾸미기를 계획마다 한 줄인 테이블로 나눈다. 지금의 트리거를 그대로 쓴다. 둘 다 남겨야 한다면 이쪽을 추천한다.
2. **무엇을 고쳐도 `Plan.updatedAt`이 바뀐다.** `updatePlan`이 칸 체크나 점수에도 계획의 시각을 새로 찍는다. 이 값을 그대로 올리면, B에서 칸을 체크한 것이 A에서 먼저 고친 출발지를 덮는다. #28에서 `plans`에 들어갈 값이 바뀔 때만 찍는 시각이 필요하다.
3. **지운 표시가 서버에 가기 전에 없어진다.** `loadStore`는 지운 계획과 그 사진을 다음에 열 때 완전히 없애고, `deletePhoto`는 사진을 바로 없앤다. 서버에 알리지 못하면 다른 기기에서 되살아난다. 또 계획을 지울 때 `updatedAt`이 그대로다. `deletePlan`은 `deletedAt`만 적는다. 다른 기기의 더 이른 수정에도 삭제가 질 수 있다. 되돌리기도 예전 시각으로 저장하므로, 지울 때와 되돌릴 때 모두 새 시각을 찍어야 한다(#28).
4. **준비물 순서를 바꿔도 `Supply.updatedAt`이 그대로다.** 바뀐 `sort_order`가 다른 기기의 수정에 질 수 있다(#28).
5. **응원 팀에 고친 시각이 없다.** `profiles.updated_at`은 꼭 있어야 하는데 앱은 팀만 저장한다. #28의 할 일에도 없다.
6. **`games` 테이블을 채우는 이슈가 없다.** #20은 `content/games.json`을 채운다. JSON에는 id와 더블헤더 번호가 없어 `plans.game_id`에 넣을 값이 없다. 데모까지는 `game_id`를 비우고 `plans`의 시각과 두 팀을 쓴다. 결과를 자동으로 받을 때 날짜, 두 팀, 더블헤더 번호로 잇는다. 하나로 정해지지 않으면 잇지 않는다.
7. **모두 지우기는 기기만 비운다.** `clearAll`은 표시를 남기지 않는다. 로그인한 뒤에도 그대로면 서버에서 다시 받아 되살아난다. 기기만 비울지 서버도 지울지 #29 전에 hj가 정한다.
8. **`synced_at`만 보고 받으면 빠질 수 있다.** 저장이 끝난 때가 아니라 쓴 때의 시각이다. 먼저 쓰고 늦게 끝난 줄은 그 사이에 받아 간 기기가 놓친다. #29에서 조금 겹쳐서 받는다. 같은 줄을 두 번 받아도 결과는 같다.

## 6. 개발용과 운영용 Supabase

브랜치 흐름은 `docs/harness/협업.md` 2번을 따른다. 작업은 `dev`로, 확인한 `dev`는 `main`으로 넣는다.

프로젝트를 둘로 나눈다. 데이터, 계정, 키가 섞이지 않는다. 마이그레이션 파일은 하나를 함께 쓴다. #25는 개발용만 만들고, 운영용은 로그인을 공개하기 전에 만든다.

| | 개발용 | 운영용 |
|---|---|---|
| 앱 | `dev`의 개발 주소, 내 컴퓨터 | `main`의 운영 주소, 스토어 앱 |
| 데이터 | 예시와 시험용 계정(#32) | 실제 사용자. 예시를 넣지 않는다 |
| 앱에 넣는 값 | 개발용 주소와 공개 키 | 운영용 주소와 공개 키 |
| 비밀 키 | 개발용 서버 함수에만 | 운영용 서버 함수에만 |

- 앱에는 공개 키(`sb_publishable_…`)만 넣는다. 비밀 키(`sb_secret_…`)는 권한 규칙을 건너뛰므로 앱, 빌드 설정, 레포에 넣지 않는다. 예전 이름 `anon`, `service_role` 키는 2027년 초에 없어질 예정이라 쓰지 않는다([Supabase 문서](https://supabase.com/docs/guides/api/api-keys)).
- 주소와 공개 키가 없으면 앱은 지금처럼 기기에만 저장한다(#25). 운영용이 생기기 전의 운영 빌드가 이 상태다.
- **확인할 것(#25)**: Cloudflare의 빌드 변수는 Worker마다 정한다. 지금 계획(#15)은 Worker 하나에서 `main`과 `dev`를 함께 빌드한다. 대시보드에서 둘의 값을 나눌 수 있는지는 문서에서 찾지 못했다. 안 되면 빌드가 브랜치 이름(`WORKERS_CI_BRANCH`)을 보고 고르거나 Worker를 둘로 나눈다([Cloudflare 문서](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/)).

### 마이그레이션을 올리는 순서

1. 작업 브랜치에서 새 파일을 더한다. 이름의 시각은 마지막 파일보다 뒤여야 한다. 병합된 파일은 고치지 않는다.
2. `npm run test:db`가 빈 데이터베이스에 처음부터 모두 올리고 권한을 확인한다. CI의 `database`도 같다.
3. 마이그레이션만 담은 PR을 `dev`에 먼저 병합하고 **개발용**에 올린다. 새 칸을 쓰는 앱 코드는 그 뒤의 PR로 병합한다. `supabase db push --dry-run`으로 올릴 파일을 먼저 보고 올린다. 이미 올린 파일은 건너뛴다([Supabase 문서](https://supabase.com/docs/reference/cli/supabase-db-push)).
4. 개발 주소에서 확인한다.
5. `dev`를 `main`에 병합하기 **전에** 같은 파일을 **운영용**에 올린다. 병합하면 새 앱이 바로 배포되기 때문이다. 올리기 전에 백업이 있는지 본다.
6. `main`에 병합해 앱을 배포한다.

- 서버가 늘 앱보다 먼저다. 스토어 앱은 예전 버전이 오래 남으므로, 새 칸은 비어 있어도 되거나 기본값이 있어야 한다. 칸을 없애거나 이름을 바꾸는 것은 쓰는 앱이 없어진 뒤에 한다.
- 대시보드에서 테이블을 직접 고치지 않는다. 파일과 서버가 달라진다.
- 잘못 올렸으면 되돌리지 않고 고치는 파일을 새로 더한다.
- 누가 어떤 권한으로 올릴지는 #25에서 정한다.

### 이슈 순서

| 순서 | 이슈 | 이 문서에서 쓰는 곳 |
|---|---|---|
| 1 | #25 개발용 연결 | 6번 |
| 2 | #26 테이블 보강, #28 기기 저장소 | 3번의 `#26`, 5번 |
| 3 | #27 로그인 | 4번 |
| 4 | #29 동기화, #30 사진 저장소 | 4번, 5번 |
| 5 | #31 사진 동기화 | 4번 |

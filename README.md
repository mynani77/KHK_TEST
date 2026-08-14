# 반응속도 측정 웹앱

파란 화면에서 기다리다가 빨간 화면으로 바뀌는 순간 클릭해서 반응속도(ms)를 측정하는 웹앱입니다.
기록은 닉네임과 함께 Firebase(Firestore)에 저장되고, 결과 화면에서 상위 랭킹을 볼 수 있습니다.

## 동작 방식

1. "시작" 클릭 → 파란 화면(대기)
2. 1~12초 사이 무작위 시간 뒤 빨간 화면으로 전환
3. 빨간 화면에서 클릭 → 반응 시간(ms) 계산, 초록 화면(결과)에 표시
4. 빨간 화면이 되기 전에 클릭하면 실패 처리 후 재시작 가능
5. 결과 화면에서 닉네임 입력 후 저장 → Firestore에 기록 저장, TOP 5 랭킹 갱신

## 코드 구조

- `src/game.js` : 게임 상태 머신 (idle/waiting/ready/result/failed), 랜덤 지연, 반응시간 계산
- `src/main.js` : 화면 렌더링과 이벤트 바인딩
- `src/firebase.js` : Firebase 초기화, `saveScore(nickname, ms)` / `getTop(n)` 두 함수로 저장·조회 로직 분리
- `firestore.rules` : 기록 생성만 허용하고 수정/삭제는 막는 보안 규칙

## Firebase 설정 방법

1. [Firebase 콘솔](https://console.firebase.google.com/)에서 새 프로젝트를 만듭니다.
2. 프로젝트 내 **빌드 > Firestore Database**로 이동해 데이터베이스를 생성합니다 (프로덕션 모드 선택 후, 아래 규칙 배포).
3. Firestore **규칙(Rules)** 탭에서 이 저장소의 `firestore.rules` 내용을 붙여넣고 게시합니다.
4. 프로젝트 설정 > 일반 탭에서 "웹 앱 추가"를 진행하면 아래와 같은 config 값을 받을 수 있습니다.

   ```js
   const firebaseConfig = {
     apiKey: "...",
     authDomain: "...",
     projectId: "...",
     storageBucket: "...",
     messagingSenderId: "...",
     appId: "...",
   };
   ```

5. 로컬 개발 시 `.env.example`을 복사해 `.env`로 만들고 위 값을 채워 넣습니다.

   ```bash
   cp .env.example .env
   ```

6. GitHub Pages 배포(Actions)에서 사용할 수 있도록, 저장소 **Settings > Secrets and variables > Actions**에서 아래 이름으로 시크릿을 등록합니다.

   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`

## 로컬 실행

```bash
npm install
npm run dev
```

## GitHub Pages 배포

`.github/workflows/deploy.yml`이 `main` 브랜치로 push될 때 자동으로 빌드 후 GitHub Pages에 배포합니다.

배포 전 준비할 것:

1. 저장소 **Settings > Pages**에서 Source를 "GitHub Actions"로 설정합니다.
2. 위 "Firebase 설정 방법"의 6번 항목대로 Firebase 관련 Secrets를 등록합니다.
3. 이 브랜치를 `main`에 merge하면 워크플로우가 실행되어 자동 배포됩니다. (저장소의 기본 브랜치가 `main`이 아니라면 `.github/workflows/deploy.yml`의 `branches` 값을 실제 기본 브랜치명으로 수정하세요.)
4. `vite.config.js`의 `base`는 현재 저장소명(`KHK_TEST`, 대소문자 구분됨)에 맞춰 `/KHK_TEST/`로 설정되어 있습니다. 저장소명이 바뀌면 함께 수정해야 합니다.

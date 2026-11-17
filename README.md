# PICKIP App

PICKIP iOS·Android 공용 앱의 독립 프로젝트입니다. React Native, Expo, TypeScript, Expo Router를 사용합니다.

## 실행

Node.js 24 LTS를 사용합니다. `.nvmrc`에 버전을 표시했습니다.

```bash
npm ci
npm start
```

실행 화면에서 iOS 시뮬레이터 또는 Android 에뮬레이터를 선택할 수 있습니다. 실제 기기는 개발 컴퓨터와 같은 네트워크에 연결하고, 설치된 Expo Go가 프로젝트의 Expo SDK 버전과 일치해야 합니다. `npm run check`로 lint와 TypeScript 검사를 실행합니다.

## 구조

```text
src/
  app/       Expo Router 경로와 최상위 설정
  screens/   화면 단위 구성
  shared/    공용 UI·자산·도구
```

기능 구현 시 `src/features/<기능명>` 안에 API, 상태, 화면 조각을 함께 둡니다. `src/app`에는 경로 파일만 두고 화면 내용은 `screens`와 `features`에서 가져옵니다. 아직 없는 기능의 빈 디렉터리는 만들지 않습니다.

앱의 URL scheme은 백엔드의 `pickip://auth/callback`과 맞춘 `pickip`입니다. 현재 첫 화면은 초기 설정 확인용이고, 카카오 로그인과 토큰 저장은 아직 연결하지 않았습니다. `EXPO_PUBLIC_API_BASE_URL` 예시는 `.env.example`에 있으며 실제 기기에서는 `localhost` 대신 개발 컴퓨터의 LAN IP가 필요합니다. 민감한 값은 `EXPO_PUBLIC_` 변수에 넣지 않습니다.

디자인 원본은 `pickip-design`에 있습니다. 현재 로고 PNG는 디자인 시안의 임시 자산이며, 앱 배포 전에 정식 벡터 원본으로 교체해야 합니다.

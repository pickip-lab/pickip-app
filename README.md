# PICKIP App

PICKIP iOS·Android 앱입니다. Expo SDK 58, React Native, TypeScript, Expo Router로 구현합니다. 웹 프로젝트와 별도 저장소로 관리합니다.

## 로컬 실행

Node.js 24 LTS가 필요합니다. `.env.example`을 참고해 `.env`를 만들고 `EXPO_PUBLIC_API_BASE_URL`에 앱이 접근할 수 있는 HTTPS 백엔드 주소를 설정합니다. 로컬 백엔드를 사용할 때는 HTTPS 터널로 노출하고 카카오·플랫폼 callback 주소에도 같은 공개 호스트를 사용합니다. 실제 기기에서 `localhost`는 휴대폰 자신을 가리킵니다. `EXPO_PUBLIC_` 변수에는 비밀키를 넣지 않습니다.

```bash
npm ci
npm start
```

카카오 로그인과 플랫폼 연결의 복귀 주소는 각각 `pickip://auth/callback`, `pickip://platform/callback`입니다. 고정 scheme이 필요한 인증 흐름은 Expo Go 대신 개발 빌드 또는 배포 빌드에서 테스트해야 합니다. 백엔드의 카카오·Slack 등 OAuth 설정과 공개 callback 주소도 필요합니다.

## iOS·Android 개발 빌드

`eas.json`에 개발·iOS 시뮬레이터·미리보기·운영 프로필을 준비했습니다. EAS 프로젝트는 [@fiat_lux_hyeon/pickip-app](https://expo.dev/accounts/fiat_lux_hyeon/projects/pickip-app)에 연결돼 있고, 개발·미리보기·운영 환경의 `EXPO_PUBLIC_API_BASE_URL`은 공개 API 주소로 등록돼 있습니다. 새 개발 환경에서는 Expo 계정으로 로그인합니다.

```bash
npx eas-cli login
npx eas-cli build --profile development --platform android
npx eas-cli build --profile development-simulator --platform ios
npm run start:dev
```

Android 개발 빌드는 에뮬레이터에서 `npx eas-cli build:run --platform android --latest`로 설치합니다. 개발 빌드는 `npm run start:dev`로 실행한 Metro 서버가 필요합니다. 서버 없이 시작 화면과 인증 흐름을 확인하려면 `npx eas-cli build --profile preview --platform android`로 미리보기 빌드를 만들고 설치합니다. iOS 시뮬레이터에는 `development-simulator` 빌드와 Mac의 Xcode가 필요합니다. iOS 실기기에서는 기존 `development` 프로필을 사용하고, Apple 개발자 계정과 기기 등록이 필요할 수 있습니다.

개발 빌드에서 카카오 로그인과 플랫폼 연결의 복귀 주소를 실제로 확인합니다. 배포 전에는 운영 HTTPS API 주소, 카카오·플랫폼 OAuth callback, 앱 서명·스토어 계정, 실기기 검증을 마쳐야 합니다.

## 기능

- 카카오 로그인: PKCE와 일회용 코드를 사용하고, Access Token은 메모리에, Refresh Token은 기기 보안 저장소에 보관합니다.
- 플랫폼 연결: 앱용 인증 URL API를 호출하고, 시스템 인증 브라우저에서 승인한 뒤 연결 목록을 다시 조회합니다.
- 수집 규칙: 연결별 추천 이모지 규칙과 직접 추가·수정·삭제를 지원합니다.
- 보관함: 카테고리·플랫폼 필터, 커서 기반 더 보기, 상세·원본 열기·분류 변경·삭제를 지원합니다.
- 내 정보: 사용자 프로필 조회와 로그아웃을 지원합니다.

## 검사

```bash
npm run check
npm run bundle:ios
npm run bundle:android
```

CI는 위 검사를 PR마다 실행합니다. JavaScript 번들 생성은 네이티브 앱 설치나 실기기 OAuth 검증을 대신하지 않습니다.

## 폴더

`src/app`에는 Expo Router 경로, `src/features`에는 기능별 API와 인증 상태, `src/shared`에는 공통 API·UI·도구, `src/screens`에는 시작 화면을 둡니다. 디자인 원본은 `pickip-design` 저장소에 있습니다.

Android APK 로컬 빌드와 직접 배포는 [배포 문서](docs/android-apk-release.md)에서 관리합니다.

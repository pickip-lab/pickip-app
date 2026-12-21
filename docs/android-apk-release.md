# Android APK 직접 배포

PICKIP Android 앱을 Google Play 등록 없이 배포합니다. 기존 EAS 서명 자격 증명을 재사용하고, Android APK를 Mac에서 로컬 빌드합니다. Expo의 유료 클라우드 빌드나 Google Play 제출을 실행하지 않습니다.

## 빌드

Node.js 24, Java 21, Android SDK·NDK와 기존 Expo 프로젝트 접근 권한이 필요합니다. `android-apk` 프로필은 운영 API 환경, APK 출력, 버전 코드 증가를 사용합니다.

```bash
npm ci
npm run check
npx eas-cli build --platform android --profile android-apk --local --output /private/tmp/pickip-android.apk
```

`--local` 옵션을 반드시 지정합니다. 운영 API 주소는 `EXPO_PUBLIC_API_BASE_URL`이며 프런트엔드 번들에 포함되므로 비밀 값을 넣지 않습니다. 실제 키스토어·비밀번호·서비스 계정 파일은 저장소와 공개 배포 파일에 넣지 않습니다.

## 공개 배포

- 공개 `pickip-lab/pickip-web` 저장소의 GitHub Releases에 APK와 SHA-256 체크섬을 올립니다.
- 앱 소스 저장소를 공개로 전환할 필요는 없습니다. 배포하는 APK에는 사용자 기기에서 실행할 클라이언트 코드가 포함됩니다.
- 릴리스에는 앱 버전, Android 버전 코드, 앱 소스 커밋과 서명 인증서 정보를 기록합니다. 릴리스 태그는 웹 코드의 버전과 구별되는 `android-` 접두어를 사용합니다.
- 파일 다운로드를 확인한 뒤 웹의 Android 다운로드 주소를 해당 릴리스로 연결합니다.

## 설치와 업데이트

사용자는 APK 파일을 내려받아 설치합니다. Android가 설치 출처 허용을 요청하면 사용자가 직접 허용해야 합니다. 이미 설치된 앱을 업데이트하려면 같은 패키지명과 서명 키를 유지해야 합니다.

현재 OTA 업데이트는 구성되어 있지 않습니다. 새 APK를 배포하면 기존 사용자가 새 파일을 내려받아 업데이트해야 합니다. 앱을 제거하지 않고 업데이트할 수 있도록 서명 키와 버전 코드를 관리합니다.

설치 안내에는 앱 버전과 파일 출처를 표시합니다. Google Play에 등록되지 않은 배포를 Play 스토어 출시로 표시하지 않습니다.

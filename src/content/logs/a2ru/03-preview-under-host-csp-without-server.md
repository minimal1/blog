---
title: "Aru 호스트 CSP에 막힌 미리보기를 로컬 서버 없이 실행하려면"
description: "Aru 플러그인 화면 CSP가 Blob iframe을 막아 실패하던 제품 미리보기를, 프로젝트가 소유한 빌드 산출물의 해시 검증과 격리된 srcdoc iframe으로 바꾼 과정."
publishedAt: 2026-12-17T02:20:00+09:00
project: "a2ru"
kind: "build"
tags: ["Aru", "품질검증", "배포"]
draft: false
---

A2RU Studio가 제품 미리보기를 연결할 때 Aru 플러그인 화면의 CSP가 Blob URL iframe을 허용하지 않았다. `studio_apply`는 미리보기를 만들지 못하고 `PREVIEW_UNAVAILABLE`로 끝났다. 제품 UI를 보여주려면 로컬 preview 서버를 띄우거나, 호스트 CSP와 격리 요구를 만족하는 다른 실행 경로를 써야 했다.

## Blob 대신 프로젝트 산출물을 읽었다

Studio는 이제 제품 preview 서버나 HTTP descriptor, runtime.json을 연결에 쓰지 않는다. 제품 Catalog와 실제 컴포넌트, 빌드 산출물은 각 등록 프로젝트가 소유한다. Studio ZIP에는 제품 Catalog나 번들을 복사하지 않는다. Runtime은 빌드를 실행하지 않고 이미 준비된 산출물만 읽는다.

프로젝트의 `.a2ui/project.json`은 preview.bundleManifest로 빌드 manifest의 상대 경로를 가리킨다. 새 빌드 manifest는 formatVersion 1과 capabilities, script와 style 파일의 프로젝트 상대 경로, UTF-8 바이트 수, SHA-256을 기록한다. JavaScript는 외부 import가 없는 단일 ESM 번들이고 이미지와 폰트는 data URL로 번들에 포함하며 CSS는 별도 파일이다. 기존 기본 manifest 경로를 쓰던 프로젝트는 새 공통 패키지로 다시 빌드하면 연결할 수 있다.

Runtime은 파일의 realpath가 등록 프로젝트 안에 있는지 확인하고 바이트 수와 해시를 검증해 연결 단위별로 메모리에 보관한다. 파일 하나는 16 MiB, 전체는 24 MiB까지이며 캐시는 12개 프로젝트와 총 64 MiB로 제한한다. 파일 내용과 절대 경로는 모델 도구 응답에 넣지 않는다. UI도 파일 경로 대신 asset ID와 build ID를 받고, 64Ki 문자 이하 청크로 전달받아 전체 내용을 다시 조립하고 해시를 검증한다.

빌드가 없거나 연결 중 바뀌면 거절한다. 산출물이 변조됐거나 경로가 프로젝트 밖을 가리켜도 연결하지 않는다. 개발용 preview 서버는 로컬 확인용 선택 사항으로 남았고 127.0.0.1, Host 검증, GET allowlist, no-store, CSP를 유지한다. Studio 흐름과 테스트에서는 제품 HTTP 서버를 띄우지 않는다.

## srcdoc iframe은 부모 권한 없이 실행된다

Aru 호스트의 default-src self 정책이 Blob 프레임을 허용하지 않으므로 UI는 sandbox=allow-scripts인 새 srcdoc iframe을 만든다. 부모 origin과 무작위 session ID를 초기화 데이터로 넣고 HTML 문맥에는 base64로 인코딩한 소스만 넣는다. iframe CSP는 nonce가 있는 bootstrap과 module만 실행하고 fetch와 외부 하위 리소스를 차단한다. 이미지와 폰트는 data URL로 허용하고 CSS-in-JS를 위해 inline style은 허용하되 호스트의 상속 CSP도 적용한다.

자식 iframe은 부모 origin과 session ID를 받아 부모 메시지를 검증한다. 부모는 수신한 메시지의 source, opaque origin null, session, project, build, render token을 대조한다. 제품 코드는 부모 DOM과 SDK, storage에 접근하지 못하며 임의 plugin.call이나 호스트 SDK도 받지 않는다. UI는 현재 canvas와 view, build의 script와 style ID만 요청하고 파일 경로를 입력받지 않는다. 15초 동안 READY가 오지 않으면 초기화 실패를 안내한다.

저장이 끝난 revision과 실제 렌더 완료는 구분한다. 프로젝트나 아이데이션을 전환하면 이전 iframe 세션을 무효화한다. 기존 Studio의 canvas, variant, 전용 채팅 binding은 그대로 보존한다.

## 확인한 것

Studio 브라우저 하네스는 실제 compiled UI와 Runtime factory, storage CAS, renderer를 사용하고 SDK 경계만 테스트 호스트의 HTTP 액션으로 대체한다. 제품 preview 서버는 실행하지 않는다. 프로젝트 빌드 산출물의 누락과 변조, 외부 경로, 연결 중 빌드 변경을 거절하는지 검사했다. 청크 재조립과 다른 프로젝트로의 전송 거절도 확인했다. 서버 없이 iframe에서 렌더하고 Mock과 입력 commit을 처리하며 아이데이션과 전용 채팅을 복원하는지도 검사했다. iframe에서 부모에 접근하거나 외부로 fetch하는 시도는 차단됐다. Aru 호스트 CSP를 적용한 회귀 테스트로 렌더러 초기화가 끝나지 않을 때의 시간 초과 안내도 추가했다.

실제 Aru Dev 2026.50.2, macOS arm64에서도 확인했다. 0.3.0-dev.1 개발 빌드를 설치하고 새 Prototype 탭에서 내부 fixture 카탈로그를 연결하자, 예시 선택 없이 만든 새 문서의 srcdoc renderer가 호스트 CSP 아래에서 실행 준비 완료를 보고했다. 실제 설정 모델로 만든 provider 편집 문서를 적용한 뒤 portal Sheet 입력·검증·저장도 호스트 CSP 아래에서 동작했다. 기존 Studio의 key, canvas, variant, 채팅 기록은 삭제하거나 변환하지 않았다.

전체 검사는 타입 검사, Node 테스트 71개, Chrome 브라우저 테스트 11개, React 18.3.1과 19.3.1 독립 설치 배포 검사, 빌드, 공식 플러그인 검사와 패키징을 통과했다.

## 확인하지 못한 것

실제 호스트 수용 검증은 내부 fixture 카탈로그를 사용한 로컬 검증이다. 실제 사내 제품 전체 Catalog나 공개 Registry의 운영 배포, 원격 private Registry 인증, 웹 운영 ModelPort, public 게시, 실제 제품 업무 API는 이 검증에 포함하지 않았다. 브라우저 하네스가 SDK 경계를 대체하므로 실제 앱에서 확인한 흐름을 모든 제품이나 전체 SDK 동작으로 확대하지 않는다.

iframe은 설계상 부모 DOM, SDK, storage, 외부 네트워크에 접근할 수 없다. 제품 코드가 그런 기능을 사용해야 한다면 호스트가 별도 계약으로 연결해야 한다. 실제 앱의 native file picker를 통한 import는 자동화 connector가 대화상자 상태를 읽지 못해 취소했고, 문서 왕복은 초안 복원과 같은 해시 재내보내기로 확인했다. [첫 기록](/blog/projects/a2ru/logs/01-missing-authoring-assets-in-installed-aru/)에서 실제 앱의 iframe과 CSP를 아직 확인하지 못했다고 남긴 부분은 이 검증으로 이어졌다. 다만 실제 Aru 호스트에서의 확인 범위는 내부 fixture에 머문다.

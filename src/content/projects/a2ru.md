---
title: "A2RU Studio"
summary: "제품의 A2UI 카탈로그 준비부터 실제 UI 컴포넌트 기반 화면 아이데이션과 문서로 재실행하는 프로토타입까지 잇는 Aru 플러그인"
status: "building"
startedAt: 2026-12-15
updatedAt: 2026-12-17
order: 7
milestones:
  - label: "A2UI 계약과 공통 렌더러·카탈로그 CLI 구현"
    state: "done"
  - label: "Studio 플러그인과 제작 스킬 통합 배포"
    state: "done"
  - label: "실제 제품 Catalog 연결과 Aru 실행 흐름 검증"
    state: "current"
  - label: "공개 Registry와 팀별 카탈로그 운영"
    state: "upcoming"
---

A2RU Studio는 제품의 A2UI 카탈로그 준비부터 실제 UI 컴포넌트로 만든 화면 아이데이션과 문서로 다시 실행하는 프로토타입까지 이어 주는 Aru 플러그인이다. 제품은 자기 저장소에 `ui`·`ui-block`과 카탈로그, 컴포넌트 연결표, 테마와 빌드 산출물을 둔다. 공통 도구는 A2UI 계약 검증, React 렌더러, 카탈로그 생성·검사와 release 제작 CLI를 맡는다. 플러그인은 등록한 프로젝트를 고르고, 동봉한 `create-a2ui-catalog` 스킬로 카탈로그 제작을 준비한 뒤, A2UI 1.0과 A2RU의 State·Scope·Behavior·Capability 계약으로 화면과 동작을 만들고 비교·저장·복원·내보낸다. 기존 Studio의 canvas, variant, 채팅 기록은 유지하고 별도 Prototype 탭과 도구를 함께 제공한다.

2026년 12월 16일 현재 0.3.0-dev.1 개발 빌드다. 카탈로그 release와 로컬 Registry, 대화·실행 이력을 제외한 compact 프로토타입 문서, 컴파일러와 실행기, transient 편집 세션, 웹 클라이언트를 추가했다. Aru Dev 2026.50.2의 macOS arm64에서 개발 빌드를 설치해 내부 fixture 카탈로그로 Registry 연결, 예시 화면 없는 빈 문서 시작, 호스트 CSP 아래 srcdoc 미리보기, 실제 설정 모델의 문서 생성·적용, portal Sheet 입력·검증·메모리 저장, 초안 복원과 내보내기를 확인했다. Node 테스트 71개, Chrome 브라우저 테스트 11개, React 18.3.1·19.3.1 독립 설치 배포 검사, 타입 검사와 빌드, 공식 플러그인 검사도 통과했다.

아직 실제 사내 `ui`·`ui-block` 소스 전체를 연결한 카탈로그나 AI Gateway 제품 업무 API를 검증하지 못했다. 공개 Catalog Registry 운영과 조직 인증, 웹 운영 ModelPort와 Provider 인증도 구현하지 않았다. 타입 검사기와 카탈로그 선택 UI의 한계, 제품 모듈 내부 상태 직렬화 미지원, upstream Zod advisory 같은 남은 작업은 별도로 정리했다.

개발 기록은 [테스트는 통과했는데 설치한 Aru에서만 제작 도구를 찾지 못했다](/blog/projects/a2ru/logs/01-missing-authoring-assets-in-installed-aru/), [예시 화면 없이 모델이 빈 문서에서 동작을 만들게 하려면](/blog/projects/a2ru/logs/02-model-builds-from-empty-document/), [Aru 호스트 CSP에 막힌 미리보기를 로컬 서버 없이 실행하려면](/blog/projects/a2ru/logs/03-preview-under-host-csp-without-server/)에 있다.

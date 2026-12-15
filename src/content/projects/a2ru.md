---
title: "A2RU Studio"
summary: "제품의 A2UI 카탈로그 준비부터 실제 UI 컴포넌트 기반 화면 아이데이션까지 잇는 Aru 플러그인"
status: "building"
startedAt: 2026-12-15
updatedAt: 2026-12-15
order: 7
milestones:
  - label: "A2UI 계약과 공통 렌더러·카탈로그 CLI 구현"
    state: "done"
  - label: "Studio 플러그인과 제작 스킬 통합 배포"
    state: "done"
  - label: "실제 제품 UI와 Aru 앱 흐름 검증"
    state: "current"
  - label: "팀별 제품 카탈로그 적용과 운영"
    state: "upcoming"
---

A2RU Studio는 제품의 A2UI 카탈로그 준비부터 실제 UI 컴포넌트로 만든 화면 아이데이션까지 이어 주는 Aru 플러그인이다. 제품은 자기 저장소에 `ui`·`ui-block`과 카탈로그, 컴포넌트 연결표, 테마와 미리보기 환경을 둔다. 공통 도구는 A2UI 계약 검증, React 렌더러, 카탈로그 생성·검사 CLI, Studio 플러그인을 맡는다. 플러그인은 등록한 프로젝트를 고르고, 동봉한 `create-a2ui-catalog` 스킬로 카탈로그 제작을 준비한 뒤, A2UI 1.0의 정해진 범위에서 화면을 만들고 비교·저장·복원·내보낸다.

2026년 12월 15일 현재 버전은 0.2.1이다. Aru Dev 2026.50.2의 macOS arm64에서 공식 CLI로 설치해 Runtime 활성화와 제작 자산 로딩까지 확인했다. 검증은 `examples/console`의 샘플 컴포넌트와 테스트 하네스에 머물러 있다. 실제 사내 `ui`·`ui-block` 소스 적용과 실제 Aru의 iframe/CSP, 네이티브 패널 채팅, 모델이 제작 스킬을 끝까지 수행하는 흐름은 아직 확인하지 않았다.

[첫 기록](/blog/projects/a2ru/logs/01-missing-authoring-assets-in-installed-aru/)에서는 0.2.0을 설치했을 때 제작 자산을 찾지 못한 원인과 배포 테스트를 실제 Runtime 사본 구조에 맞춘 과정을 다룬다.

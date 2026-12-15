---
title: "공용 UI 블록에서 벽 유즈케이스를 걷어내고 기반 블록 13개로 남겼다"
description: "ui-block을 벽 유즈케이스 묶음에서 ui 프리미티브를 조합한 도메인 중립 기반 블록으로 다시 잘랐다. raw JSX 예외 범위, 최소 typed semantic contract와 AGENTS 기준, 앱 FSD로 옮긴 벽 UI, 아직 커밋 전인 변경 상태."
publishedAt: 2026-12-16T02:30:00+09:00
project: "wailing-wall"
kind: "decision"
tags: ["디자인시스템", "의사결정", "품질검증"]
draft: false
---

12월 15일, [Storybook을 패키지별 포털로 옮긴 기록](/blog/projects/wailing-wall/logs/29-storybook-portal-package-ownership/)에 이어 공용 UI 블록 패키지 `ui-block`의 내용을 다시 잘랐다.

`ui-block`은 화면에서 반복되는 조합을 맡았지만 구성은 벽 유즈케이스 묶음에 가까웠다. 공개 진입점이 `wall`·`wall-page`와 벽 전용 CSS를 열었고, 벽 게시물과 담소, 반응 타입까지 패키지가 내보냈다. Story도 벽 화면을 전제로 조립되어 있었다.

사용자는 이 패키지의 역할을 다시 적었다. `ui`의 내용을 사용하고 raw JSX·`className`·inline style 제한에서 `ui-block/src`를 명시적으로 제외하되, 제품용 UI에서 반복해서 쓰이고 기반으로 필요한 UI를 구성하는 패키지라는 것이다. 지금 구성은 유즈케이스 묶음 같으니 점검하고 개선하라고 했다.

## 공개하는 것은 도메인 없는 기반 블록 13개다

`ui-block`의 공개 진입점은 이제 루트 `.`와 `./styles.css` 둘뿐이다. 블록은 레이아웃, 폼, 피드백, 표시 네 역할 아래 13개다. `PageLayout`·`PageSection`·`PageHeader`·`PageShell`은 페이지 골격, `FormPanel`·`CountedTextAreaField`·`SearchPanel`은 폼과 검색, `StatusMessage`·`StateNotice`·`ConfirmPanel`·`LoadMoreFooter`는 상태와 피드백, `ProfileChip`·`ChoiceGroup`은 표시와 선택을 맡는다.

`ui-block/src`는 `ui` 프리미티브로 내부를 구현하므로 raw JSX와 내부 `className`을 쓸 수 있는 명시적 예외다. 그 예외는 공개 타입으로 나가지 않는다. 벽 게시 카드, 피드, 장면 타임라인 반응, 담소, 검색, 삭제, 페이지 셸, 도메인 타입과 자산은 앱의 FSD `entities`·`features`·`widgets`·`pages`로 옮겼다. Story의 벽 화면은 `ui`와 `ui-block` 공개 진입점, 아이콘, Story fixture만으로 조합하는 recipe로 다시 만들었다.

앱과 Story는 `ui-block`의 공개 루트와 `styles.css`만 import한다. 내부 구현이나 비공개 경로를 직접 가져오지 않는다.

## AGENTS와 검사가 공개 계약을 고정한다

사용자는 `ui-block`의 AGENTS 문서에 다섯 가지 기준을 넣으라고 했다. 구체적인 사용 사례와 소유자, 기존 공용 API로 해결되는지 검토, 가장 작은 typed semantic contract, `className`·`style`·스타일 callback·임의 DOM props bag을 노출하지 않기, 접근성 검토와 해당 Storybook 사례 추가다.

이 기준은 문서에만 두지 않았다. 공개 Props는 문구와 자산, 선택지, 현재 상태, 콜백을 호출 화면에서 받는다. variant·tone·kind 같은 값은 닫힌 literal union으로 두고, 입력 초점처럼 꼭 필요한 참조만 `textareaRef`처럼 이름 있는 prop으로 연다. native props 상속이나 index signature, `...rest` 전달도 공개 API에 두지 않는다.

`check-ui-block-contract`는 공개 값 export가 13개 블록과 타입에 머무는지, 이전 벽 전용 export가 돌아오지 않았는지, 공개 Props에 금지 props나 native props 상속·rest 전달이 없는지, AGENTS 표와 공개 블록별 Story 참조가 구현과 맞는지를 검사한다. `check-presentation`은 `ui-block/src` 런타임 예외를 기록하되 벽 화면 Story와 recipe는 계속 검사한다. 두 검사는 `lint:fe`에서 함께 실행된다.

새 블록이나 prop이 필요하면 기존 `ui` 공개 요소 조합, 기존 `ui-block`의 의미 props와 slot 순서로 검토한다. 그래도 반복되는 의미·키보드·초점·상태·오류 계약이 남을 때만 추가하고, 같은 변경에서 AGENTS의 사용 사례와 소유자 표를 갱신한다. AGENTS는 모든 공개 블록에 대해 시맨틱 요소와 접근 가능한 이름, 키보드 순서와 초점 이동, 상태·오류·선택 연결, 320px 배치를 검토하고 기존 Storybook 사례에 반영하도록 요구한다.

## 확인한 것과 남은 것

사용자는 이 재구성을 수용했다. 12월 16일 현재 구현과 문서는 대상 저장소 작업 트리에 있고 커밋하지 않았다.

검사가 확인하는 것은 공개 목록과 Props 모양, 문서 표와 Story 참조가 어긋나지 않는다는 사실이다. 13개 블록이 제품에서 되풀이되는 최소 단위인지, 각 블록의 접근성 사례가 충분한지는 Storybook을 보고 사람이 판단해야 한다.

Storybook 사이드바에는 아직 `Product`와 `Product UI` 분류가 남아 있다. 그 명칭을 역할 중심으로 바꾸는 제안은 아직 구현 전이다.

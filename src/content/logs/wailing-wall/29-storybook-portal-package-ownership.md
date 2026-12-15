---
title: "스토리를 패키지로 돌려보내고 Storybook은 포털만 남겼다"
description: "12월 15일 spec-studio 앱을 없애고 storybook-portal을 유일한 Storybook 호스트로 세웠다. ui·ui-block이 Story와 fixture·recipe를 소유하고 포털은 첫 대문과 브라우저 검사만 맡게 바꾼 경계, UI Foundations 평탄화, 그리고 아직 제안 단계인 Product/Product UI 분류 개편."
publishedAt: 2026-12-16T02:20:00+09:00
project: "wailing-wall"
kind: "decision"
tags: ["Storybook", "디자인시스템", "의사결정"]
draft: false
---

12월 15일, 통곡의 벽의 Storybook은 `spec-studio` 앱 안에 있었다. [OpenSpec 기준선을 세울 때](/blog/projects/wailing-wall/logs/26-openspec-baseline/)도 Spec Studio 앱은 Story와 fixture, 검토 시나리오, 브라우저 회귀 검사가 있어 Storybook 미리보기 앱으로 남겼다. 그 뒤 [공용 UI를 `ui`와 `ui-block` 패키지로 나눴지만](/blog/projects/wailing-wall/logs/27-presentation-boundary-lint/), Story가 사는 곳은 그대로였다. 패키지 분리와 Story 소유가 다른 문제로 남아 있었다.

사용자는 Storybook 첫 화면에 각 Story 모음으로 바로 갈 수 있는 대문을 두자고 요청했다. 이어서 구성을 손보자고 했다. `spec-studio`는 없어지고 Story는 `ui`와 `ui-block`으로 정리되는 편이 맞다는 것이었다. 사용자는 결과를 수용한 뒤 Storybook 포털 변경을 먼저, Spec Studio 앱 제거 변경을 다음으로 보관 처리하라고 했다.

## Storybook은 모으기만 한다

새 Storybook 호스트는 `storybook-portal`이다. 이 앱은 Storybook 설정과 정적 자산, 첫 대문 Story, 브라우저 검사 다섯 묶음만 소유한다. 제품 Story와 fixture, 벽 화면 recipe는 각 패키지의 `src/stories`에 둔다. `ui`는 토큰과 설계 가이드, 공용 요소, 브랜드 아이콘 Story를 갖고 `ui-block`은 페이지·폼·피드백·표시 기반 블록과 벽 조합 Story를 갖는다.

포털은 `Portal/Home` 대문 Story로 열린다. 첫 화면에는 `UI`와 `UI Block` 모음으로 가는 링크와 자주 여는 흐름·설계 문서 바로 가기가 있다. 패키지 디렉터리 아래에 Story를 추가하면 포털 설정을 고치지 않아도 같은 사이드바에 나타난다.

`spec-studio` 앱은 저장소에서 사라졌다. 그 안에 있던 과거 Spec Studio 문서와 변경 이력, QA 캡처, 검토 시나리오, 검토 입력 스크립트는 내용을 바꾸지 않고 `archive/spec-studio`로 옮겼다. Story와 브라우저 검사는 각각 패키지와 포털로 이동했다.

## UI의 Foundations를 평탄하게 바꿨다

사용자는 `ui` 내부 구조에 두 가지를 요청했다. 브랜드 아이콘 Story를 `ui`에 포함하고, `Foundations` 아래에 '설계 가이드'와 '통곡의 벽' 항목이 중간 그룹 없이 바로 오게 하라는 것이었다.

브랜드 아이콘 Story와 fixture는 `ui`로 옮겼다. 빌드한 Storybook에서 `UI/Foundations` 아래에는 설계 원칙과 토큰, 워크북의 조작·상태, 플러그인 아이콘, 사이드바 탭 아이콘이 같은 층으로 놓인다. 기존 Story ID와 URL은 이 이동에서 유지했다.

이날 확인한 빌드 인덱스는 44개 Story를 한 사이드바에 모은다. 포털 대문 1개, `UI` 15개, `UI Block` 28개다. 포털이 소유한 Story는 대문 하나뿐이다.

## 사이드바에는 아직 Product가 남아 있다

사용자가 Storybook을 열어 보고 지적했다. UI Block 분류가 아직 `Product`와 `Product UI`이고 Story ID도 `product-*`와 `product-ui-*`라는 것이었다. 패키지에서는 벽 유즈케이스를 걷어냈는데 Storybook의 분류와 주소는 이전 벽 전용 구성을 가리키고 있었다.

그래서 역할 중심 분류 제안을 만들었다. `UI Block`을 `Overview` 1개, `Blocks` 10개, `Patterns` 3개, `Recipes` 14개로 나눈다. Story 소스는 역할 디렉터리로 옮기고 UI Block Story ID는 `ui-block-*`로 통일한다. 전체 44개 Story와 export 이름, 표시 이름, 기존 브라우저 검사 수, 320px과 axe 조건은 유지한다. 대신 기존 Story URL 호환은 포기하고 별칭을 두지 않는다.

이 제안은 아직 구현 전이다. 저장소에는 기존 Story 경로와 `product-ui`라는 이름의 검사 파일이 남아 있고, 빌드한 Storybook도 이전 분류를 보여 준다. 12월 16일 현재 이 Storybook 전환과 공용 UI 재구성은 대상 저장소 작업 트리에만 있고 커밋되지 않았다.

Storybook이 모으는 `ui-block` 자체를 도메인 없는 기반 블록으로 다시 자른 과정은 [다음 기록](/blog/projects/wailing-wall/logs/30-ui-block-foundational-blocks/)에 있다.

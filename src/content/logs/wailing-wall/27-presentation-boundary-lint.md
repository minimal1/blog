---
title: "패키지를 나눈 뒤에도 AI가 공용 UI를 우회하지 못하게 린트를 세웠다"
description: "ui·ui-block 패키지 분리 뒤에도 앱에 남은 원시 태그 19개·className 14곳, 제품 Story에 남은 71개·34곳을 AST 린트로 막고 코어 프리미티브와 벽 경험 블록으로 옮긴 기록. oxlint의 닫힌 태그 목록 대신 소문자 태그 전체를 잡는 검사기를 만든 이유와, 13단계 회귀 게이트 뒤에도 효과를 측정하지 못한 한계."
publishedAt: 2026-12-12T02:40:00+09:00
project: "wailing-wall"
kind: "decision"
tags: ["AI에이전트", "품질검증", "디자인시스템"]
draft: false
---

12월 10일, 공용 UI 패키지를 `design-system`·`product-ui`에서 `ui`·`ui-block`으로 나눴다. 이름과 소유 범위를 바꾸고, 앱과 Storybook이 공개 진입점만 import하도록 의존 규칙을 걸었다. 그런데 분리가 끝난 뒤에도 앱에는 원시 HTML 태그 19개와 `className` 14곳이, 제품 Story에는 원시 태그 71개와 `className` 34곳이 남아 있었다.

## 패키지 경계는 코드의 위치를 정할 뿐이다

패키지를 나누면 코드가 어디에 있는지는 정해진다. 앱이 `ui`를 직접 import하는지, `ui-block`을 거치는지도 검사할 수 있다. 하지만 앱이 `ui`를 import한 채 `<div className="...">`를 직접 쓰는 것은 막지 못한다. 패키지 경계와 프레젠테이션 경계는 다른 문제였다.

기존 린트도 이 우회를 잡지 못했다. oxlint는 이미 쓰고 있었지만 원시 태그와 `className`, 로컬 CSS import를 막지 못했고, `check-contract`는 FSD의 계층과 slice, 파일명 같은 구조를 검사했다. [탭이 앱이 되면서 붙인 구조 검사](/blog/projects/wailing-wall/logs/12-frontend-harness/)도 코드의 위치를 고정한 것이지, 코드 안의 마크업을 제한한 것은 아니었다.

프런트엔드 하네스는 AI가 반복해서 같은 품질로 변경하도록 만든 실행 기준이다. 그 기준에 프레젠테이션 경계를 넣으려면, 패키지를 나눈 것과 별개로 마크업 자체를 검사해야 했다.

## Branded UI보다 사용 강제를 먼저 했다

Branded UI 연동은 이번 비목표로 두었다. 대신 Branded UI를 얹기 전에 "프레젠테이션은 `ui`·`ui-block`만 소유한다"를 편집 시점에 기계적으로 강제하기로 했다. 공용 요소를 쓰게 만드는 규칙이 먼저였다.

금지 규칙만으로는 그 자리에 무엇을 써야 하는지 정해지지 않는다. [effect를 금지할 때 대체 패턴 목록을 함께 둔 판단](/blog/projects/wailing-wall/logs/15-declarative-patterns/)과 같다. 그래서 검사기와 함께 코어 패키지에 대체 요소를 추가했다. `ui`에는 `Box`·`Text`·`Heading`·`List`·`ListItem`·`Link` 프리미티브를 넣었다. 공개 타입에는 `className`과 `style`을 넣지 않고, `as`·variant·토큰 props 같은 정해진 값만 열었다. `ui-block`에는 상태 알림·피드·삭제 확인·노트·페이지 본문을 담당하는 벽 경험 블록을 넣었다.

대체 요소가 있어도 기존 DOM 계약을 깨면 안 됐다. `experience-*` 클래스, Story ID, 화면 문구, CSS 토큰 값은 그대로 유지했다. 블록이 기존 마크업과 클래스를 내부에 품고, 앱과 Story는 블록의 props만 쓰게 했다.

## oxlint의 태그 목록 대신 AST 검사기를 만들었다

검사기는 `oxc-parser`로 TS/JSX AST를 순회하는 `check-presentation`으로 만들었다. 규칙 코드는 네 개다. 소문자 JSX 태그는 `RAW_ELEMENT_FORBIDDEN`, `className`은 `CLASSNAME_FORBIDDEN`, `style`은 `INLINE_STYLE_FORBIDDEN`, 상대 경로 `.css` import는 `STYLE_IMPORT_FORBIDDEN`으로 잡는다. `React.createElement('div', { className })`처럼 JSX를 우회한 호출도 같은 규칙으로 검사한다.

oxlint의 `react/forbid-elements`를 쓰는 방법도 있었다. 다만 이 규칙은 금지할 태그를 닫힌 배열로 나열해야 해서 새 HTML 태그가 목록에서 빠질 수 있다. `className` 금지를 모든 컴포넌트에 적용하는 조합도 설정이 복잡해진다. AST 검사기는 소문자 태그 전체를 한 규칙으로 잡고, fixture로 위반과 통과의 경계를 증명할 수 있었다.

검사 대상은 앱 소스와 제품 Story 네 묶음이다. 페이지, 제품 UI, 벽 흐름, 벽 연결 Story가 여기에 들어간다. 코어 패키지와 디자인 사용법을 문서화하는 Story는 예외로 뒀다. 코어는 내부 구현에 원시 태그와 `className`을 계속 써야 하고, 디자인 문서 Story는 토큰과 요소 사용법을 원시 HTML로 보여 주는 화면이기 때문이다. 코어 패키지의 공개 CSS import도 허용했다.

## 린트 순서와 회귀 게이트에 연결했다

`lint:fe`는 oxlint, `check-contract`, `check-presentation`, `oxfmt` 순서로 바뀌었다. 린트를 돌릴 때마다 프레젠테이션 경계를 확인하고, `check:full`의 fixture 테스트가 위반·통과·예외 경계를 다시 증명한다. 앱과 제품 Story를 코어 요소로 옮긴 뒤 검사 결과는 0건이었다.

[13단계 회귀 게이트](/blog/projects/wailing-wall/logs/18-regression-gate/)도 끝까지 돌았다. Storybook 빌드와 브라우저 검사, 서버·플러그인 테스트, 실제 서버와 빌드한 탭의 통합, 패키징까지 순서대로 통과했다. 이 검사가 확인한 것은 기존 흐름이 그대로라는 사실이다. `experience-*` 클래스가 블록 안에서 같은 모습으로 렌더링되는지도 여기서 걸러졌다.

## 남은 것

이 린트가 AI 산출물의 품질을 장기적으로 얼마나 올리는지는 측정하지 않았다. 위반 0건은 규칙을 지켰다는 뜻이지, 화면이 좋아졌다는 뜻은 아니다. 디자인 문서 Story와 코어 패키지는 계속 예외이므로 원시 HTML과 `className`이 저장소 전체에서 사라진 것도 아니다. 예외 경로가 제품 코드로 번지지 않는지는 fixture와 리뷰가 계속 확인해야 한다.

패키지 Story를 한 사이드바에서 모으는 Storybook 포털은 제안과 24개 작업 목록만 작성했고, 승인 전이라 구현하지 않았다.

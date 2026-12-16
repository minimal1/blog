---
title: "UI Block Storybook 분류를 역할 중심으로 바꾸고 기존 Story URL을 버렸다"
description: "UI Block의 Storybook 분류와 Story ID를 Overview·Blocks·Patterns·Recipes와 ui-block-*로 통일했다. Story 44개와 화면·접근성 검사는 유지하면서 이전 분류가 다시 들어오지 않게 정적 계약과 빌드 인덱스 검사를 둔 기록."
publishedAt: 2026-12-17T01:50:00+09:00
project: "wailing-wall"
kind: "decision"
tags: ["Storybook", "디자인시스템", "품질검증"]
draft: false
---

앞서 [Storybook을 패키지별 포털로 옮긴 기록](/blog/projects/wailing-wall/logs/29-storybook-portal-package-ownership/)에서 UI Block의 `Product`·`Product UI` 분류 개편을 제안 단계로 남겼고, [ui-block을 도메인 중립 기반 블록으로 다시 자른 기록](/blog/projects/wailing-wall/logs/30-ui-block-foundational-blocks/)에서 패키지 안의 벽 유즈케이스를 걷어냈다. 그 뒤 Storybook을 열어 보니 UI Block 아래 사이드바에는 여전히 `Product`와 `Product UI`가 있었고 Story ID와 주소도 `product-*`, `product-ui-*`를 쓰고 있었다.

## 분류만 바꾸면 주소에 이전 이름이 남는다

사용자가 이전 표기가 남은 것을 지적했고, 역할 중심 분류안을 승인했다. 패키지 개요 하나와 개별 블록 사례, 반복해 쓰는 화면 조합, 전체 흐름과 연결 상태를 각각 `Overview`·`Blocks`·`Patterns`·`Recipes`로 묶는 안이었다. UI Block Story 28개는 `Overview` 1개, `Blocks` 10개, `Patterns` 3개, `Recipes` 14개로 나뉜다.

처음에는 제목과 사이드바 이름만 바꾸고 기존 Story ID를 유지하는 방법을 검토했다. 주소에 `product-ui-*`가 남아 분류 정리의 목적을 달성하지 못했다. 별칭 Story를 추가해 이전 주소를 살리는 방법은 전체 44개 Story와 UI Block 28개라는 구성 계약을 깨뜨린다. 정적 Storybook에서는 별칭 없이 ID를 바꾸면 이전 URL이 같은 화면을 열지 못한다. 그래서 분류와 주소를 함께 바꾸고 기존 Story URL 호환을 포기했다.

## Story는 역할 디렉터리로 옮기고 ID는 ui-block으로 통일했다

Story 파일은 `stories/blocks`, `stories/patterns`, `stories/recipes` 역할 디렉터리로 옮겼다. 전체 흐름과 연결 상태 Story만 쓰는 페이지 시안은 `stories/recipes/pages`에 모았다. 여러 역할이 공유하는 fixture와 조합 helper는 기존 자리에 둔다.

각 Story의 `meta.title`과 `meta.id`도 바꿨다. `Overview`는 `ui-block-overview`, `Blocks`는 `ui-block-blocks-*`, `Patterns`는 `ui-block-patterns*`, `Recipes`는 `ui-block-recipes-*`를 쓴다. 같은 역할의 파일 여러 개가 같은 제목을 쓰고 `meta.id`만 다르게 두어 Storybook에서 한 분류로 묶는다.

포털 첫 대문과 UI Block 개요의 링크, Storybook 정렬 순서, 문서의 Story 링크를 새 ID로 갱신했다. `Patterns` Story만 검사하던 브라우저 검사 파일 이름도 `patterns.test.mjs`로 바꿨다. Story 개수, export 이름, 표시 이름, 화면 동작, 320px과 axe 검사 조건, 브라우저 검사 수 8·3·10·9·12는 그대로 유지했다.

## 이전 분류가 다시 들어오지 않게 두 곳에서 검사한다

Storybook 설정만 고치면 다음 Story가 이전 제목이나 ID를 다시 들여올 수 있다. 그래서 정적 계약 검사와 빌드 인덱스 검사를 함께 두었다.

`check-ui-block-contract`는 `packages/ui-block/src/stories`의 Story 파일을 읽어 역할 디렉터리와 메타데이터를 검사한다. 루트에는 `overview.stories.tsx`만 허용하고, `blocks`에는 `Blocks`와 `ui-block-blocks-*`, `patterns`에는 `Patterns`와 `ui-block-patterns*`, `recipes`에는 `Recipes`와 `ui-block-recipes-*`를 요구한다. 허용 밖 경로, 잘못된 제목, 이전 `Product`·`Product UI` 제목, 잘못된 ID, 이전 `product-*` ID, 중복 `meta.id`는 실패한다. 정확한 파일 목록은 하드코딩하지 않아 같은 역할 디렉터리에 새 Story를 추가하면 규칙을 지키는 한 통과한다.

빌드 인덱스 검사는 Storybook을 실제로 빌드한 뒤 `index.json`을 대조한다. 공용 검사 함수를 포털 브라우저 검사 다섯 곳의 준비 단계에 넣어 전체 44개, UI Block 28개, 역할별 1·10·3·14, 허용된 제목 네 개, 모든 UI Block ID의 `ui-block-` 접두사, 이전 제목과 ID 부재, 중복 ID를 확인한다. 포털 Home 검사에서는 두 Recipes 바로 가기 링크가 새 ID를 가리키고 이전 ID가 화면에 없는지도 본다.

## 확인한 것과 남은 것

Storybook 빌드 인덱스는 UI Block 28개를 `Overview` 1개, `Blocks` 10개, `Patterns` 3개, `Recipes` 14개로 분류했다. 정적 계약 검사와 다섯 브라우저 검사는 기존 문구·흐름·접근성 조건을 유지한 채 통과했다. 정적 검사 통과는 분류 이름과 ID가 계약에 맞는다는 뜻이며, Storybook을 보는 사람이 각 분류가 이해하기 쉬운지는 따로 판단해야 한다.

이전 `product-*` Story URL은 더 이상 동작하지 않는다. 이 글을 쓰는 시점에 이 변경은 대상 저장소 작업 트리에만 있고 커밋되지 않았다.

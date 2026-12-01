---
title: "QA가 통과한 경로와 내가 쓰는 경로가 달랐다"
description: "Kernel 메서드에서는 동작하던 current --prose가 CLI 허용 목록 누락으로 실패한 이유와, CLI 실행 경로 회귀를 추가한 기록."
publishedAt: 2026-12-01T16:11:39+09:00
project: "spec-studio"
kind: "retrospective"
tags: ["품질검증"]
draft: false
---

[요구사항 문장 규율과 현행 산문 문서](/blog/projects/spec-studio/logs/12-one-sentence-requirements/)를 만들면서 `current --prose <capability>`로 확정된 스펙 문서를 읽게 했다. Kernel에는 `currentSpecProse` 메서드가 있었고 CLI 도움말에도 옵션이 적혀 있었다. 그런데 실제로 명령을 치면 `알 수 없는 옵션: --prose`로 실패했다.

원인은 CLI의 플래그 허용 목록에 `prose`가 빠진 것이었다. 기능을 만든 변경의 QA는 완료 기준을 Kernel 메서드 경로로 확인했다. CLI 실행 경로는 시험하지 않았다. 같은 기능을 두 경로로 제공하면, 한 경로의 통과가 다른 경로의 통과를 뜻하지 않는다.

허용 목록에 `prose`를 추가하고 CLI 실행 경로의 회귀 테스트를 넣었다. 격리 저장소에서 finalize한 뒤 CLI 테스트에서 `main(['current', '--prose', 'PROSE_FIX'])`를 호출해 본문과 지문, 경로가 반환되는지 확인한다. 알 수 없는 기능은 조회 오류로, 등록되지 않은 플래그는 옵션 오류로 거부되는지도 함께 본다. 실제 확정 저장소에서 `current --prose DOCUMENT_QUALITY_CONTRACT`를 실행해 `b893908e…` 지문과 본문이 돌아오는 것도 확인했다.

이 버그는 고치기 쉬웠다. 남는 문제는 검증이 어디를 봤는지다. Kernel 메서드가 정상이라는 사실은 CLI가 정상이라는 사실을 대신하지 않는다. 사용자가 실제로 치는 입구를 한 번은 실행해 봐야 했다.

이번에 추가한 회귀는 `current --prose`의 실행 경로만 다룬다. 다른 명령의 CLI 경로를 모두 같은 방식으로 확인한 것은 아니다. 다음에 CLI 명령을 추가할 때도 Kernel 테스트와 별도로 실제 명령 실행을 남겨야 한다. QA 통과는 그 QA가 지나간 경로만큼만 유효하다.

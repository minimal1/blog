---
title: "변경 건 두 개를 동시에 진행해도 서로 막지 않게 만든 방법"
description: "단일 workflow.json과 전역 출발 기준 검사가 병렬 변경을 막던 지점을 상태 분할과 영향 범위 검사로 좁힌 과정."
publishedAt: 2026-12-01T16:11:39+09:00
project: "spec-studio"
kind: "build"
tags: ["의사결정", "품질검증"]
draft: false
---

변경 건을 여러 개 동시에 진행하려면 코드 충돌만 피하면 된다고 생각했다. 실제로는 코드와 무관한 곳에서 먼저 막혔다. 모든 변경 건의 상태가 하나의 `workflow.json`에 있어서, 병렬 브랜치가 merge할 때마다 JSON 텍스트가 충돌했다.

두 번째는 출발 기준 검사였다. 변경 건의 base와 현재 baseline이 일치하는지를 claim·run·finalize마다 확인했다. 다른 기능과 다른 파일을 고친 변경 건이 merge돼도, 이 변경 건에는 revise와 전면 재검토가 강제됐다. 세 번째는 finalize의 통합 검사였다. QA 커밋이 지정한 통합 ref에 포함돼야 해서, merge 전에 확정할지 merge 후에 확정할지를 프로젝트마다 정해야 했다.

목표는 직렬화 지점을 “같은 기능, 같은 파일을 고치는 경우”로 좁히는 것이었다. 겹치지 않는 변경 건은 병렬로 진행하고 교차 merge 뒤 revise 없이 확정한다. 겹치는 변경 건은 기존 보장을 그대로 유지한다.

상태를 쪼갰다. 변경 건 상태는 `content/changes/<ID>/state.json`, baseline은 `content/baselines/<BASE-ID>.json`, 현행 포인터는 `content/current.json`에 둔다. 기존 단일 `workflow.json`은 읽기 전용 마이그레이션 계획과 지문 확인을 거쳐 분할 구조로 옮긴다. 이력과 증거 지문은 보존하고, 알 수 없는 버전은 기존 규칙대로 실패로 멈춘다.

출발 기준 검사는 영향 범위로 좁혔다. 출발 기준 이후 수용된 변경 건의 기능과 작업 대상이 모두 이 변경 건과 겹치지 않으면 통과시킨다. 기능이나 대상이 하나라도 겹치면 기존처럼 revise를 요구한다. 겹침 판정에는 Kernel이 이미 가진 capability와 task.targets를 쓰고, 새 해시를 만들지 않았다.

finalize 시점은 프로젝트가 고를 수 있게 했다. 브랜치 확정은 merge 전에 finalize하고 작업 브랜치를 integrationRef로 삼는다. 통합 확정은 merge 후에 finalize하고 기본 브랜치를 integrationRef로 삼는다. 설정하지 않으면 기존 동작을 유지한다. 크로스 머신 lease나 중앙 잠금은 만들지 않았다. 이 설계에서는 PR merge를 유일한 직렬화 지점으로 두고, merge 순서가 baseline 번호 순서를 정하게 했다.

운영 규칙도 문서로 남겼다. 통합 확정 모드에서 squash merge는 QA 커밋을 기본 브랜치 이력에서 벗어나게 하므로 merge commit을 권장한다. 브랜치 확정 모드에서는 baseline 확정이 PR에 포함되므로 프로젝트당 열린 PR을 하나로 두는 규칙을 뒀다. finalize 시점과 PR 운용은 프로젝트 정책이고, 겹침 판정만 Kernel이 강제한다.

검증은 실제 임시 Git 저장소 두 클론으로 했다. 겹치지 않는 두 변경 건을 병렬로 진행하고 교차 merge한 뒤 revise 없이 claim·finalize가 통과했다. 겹치는 변경 건은 늦게 통합되는 쪽이 `BASELINE_CHANGED`로 차단됐다. 이 저장소의 기존 상태도 지문 `4c1f3a59`로 분할 구조에 이전했고, status와 current 조회, 탐색기·HTTP 읽기 계약이 유지되는 것을 확인했다. 전체 테스트 268건과 플러그인 검사도 통과했다.

이 변경이 코드 충돌을 없애 주지는 않는다. 같은 파일을 고치는 변경은 여전히 직렬로 진행해야 한다. 줄인 것은 코드가 겹치지 않는 변경까지 상태 파일과 전역 기준 검사 때문에 멈추던 일이다. 다음에 남은 질문은 여러 기기에서 동시에 작업할 때의 점유와, PR 자동화를 어디까지 맡길지다.

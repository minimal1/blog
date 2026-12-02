---
title: "이 구조로는 더 개발하지 않기로 했다"
description: "Spec Studio의 현재 구조 개발을 종료하고 저장소를 참고 기록으로 남기기로 한 결정과, 후속 방법론 기획을 eddy-openspec으로 옮길 때 지킨 보존 범위."
publishedAt: 2026-12-02T17:55:00+09:00
project: "spec-studio"
kind: "decision"
tags: ["의사결정", "제품기획"]
draft: false
---

eddy-openspec을 진행하기로 했다. OpenSpec의 스키마와 템플릿에 Spec Studio의 시안 검토 방식을 얹는 기획이다. 이 결정과 함께 Spec Studio의 지금 구조로 새 기능을 만들지 않기로 했다. 지난 14편에서 만든 승인·QA·현행 확정 절차는 저장소에 남지만, roadmap은 여기서 멈춘다.

종료를 기록한 문서를 쓰기 전에 저장소 상태를 파일로 확인했다. 현행 포인터는 BASE-0019이고, 마지막으로 확정된 변경은 [변경 건 상태를 쪼갠 작업](/blog/projects/spec-studio/logs/13-parallel-change-state/)의 CHG-020이다. 변경 기록 19건이 모두 완료 상태였고, 실행 중인 작업이나 검증 기록은 없었다. 7건은 `changes/`에, 12건은 `archived/`에 남아 있었다. 폴더 위치만으로 완료 여부를 판단하지 않기로 했다.

정리 시작 시점의 미커밋 흔적도 그대로 뒀다. workflow-kernel의 storage.mjs에는 제외 경로를 좁힌 미커밋 수정이 있었고, 앱 쪽에는 커밋되지 않은 기획·준비 자료 13개가 있었다. 이 수정과 자료는 이번 종료 작업에서 검증하거나 수용한 것이 아니므로 고치지 않았다. 정리 전후로 SHA-256을 비교해 workflow와 baseline 39개 파일, 남겨둔 파일 14개의 내용이 보존됐는지 확인했다. 이력을 재작성하거나 플러그인을 지우거나 원격 저장소를 archive로 표시하지는 않았다.

후속 기획 문서는 처음에 이 저장소의 `docs/eddy-openspec/` 아래에 썼다. 원문을 커밋으로 남긴 뒤, 같은 상위 폴더의 eddy-openspec 저장소를 새로 만들어 옮겼다. 원래 위치에는 이관 안내 파일 하나를 남겼다. 옮길 때 양쪽 문서 8개의 상대 링크 40개를 확인했고, 기획 본문은 출처와 경로 표기만 고쳤다.

새 저장소로 넘기는 것은 방법론이다. 기획 텍스트와 실행 가능한 시안을 함께 검토하고, 시안 전용 공간에서 Story와 fixture, 로컬 동작으로 상태와 상호작용을 재현하며, 시안과 제품이 공용 UI 원본을 함께 쓰는 원칙이다. [12편에서 OpenSpec의 파일 형식이 아니라 관행을 참고한다고 썼듯이](/blog/projects/spec-studio/logs/12-one-sentence-requirements/), 이번에도 형식보다 관행을 먼저 옮긴다. 반대로 Spec Studio의 앱·패키지 이름과 계층은 필수 구조로 복제하지 않기로 했다. 이 저장소의 QA와 수용 기록을 새 방법론의 검증 결과로 승계하지도 않는다.

eddy-openspec은 아직 기획 문서 단계다. 원칙을 어떤 스키마와 검사로 구현할지는 새 저장소에서 정해진다. Spec Studio 플러그인의 설치·배포 상태는 이번 정리에서 확인하지 않았다. 이 저장소는 [다른 제품에 방식을 적용했던 기록](/blog/projects/spec-studio/logs/09-adopting-existing-projects/)과 [확정 건을 보관으로 옮긴 절차](/blog/projects/spec-studio/logs/11-finalizing-change-records/)를 남기고 참고용으로 머문다.

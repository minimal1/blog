---
title: "구조를 닫으면서 보존한 기록"
description: "Spec Studio 구조 개발을 종료한 뒤 저장소에 남은 기록을 어떻게 보존했는지 확인한 글."
publishedAt: 2026-12-02T17:55:01+09:00
project: "spec-studio"
kind: "build"
tags: ["제품기획", "품질검증"]
draft: false
---

Spec Studio의 구조 개발을 종료하기로 한 판단은 [15편](/blog/projects/spec-studio/logs/15-closing-the-current-structure/)에서 다뤘다. 이 글은 종료 작업에서 무엇을 확인하고 보존했는지 기록한다.

종료 시점에 등록된 변경 19건은 모두 완료 상태였다. 현행 포인터가 가리키는 기준선과 마지막으로 확정된 변경은 [변경 건 상태를 쪼갠 작업](/blog/projects/spec-studio/logs/13-parallel-change-state/)에서 마련됐다. 7건은 changes/에, 12건은 archived/에 남아 있다. 폴더 위치만으로 완료 여부를 판단하지 않기로 한 기존 방침은 유지했다.

정리 시작 시점의 미커밋 흔적도 그대로 뒀다. workflow-kernel의 storage.mjs에 남아 있던 제외 경로 수정과 앱 쪽 기획·준비 자료 13개는 이번 종료 작업에서 검증하거나 수용한 것이 아니므로 고치지 않았다. 정리 전후로 SHA-256을 비교해 workflow와 baseline 39개 파일, 남겨둔 파일 14개의 내용이 보존됐는지 확인했다.

후속 기획 문서는 처음에 이 저장소의 docs/eddy-openspec/ 아래에 썼다. 원문을 커밋으로 남긴 뒤 같은 상위 폴더의 eddy-openspec 저장소를 새로 만들어 옮겼고, 원래 위치에는 이관 안내 파일 하나를 남겼다. 옮길 때 양쪽 문서 8개의 상대 링크 40개를 확인했고, 기획 본문은 출처와 경로 표기만 고쳤다.

이 기록은 종료 판단의 근거가 아니라, 저장소를 닫으면서 보존한 범위의 확인이다.

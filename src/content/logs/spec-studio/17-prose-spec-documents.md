---
title: "승인된 스펙을 사람이 읽는 문서로 남긴 이유"
description: "finalize가 승인된 스냅샷에서 기능별 산문 문서를 생성하고, baseline 경로와 지문으로 고정해 수동 편집을 막은 과정."
publishedAt: 2026-12-01T16:40:07+09:00
project: "spec-studio"
kind: "decision"
tags: ["제품기획", "품질검증"]
draft: false
---

요구사항 문장을 한 문장으로 제한하는 규율은 [12편](/blog/projects/spec-studio/logs/12-one-sentence-requirements/)에서 다뤘다. 이 글은 승인된 스펙을 사람이 읽을 수 있는 현행 문서로 남기는 쪽을 다룬다.

현행으로 확정된 스펙은 baseline이 승인 스냅샷을 가리킬 뿐, 사람이 읽을 통합 문서가 없었다. 12편에서 소개한 OpenSpec의 세 가지 관행 중 현행 문서를 유지하는 쪽을 이번 변경에서 옮겼다.

finalize가 기능별 현행 산문 문서를 만들게 했다. 승인된 스냅샷의 REQ·AC·시나리오 전문을 `content/specs/<capability>.md`로 생성하고, baseline에 경로와 지문을 기록한다. 문서를 손으로 고치면 지문이 달라져 조회가 거부된다. 요구사항 파일을 원본으로 두고 산문 문서를 자동 생성물로 둔 이유는, 승인 스냅샷과 미리보기·시나리오 연결을 유지하면서 문서를 이중으로 관리하지 않기 위해서다.

OpenSpec처럼 마크다운을 원본으로 바꾸는 안은 이번에 기각했다. 기존 requirements.json과 preview·시나리오 연결 구조를 다시 만들어야 했기 때문이다. ADDED/MODIFIED/REMOVED 델타를 병합하는 방식도 승인 스냅샷 전문 교체 모델과 역할이 겹쳐 후속으로 미뤘다. 이미 끝난 변경의 산문 문서를 소급 생성하지는 않는다.

개념 문서도 함께 넣었다. `docs/concepts.md`에는 digest, commit, baseline, finalize, integrationRef, claim, 문장 규율이 무엇을 막는 장치인지 적었다. 이 저장소를 처음 보는 사람이 Kernel을 역설계하지 않고도 구조를 이해할 수 있게 하려는 것이다.

QA에서는 finalize 뒤 산문 문서가 승인 스냅샷으로 생성되고, 수동 편집은 지문 불일치로 거부되는 것을 확인했다. 스킬 지침과 CLI 도움말, 배포 사본, 개념 문서도 확인했다.

이 변경의 CLI 조회 경로에서는 나중에 플래그 하나가 빠진 문제가 발견됐다. 그 이야기는 [다음 글](/blog/projects/spec-studio/logs/14-cli-prose-flag/)에서 이어진다.

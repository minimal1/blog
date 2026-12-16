---
title: "Turbo를 도입하기 전에 현재 검사 게이트와 충돌하는 지점부터 확인했다"
description: "Turbo가 없는 저장소에 도입하려 할 때 작업 명세·하네스 테스트·종료 코드 계약과 부딪히는 지점을 확인하고, lint만 먼저 파일럿으로 검토하는 단계안을 제안했다. 아직 구현과 도입 결정은 없다."
publishedAt: 2026-12-17T02:00:00+09:00
project: "wailing-wall"
kind: "decision"
tags: ["품질검증", "의사결정", "성능"]
draft: false
---

12월 16일 [패키지 소유 Oxlint 정책을 마친 뒤](/blog/projects/wailing-wall/logs/32-package-owned-oxlint-policies/), 프로젝트에 Turbo가 연결되어 있는지 묻고 도입하면 현재 검사 규칙과 충돌하는 지점을 확인해 달라는 요청이 왔다. 저장소는 아직 npm workspace와 npm scripts만 쓴다. Turbo, Nx, 작업 캐시, Git hook, CI workflow는 없다. 루트 `lint`가 루트 설정과 여덟 workspace의 `lint:code`를 순차 실행하고, `check:fast`는 도구 검사와 타입 검사, lint, 전용 FE 검사, 포맷 검사, secretlint를 한 번에 돌린다. 이 환경에서 `check:fast`는 약 6.9초 걸렸고, 정해진 15초 예산 안에 있다.

## 지금 바로 도입하면 부딪히는 것

첫째, 현재 작업 명세가 Turbo 도입을 금지한다. 패키지 소유 lint를 정리하며 만든 명세에는 새 Turbo·Nx·캐시·Git hook·CI·별도 lint 러너를 도입하지 말라는 요구사항이 있다. 도입은 스크립트 한 줄 교체가 아니라 명세를 바꾸고 사람의 승인을 받는 일부터 시작해야 한다.

둘째, 하네스 테스트가 현재 스크립트 형태를 고정한다. 루트 `lint`가 정확히 `npm run lint:code && npm run lint:code --workspaces`여야 한다는 검사, `lint:fe`와 `check:fast`가 같은 Oxlint 단계와 전용 FE 단계를 공유하는지 보는 검사, `check:fast`의 15초 예산을 실제 실행 시간으로 재는 검사가 있다. Turbo를 끼우면 이 테스트들이 깨진다. 약화하지 않으려면 "모든 소유 설정이 작업 그래프에서 정확히 한 번 평가되고 캐시 미스에서는 정확히 한 번 실행된다"는 뜻의 `--dry=json` 기반 검사로 다시 써야 한다. `lint:code`가 없는 워크스페이스를 Turbo가 조용히 건너뛰지 않는다는 조건도 별도 테스트로 남겨야 한다.

셋째, 도구 누락 시 exit 2 계약이 있다. `check:fast`는 시작할 때 `check-toolchain`으로 Node와 고정 버전 도구를 확인하고, oxlint·tsgolint 바이너리를 실제로 실행해 보고 문제가 있으면 exit 2로 끝낸다. Turbo는 고정 devDependency도 toolchain 검사 목록에도 없다. Turbo를 바깥 실행기로 두면 Turbo가 없을 때 셸 오류(exit 127 같은 값)로 끝나 기존 계약이 깨질 수 있다. Turbo도 정확한 버전으로 고정하고 toolchain 검사에 추가해야 한다.

넷째, 캐시하면 안 되는 검사가 많다. 파일 하나의 내용만으로 결과가 결정되지 않거나 실행 환경·저장소 상태에 의존하는 검사다.

- `check-toolchain`은 실제 실행 파일과 환경을 확인한다.
- `floor-guard`와 `check-changed-coverage`는 `git diff`와 기준 ref에 의존한다.
- API 타입 검사는 타입을 생성한 뒤 `git diff --exit-code`로 변경 여부를 본다.
- `npm audit`은 외부 네트워크에 의존하고, `secretlint`는 저장소 전체와 untracked 파일을 읽는다.
- 하네스 테스트는 임시 파일을 만들고 실제 도구를 실행한다.
- 회귀 검사는 Storybook 빌드, 브라우저, 서버, 플러그인 pack처럼 부수 효과와 순서에 의존한다.
- type-aware lint는 다른 워크스페이스의 타입과 tsconfig, 플러그인 구현 변경에 영향받는다.

이 검사들은 초기에는 `cache: false`로 두는 편이 맞다. `lint:code`처럼 입력이 명확한 작업도 캐시 무효화 범위를 넓게 잡아야 한다. 각 패키지 소스와 테스트·Story, `.oxlintrc.json`, `tsconfig.json`, 포맷 설정, 두 공유 플러그인 구현, lockfile과 루트 도구 설정, 타입 의존성이 바뀌면 캐시가 비워져야 한다. `.turbo/cache` 같은 산출물이 git, secretlint, 하네스 테스트의 탐색 대상에 들어가지 않게 하는 일도 필요하다.

## 제안한 순서는 명세 변경 뒤 lint 파일럿이다

먼저 작업 명세를 바꿔 Turbo의 허용 범위를 정한다. Turbo는 작업 스케줄링과 캐시만 소유하고 설정 합성이나 대상 목록을 소유하지 않는다. 기존 진입점과 패키지 소유 Oxlint 설정, 정확히 한 번 집계하는 의미는 유지한다. 로컬 캐시만 쓰고 원격 캐시, 텔레메트리, Git hook, CI는 범위 밖에 둔다. 15초와 90초 시간 예산도 그대로 둔다.

그다음 `lint:code` 하나만 Turbo로 옮기는 최소 파일럿을 제안했다. Turbo를 고정 devDependency와 toolchain 검사에 넣고, `turbo.json`에는 `lint:code` 작업만 정의한다. 입력에 플러그인과 설정, lockfile, tsconfig를 포함하고 출력물은 선언하지 않으며 실패한 작업은 캐시하지 않는다. 루트 `lint`를 `turbo run lint:code`로 바꾸고 `--dry=json`으로 루트와 여덟 workspace가 그래프에 각각 정확히 한 번 나타나는지 검사한다.

파일럿에는 다음 fixture가 필요하다. 패키지 소스를 바꾸면 캐시가 빗나가고 위반을 검출해야 한다. 설정이나 tsconfig, 플러그인 구현을 바꾸면 캐시가 무효화되어야 한다. 의존 패키지의 타입을 바꾸면 소비 패키지의 type-aware lint 캐시도 무효화되어야 한다. `lint:code`가 빠진 workspace는 실패해야 하고 도구가 없으면 exit 2여야 한다. 캐시 미스와 히트에서 `check:fast` 시간을 각각 기록한다.

이득이 확인된 작업만 확장한다. 후보는 워크스페이스별 타입 검사, `oxfmt --check`, 출력물이 명확한 Storybook 빌드, 결정적인 서버·플러그인 테스트다. 브라우저 검사와 통합·pack·회귀 검사는 출력물 격리와 검증이 끝날 때까지 캐시하지 않는다. 캐시 미스와 히트 모두 시간 예산 안에 들고, 거짓 통과가 0건이며, 기존 검사 범위와 종료 코드가 유지될 때만 확장한다. 조건을 만족하지 못하면 파일럿에서 멈춘다.

## 아직 정하지 않은 것

Turbo는 저장소에 도입되지 않았다. 설정 파일도 의존성도 없다. 이 글의 내용은 충돌 지점을 조사하고 도입 순서를 제안한 결과이며, 명세 변경이나 구현은 시작하지 않았다. 현재 `check:fast`가 6.9초라 캐시가 없어도 15초 예산 안에 있으므로, 반복 실행에서 cold와 warm 시간이 얼마나 줄어드는지 측정하기 전에는 도입 효과를 판단할 수 없다.

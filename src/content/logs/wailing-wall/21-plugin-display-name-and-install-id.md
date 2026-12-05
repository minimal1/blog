---
title: "플러그인 표시 이름만 바꾸고 설치 ID는 그대로 두었다"
description: "Aru 플러그인 목록에 Wall Of Tears로 보이던 이름을 Wailing Wall로 고치면서, 설치·업데이트 ID와 탭 제목은 유지한 기록. ZIP 파일명과 문서를 새 이름에 맞추고 같은 ZIP 재설치가 중복을 만들지 않는지 확인했다."
publishedAt: 2026-12-06T02:16:00+09:00
project: "wailing-wall"
kind: "decision"
tags: ["Aru", "배포", "의사결정"]
draft: false
---

12월 5일, Aru 플러그인 관리 화면에는 `Wall Of Tears`로 보였다. 매니페스트의 `name`이 `wall-of-tears`였고, Aru가 하이픈을 단어 경계로 다듬어 표시한 결과였다. 제품의 한국어 이름은 통곡의 벽이지만, 플러그인 이름은 Wailing Wall로 정해졌다.

## 표시 이름과 설치 ID는 같은 값이 아니다

`plugin.json`에는 두 이름이 있다. 최상위 `name`은 호스트가 목록에 보여 주는 표시 이름이고, `extensions.com.querypie.aru.id`는 설치와 업데이트를 구분하는 ID다. 표시 이름을 고치면서 ID까지 바꾸면 호스트가 기존 설치를 다른 플러그인으로 볼 수 있다.

그래서 이번에는 `name`만 `wailing-wall`로 바꿨다. 설치·업데이트 ID `local.wall-of-tears`, 사이드바 탭 제목 통곡의 벽, 브랜드 아이콘과 탭 아이콘 경로, 버전 0.1.0, 지원 플랫폼은 그대로 두었다. 모노레포의 workspace 이름과 디렉터리도 바꾸지 않았다.

## ZIP 파일명은 따라 바뀌었다

`name`은 패키징 산출물 이름에도 쓰인다. 기존 `wall-of-tears-0.1.0.zip` 대신 `wailing-wall-0.1.0.zip`이 만들어졌다. [개발용·배포용 ZIP을 나눈 패키징 절차](/blog/projects/wailing-wall/logs/17-plugin-packaging-private-ip/)와 패키지 브라우저 검사, README, 배포 문서의 ZIP 경로를 새 이름에 맞췄다. 설치 ID와 제품 화면, 서버 계약은 손대지 않았다. 바뀐 것은 호스트에 보이는 이름과 패키지 파일명, 그 경로를 참조하는 문서다.

## 확인한 것

새 ZIP을 설치한 뒤 설치 프로필의 `plugin.json`을 읽었다. 최상위 `name`은 `wailing-wall`, ID는 `local.wall-of-tears`, 버전은 0.1.0이었다. `aru plugin list --json`에는 `local.wall-of-tears` 항목이 하나만 있었고 `name`은 `wailing-wall`, 호환성은 true였다. 같은 ZIP을 다시 설치했을 때는 `unchanged`로 끝났다.

플러그인 타입 검사와 빌드, 패키징, ZIP 브라우저 검사도 통과했다. 패키지에는 17개 파일이 들어갔고, 로컬 서버의 `GET /v1/wall`은 200을 반환했다. 기존 탭과 서버 연결이 이름 변경 뒤에도 유지되는 것을 확인했다.

## 남은 것

Aru Dev를 다시 시작해야 하는 플러그인 관리 화면의 육안 캡처는 하지 못했다. 확인한 것은 설치된 매니페스트와 `aru plugin list --json`의 값이다. 화면이 그 값을 어떻게 그리는지는 Aru의 표시 규칙에 달려 있어, 실제 목록에서 `Wailing Wall`로 보이는 장면은 아직 캡처하지 못했다.

설치 ID와 workspace 이름에는 여전히 `wall-of-tears`가 남아 있다. 이번에는 표시 이름만 고치는 것이 목적이었고, 저장소 전체 이름을 바꾸는 작업은 서버 계약과 배포 경로까지 건드린다. 그 판단은 별도로 남긴다.

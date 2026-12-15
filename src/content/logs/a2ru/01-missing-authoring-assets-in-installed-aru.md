---
title: "테스트는 통과했는데 설치한 Aru에서만 제작 도구를 찾지 못했다"
description: "0.2.0 Studio ZIP은 제작 스킬을 ZIP 루트에 동봉했지만 Aru Runtime은 namespace만 실행 사본으로 복사한다. 배포 테스트가 이 차이를 놓친 이유와 namespace 안 자산 경로로 고친 과정."
publishedAt: 2026-12-15T23:30:00+09:00
project: "a2ru"
kind: "build"
tags: ["Aru", "배포", "품질검증"]
draft: false
---

A2RU Studio 0.2.0은 카탈로그 제작 스킬과 CLI, 템플릿, 공통 패키지를 ZIP 하나로 묶어 배포했다. 이 ZIP은 공식 `aru plugin check`와 `aru plugin pack`을 통과했고, 최종 ZIP을 풀어 실행하는 배포 테스트도 통과했다. 그 ZIP을 실제 Aru에 설치해 실행하자 `AUTHORING_ASSETS_MISSING` 오류가 났다. ZIP 안에는 제작 스킬 파일이 그대로 있었다.

## ZIP에는 있었지만 실행 사본에는 없었다

Aru의 Runtime loader는 ZIP 전체가 아니라 `com.querypie.aru` namespace만 별도 실행 사본으로 복사한다. 0.2.0은 제작 스킬을 ZIP 루트의 `skills/create-a2ui-catalog`에만 넣었다. 설치 ZIP에는 파일이 있었지만 Runtime이 실행되는 사본에는 그 경로가 없었다. Runtime이 제작 자산을 찾지 못한 것이다.

배포 테스트는 이 구조를 따르지 않았다. 최종 ZIP을 풀고 그 안의 Runtime을 직접 import해서 실행했다. 전체 ZIP이 그대로 있는 경로에서는 루트 skills가 보였고, 테스트는 통과했다. 실제 앱이 namespace만 복사해 실행한다는 차이를 테스트가 보지 못했다.

## 테스트를 실제 실행 사본 구조로 바꿨다

먼저 테스트를 고쳤다. 최종 Studio ZIP을 저장소 밖 임시 디렉터리에 풀고, 그중 `com.querypie.aru`만 별도 실행 폴더로 복사한다. 이 사본의 compiled Runtime을 import해 onActivate를 실행하고, 테스트 SDK 포트로 제작 채팅을 연 뒤 `studio_get_authoring_context`가 돌려준 스킬 경로를 검사한다. 경로가 실행 사본의 `assets/catalog-authoring`과 일치하는지, 스킬 원문이 루트의 발견용 스킬과 같은지도 비교한다.

바꾼 테스트는 실제 앱과 같은 오류로 실패했다.

수정은 Runtime이 읽는 자산을 namespace 안에도 동봉하는 것이었다. 모델의 스킬 발견에는 기존처럼 ZIP 루트의 `skills`를 쓰고, 실행 중 제작 채팅에는 `com.querypie.aru/assets/catalog-authoring` 고정 경로를 쓴다. onActivate는 필수 자산에 모두 접근할 수 있는지 검사하고 정해진 준비 로그를 남긴다.

```text
a2ru-studio-0.2.1.zip
├── skills/create-a2ui-catalog/        # 모델 스킬 발견용
└── com.querypie.aru/
    └── assets/catalog-authoring/      # Runtime이 읽는 고정 경로
```

## 확인한 것

Node 단위·통합 테스트 28개와 Chrome 브라우저 테스트 4개, strict TypeScript 검사, 통합 Studio와 선택 배포의 공식 check/pack이 모두 통과했다. 0.2.1 Studio ZIP은 66개 파일, 541,207바이트였다.

배포 테스트는 최종 ZIP의 namespace 사본에서 onActivate와 제작 문맥 경로를 확인하는 데서 끝나지 않았다. `studio_get_authoring_context`가 돌려준 bootstrap과 vendor tarball로 새 제품 기반을 만들고, scripts 실행을 끄고 npm install과 clean ci를 수행한 뒤 실제 npm bin의 build·check·preview를 실행했다. 생성한 제품은 React 19.3.1과 18.3.1에서 각각 실제 Chrome으로 렌더와 mock action을 확인했다. template의 tsconfig 복원도 최종 ZIP에서 검사했다.

실제 앱에서도 공식 CLI로 0.2.1을 설치했다. 0.2.0에서 0.2.1로 경고 없이 업데이트됐고, 실제 앱의 13시 23분 로그에 Runtime onActivate의 자산 검사 성공을 알리는 `Studio authoring assets ready`가 남았다.

## 아직 확인하지 못한 것

이 확인은 실제 앱에서 자산 로딩과 Runtime 시작이 성공했다는 증거다. 제작 채팅에서 모델이 스킬을 끝까지 수행하는 전체 과정은 아직 확인하지 않았다. 배포 테스트에서도 Aru storage 전송과 패널 SDK, sendMessage는 테스트 포트로 대체한다. 실제 Aru의 iframe과 CSP, 네이티브 패널 채팅도 이번 검증에 포함하지 않았다.

실제 사내 `ui`·`ui-block` 소스도 제공받지 못해 샘플 제품 컴포넌트로 검증했다. 다음 확인은 실제 제품 소스로 만든 카탈로그와 설치본의 제작 채팅에서 모델이 스킬을 끝까지 수행하는지다.

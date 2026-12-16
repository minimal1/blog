---
title: "예시 화면 없이 모델이 빈 문서에서 동작을 만들게 하려면"
description: "A2RU 카탈로그의 예시 화면을 필수 산출물에서 빼고, 실제 모델이 추측하던 상태·동작 문법을 정확한 JSON Schema와 의미 규칙으로 보완한 뒤 실제 Aru에서 편집 흐름을 확인한 과정."
publishedAt: 2026-12-17T02:10:00+09:00
project: "a2ru"
kind: "build"
tags: ["Aru", "AI에이전트", "품질검증"]
draft: false
---

A2RU Studio 0.3.0-dev.1은 제품 카탈로그의 예시 화면을 필수 산출물에서 뺐다. 예시가 없는 카탈로그는 등록된 빈 레이아웃에서 새 문서를 시작한다. 모델은 화면 예시가 아니라 카탈로그가 선언한 계약과 사용자 요청만으로 UI와 동작을 조합해야 했다. 실제 Aru의 설정된 모델로 이 흐름을 검증하자 첫 시도는 문법을 추측하다 실패했다.

## 예시 화면 대신 초기화 계약을 두었다

예시 화면은 새 문서를 시작하는 정답에 가까웠다. 모델에 예시를 주면 특정 제품 구조와 화면을 흉내 내게 된다. 카탈로그에 예시가 없을 때는 클라이언트가 루트 이름과 children 슬롯, 필수 props를 추측하지 않아야 했다.

카탈로그는 이제 초기화 계약에 최소 UI·State·Scope·Behavior 구성을 선언한다. 새 문서를 만들 때 A2RU는 정확한 release ID와 version, digest를 붙이고 같은 컴파일러로 검증한다. 초기화 구성이 없으면 `MISSING_INITIALIZATION`, 루트나 Scope, 타입이 잘못되면 `INVALID_INITIALIZATION`으로 거절한다. 이 구성은 사용자가 고르는 템플릿이나 예시 목록이 아니며 모델 도구에도 제공하지 않는다. 내부 검증용 fixture도 생성 입력과 분리했다.

새 문서는 `a2ruVersion`, 정확한 카탈로그 고정 정보, `ui`, `state`, `scopes`, `behaviors`만 담는다. 대화, operation, 실행 trace, credential, runtime 코드는 문서에 들어가지 않는다. 전체 문서는 512 KiB, UI snapshot은 128 KiB와 요소 200개, 깊이 16의 기존 한도를 따른다. 실행 중 입력값은 export에 자동으로 들어가지 않고, 문서 수명의 계산되지 않은 상태만 명시적으로 initial 값으로 승격할 수 있다.

## 실제 모델은 카탈로그 UI를 읽어도 문법을 추측했다

Aru Dev 2026.50.2의 macOS arm64에 개발 빌드를 설치해 실제 모델 경로로 검증했다. 모델은 등록된 카탈로그의 UI와 Scope, Capability 명세까지 읽을 수 있었다. 그러나 A2RU의 state와 behavior 문법을 조회할 경로가 없었고, 스키마를 추측해 문서를 만들다 실패했다. 테스트용 모델 포트나 미리 정한 응답은 이 검증에 쓰지 않았다.

부족했던 것은 예시 화면이 아니라 문법을 확인할 규범이었다. 예시나 시나리오를 모델 입력에 넣는 우회는 하지 않았다. 대신 모델 도구에 `protocol_contract`를 추가해 document, state, scopes, behaviors, expression, command, valueType별 정확한 JSON Schema와 의미 규칙을 돌려주게 했다. `catalog_context`는 도구 입력 계약도 함께 반환한다. 모델 지침에는 이 규범 명세를 먼저 읽도록 했고, 스키마 진단에는 실제 instancePath와 원인을 포함했다.

도구는 계약 검색과 명세 페이지 조회, 현재 문서 읽기, compile, revision 기반 apply, operation 조회로 제한된다. compile과 apply는 문서를 검사하고 교체할 뿐 제품 capability를 실행하지 않는다.

## 새 빈 문서에서 편집 흐름이 만들어졌다

수정 뒤 새 빈 문서와 새 채팅에서 provider 편집 흐름을 다시 요청했다. 제공된 도구만 사용해 프로토콜 명세와 카탈로그 계약, 현재 문서를 읽고 빈 문서에서 흐름을 만들도록 요청했다. 요구한 흐름은 Edit provider 버튼으로 Sheet를 열고, 바인딩된 name Field를 편집하고, 빈 이름에는 검증 상태를 표시하는 것이었다. Save는 등록된 save 메모리 capability를 호출해 처리 중에는 Saving을, 성공 시 Saved를 표시하고 Sheet를 닫아야 했으며, 오류 시 입력을 유지하고 오류 문자열을 보여줘야 했다.

모델은 문서를 컴파일해 진단 없이 최신 revision에 적용했다. 정확한 카탈로그 고정 정보도 유지했다. [첫 기록](/blog/projects/a2ru/logs/01-missing-authoring-assets-in-installed-aru/)에서 실제 앱의 iframe과 CSP, 네이티브 패널 채팅을 아직 확인하지 않았다고 남긴 부분은 이 검증으로 이어졌다. 모델이 제작 스킬을 끝까지 수행하는 흐름은 여전히 별개다.

실제 호스트에서 Edit provider를 누르자 portal Sheet가 열렸다. 입력 필드에 focus가 잡혔고 빈 값 검증이 표시됐다. 중복된 이름으로 저장하면 Name already exists 오류를 표시하며 입력과 Sheet를 유지했다. 정상 이름으로 저장하면 Saved를 표시하고 Sheet를 닫았다. 이 저장은 업무 API가 아니라 등록된 메모리 capability 실행이다. SDK 패널을 숨겼다 다시 연결해도 같은 전용 채팅이 선택되고 문서와 미리보기는 유지됐다.

compact 문서를 내보내 Node 파서로 확인했다. 정확한 release ID, version, digest와 UI, state, scopes, behaviors가 들어 있었다. 대화, 메시지, operation, trace는 없었고 실행 중 입력값은 initial로 승격되지 않았다. 현재 초안을 복원하면 런타임의 성공 표시와 입력 상태는 초기화되고 실행 준비 상태는 유지됐다. 두 번 내보낸 파일의 해시는 같았다. 기존 Studio의 canvas와 variant, 채팅 기록은 삭제하거나 자동 변환하지 않았다.

검증은 타입 검사, Node 테스트 71개, Chrome 브라우저 테스트 11개, React 18.3.1과 19.3.1 독립 설치 배포 검사, 빌드, 공식 플러그인 검사와 패키징을 통과했다. 문법 조회를 추가한 뒤 전체 검사를 다시 실행했다.

## 확인한 범위와 남은 한계

이 수용 검증은 내부 fixture 카탈로그를 사용한 로컬 검증이다. 실제 사내 제품 소스 전체를 연결한 카탈로그나 공개 Registry, 웹 운영 ModelPort와 Provider 인증, 실제 제품 업무 API는 확인하지 못했다. 생성한 문서의 성공이 모든 제품 카탈로그에서 같은 결과를 보장하지 않는다.

실제 앱의 native file picker를 통한 import는 자동화 connector가 파일 대화상자의 상태를 읽지 못해 취소했다. 파일 import의 손상 보존과 정상 복원은 브라우저 테스트에서 확인했고, 실제 앱의 문서 왕복은 초안 복원과 같은 해시 재내보내기로 확인했다. native picker import가 완료됐다고 보지는 않는다.

구현 한계도 남아 있다. 타입 검사기는 숫자 범위와 문자열 길이, 배열 최대 길이의 포함 관계를 비교하지 않고 literal 배열의 item 타입을 첫 값으로 추론하므로 컴파일을 통과한 문서가 실행에서 거절될 수 있다. 카탈로그 선택 화면은 첫 50개만 보여주고, 제품 모듈 내부 runtime 상태의 선택적 serialize/restore와 엔진·제품 명령 사이의 전역 transaction이나 자동 rollback은 제공하지 않는다. 세션과 편집 journal은 Runtime 메모리에 있어 host가 재시작되면 다시 연결해야 한다. 의존성 감사는 Zod 기반 advisory 전파로 high 4개, critical 0개를 보고했으며 입력 한도와 사전 검사로 알려진 대량 입력 경로를 제한했지만 upstream 패치는 아니다.

다음 확인은 실제 사내 제품 카탈로그를 연결해 빈 문서에서 같은 편집 흐름이 예시 화면 없이 끝까지 만들어지는지다.

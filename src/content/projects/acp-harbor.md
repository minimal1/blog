---
title: "ACP Harbor"
summary: "QueryPie ACP의 DAC 관리자 기능을 스타크래프트 같은 RTS 인터페이스의 2D 게임으로 옮겨 보는 개발자의 재미 프로젝트"
status: "building"
startedAt: 2026-11-16
updatedAt: 2026-12-05
order: 2
milestones:
  - label: "게임화 방향 정의"
    state: "done"
  - label: "Godot 프로토타입"
    state: "done"
  - label: "스타크래프트식 인터페이스 PoC"
    state: "done"
  - label: "첫 플레이 가능한 빌드"
    state: "current"
---

ACP Harbor는 QueryPie ACP를 2D 게임으로 만들어 보는 프로젝트다. ACP를 개발하는 개발자가 내부에서 재미삼아 진행한다. DB 커넥션을 맵 위의 시설처럼 놓고, 마우스로 선택해 등록과 설정과 정책과 접근 권한을 관리하는 스타크래프트식 인터페이스를 쓴다. 반복적인 관리 작업은 화면 속 AI 작업자에게 맡기는 구조를 목표로 한다. ACP의 모든 부분을 옮기려 하지는 않고, 당장은 DAC 관리자 기능에 집중한다.

게임에 관심이 생긴 뒤 가장 먼저 막힌 지점은 아이디어였다. 세계관과 캐릭터와 스토리를 새로 만드는 비용은 1인 개발이 감당하기 어렵다. 대신 회사 제품은 기능과 도메인이 이미 정해져 있다. 기획의 빈자리를 제품이 채워 준다고 판단했다. 그래서 [새 게임을 상상하는 대신 회사 제품을 게임으로 옮겨 보기로 했다](/blog/projects/acp-harbor/logs/01-why-gamify-the-product/).

처음에는 [Godot으로 첫 프로토타입을 만들었다](/blog/projects/acp-harbor/logs/03-first-attempt/). 캐릭터 이동부터 정책 설정까지 동작했지만 화면은 기대에 못 미쳤다. 이후 [작업자 AI를 Aru 플러그인으로 구동하기로 하면서](/blog/projects/acp-harbor/logs/06-aru-plugin-over-godot/) 게임도 웹으로 옮겼다. 렌더러는 [10만개 렌더러 실험](/blog/projects/acp-harbor/logs/13-phaser-renderer-benchmark/)에서 Phaser를 골랐다.

에셋은 여전히 큰 미지수다. 사내 프로젝트에서 Aseprite를 쓸 수 없으므로 에셋은 전부 AI에게 만들어야 한다. 재미 검증이 먼저라는 순서를 정했으니, 에셋은 검증된 부분부터 붙인다.

지금은 스타크래프트식 인터페이스의 모의 PoC를 끝내고 실제 ACP 읽기 연동을 확인한 단계다. 맵에 모의 DB를 놓고 고르고, 정책과 일괄 작업과 저장까지 흐름을 확인했고, 모의 DB 1,000개를 별도 Aru 탭에서 검증했다. 이후 플러그인 화면의 로컬 UI를 design-system과 product-ui로 옮기고, 남은 구조화 목록까지 [공용 요소로 정리했다](/blog/projects/acp-harbor/logs/12-shared-ui-consumption/). 별도 BFF를 통해 [실제 ACP의 커넥션과 설정과 정책과 접근 권한을 읽는 연동](/blog/projects/acp-harbor/logs/14-acp-read-integration/)도 Nightly 환경에서 확인했다. 아직 쓰기 동작과 운영 환경 적용은 확인하지 않았고, 어떤 변경을 어디서 실행할지가 남은 질문이다.

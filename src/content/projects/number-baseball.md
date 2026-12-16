---
title: "잭팟볼"
summary: "슬롯 카드로 추측 숫자를 모아 상대의 비밀 숫자를 맞히는 온라인 픽셀 게임. 1대1 대전과 3·4인 생존전을 지원한다"
status: "maintained"
startedAt: 2026-11-27
updatedAt: 2026-12-16
order: 5
links:
  website: "https://minimal1.github.io/minimal-number-baseball/"
  repository: "https://github.com/minimal1/minimal-number-baseball"
milestones:
  - label: "숫자야구 1대1 구현과 운영"
    state: "done"
  - label: "3·4인 방과 로비 구현"
    state: "done"
  - label: "잭팟볼 전환과 공개"
    state: "done"
  - label: "실제 플레이 검증과 다음 단계 결정"
    state: "current"
---

잭팟볼은 상대가 정한 비밀 숫자를 맞추는 추리 게임이다. 아내와 함께 하려고 하루 만에 숫자야구로 만들었고, 2026년 12월 16일 클래식 숫자야구 규칙을 빼고 슬롯 카드로 추측 숫자를 모으는 [잭팟볼로 전환해 공개했다](/blog/projects/number-baseball/logs/10-jackpot-ball-replaces-classic/). 온라인에서 1대1 대전과 3·4인 생존전을 지원한다.

0부터 9까지 카드 가운데 중복 없이 3장 또는 4장을 비밀 숫자로 정한다. 매 턴 릴을 돌려 손패를 채우고, 같은 숫자 세 장을 모으면 고정 카드로 승격할 수 있다. 공격에는 빈 자리만큼 손패 카드를 고르며, 홀드를 따로 고르지 않고 공격에 쓰지 않은 카드는 모두 다음 턴으로 넘어간다. 리스핀은 이번 턴에 새로 받은 카드만 휴지통으로 보내 다시 받을 수 있다.

판정과 방 관리는 Cloudflare Workers가 전담한다. 상대의 비밀 숫자와 손패는 게임이 끝나기 전까지 화면에 전송되지 않는다. 승격·해제가 있었다는 사실은 알리지만 상대의 고정 카드 수와 숫자·자리는 따로 공개하지 않는다. 공격에 쓴 추측은 기록에 그대로 공개된다. 화면은 GitHub Pages에 올린 단일 HTML 파일이고 빌드 과정은 없다. 연출은 픽셀 슬롯과 카드 스타일이다.

공개 화면을 배포했고 서버 테스트 90개가 통과한다. 실제 사람과 잭팟볼을 끝까지 플레이한 기록은 아직 확인하지 못했다. 다음은 실제 플레이를 확인한 뒤 규칙을 더 다듬을지 정하는 일이다.

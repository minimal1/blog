---
title: "숫자야구"
summary: "아내와 함께 하려고 하루 만에 만들어 배포한 온라인 숫자야구. 1대1 대전과 3·4인 생존전을 지원한다"
status: "maintained"
startedAt: 2026-11-27
updatedAt: 2026-12-31
order: 5
links:
  website: "https://minimal1.github.io/minimal-number-baseball/"
  repository: "https://github.com/minimal1/minimal-number-baseball"
milestones:
  - label: "규칙 정리와 1대1 구현"
    state: "done"
  - label: "3·4인 방과 로비 구현"
    state: "done"
  - label: "잭팟볼 실험과 클래식 복귀"
    state: "done"
  - label: "클래식 숫자야구 운영"
    state: "current"
---

숫자야구는 다른 플레이어가 정한 비밀 숫자를 맞추는 추리 게임이다. 아내와 함께 하려고 하루 만에 만들어 배포했다. 온라인에서 1대1 대전과 3·4인 생존전을 지원한다.

규칙은 단순하다. 0부터 9까지 카드 가운데 중복 없이 3장 또는 4장을 비밀 숫자로 정한다. 숫자와 자리가 모두 맞으면 스트라이크, 숫자만 맞으면 볼이다. 방을 만든 사람이 코드를 공유하면 다른 플레이어가 그 코드로 입장한다. 비밀 선택과 각 턴에는 제한 시간이 있다. 비밀 선택 시간이 끝나면 서버가 남은 비밀 숫자를 채우고, 턴 시간이 끝나면 고정한 자리는 유지한 채 자동으로 투구한다.

판정과 방 관리는 Cloudflare Workers가 전담한다. 상대의 비밀 숫자는 게임이 끝나기 전까지 화면에 전송되지 않는다. 화면은 Vite로 빌드한 정적 앱을 GitHub Pages에 배포하도록 구성했고, 12월 18일 단일 HTML 파일에서 옮겼다. 12월 19일 현재 운영 Pages에 반영됐는지는 확인하지 않았다. 연출은 픽셀 카드 스타일이다.

12월 16일 [잭팟볼 규칙으로 전환했다가](/blog/projects/number-baseball/logs/10-jackpot-ball-replaces-classic/) 같은 날 이전 커밋으로 되돌려 클래식 숫자야구로 복귀했다. [강제 푸시 뒤 배포를 다시 실행한 기록](/blog/projects/number-baseball/logs/13-deploy-after-force-push/)에 그 과정을 적었다. 3·4인 생존전은 구현과 배포를 마쳤지만 실제 사람의 플레이는 아직 확인하지 못했다. 저장소 구조와 화면 빌드 전환은 [Turbo 모노레포·TypeScript 전환](/blog/projects/number-baseball/logs/18-turbo-monorepo-typescript/)과 [Vite 빌드 전환](/blog/projects/number-baseball/logs/19-vite-build-legacy-script/)에 적었다. 12월 20일에는 웹 클라이언트의 상태 구조를 외부 프레임워크 없는 Elm Architecture로 옮겼고, 그 과정과 확인 범위는 [Elm Architecture 전환 기록](/blog/projects/number-baseball/logs/20-elm-architecture-web/)에 적었다. 12월 30일에는 실제 화면과 구현을 바탕으로 Elm Architecture를 직접 눌러 익히는 9개 장·7개 실험실의 인터랙티브 학습서를 만들었고, 구성과 확인 범위는 [화면으로 익히는 Elm Architecture 학습서 기록](/blog/projects/number-baseball/logs/21-screen-first-elm-architecture-book/)에 적었다.

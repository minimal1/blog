---
title: "링크를 공유하면 보일 미리보기 카드를 직접 만들었다"
description: "카카오톡·디스코드·X에 숫자야구 링크를 공유해도 제목만 보이던 화면에 설명과 1200×630 미리보기 이미지를 붙였다. 단일 HTML의 머리에 넣은 Open Graph·Twitter 메타 태그, 게임 팔레트로 만든 og.png, 머지 뒤 Pages 자동 배포로 확인한 것과 아직 모르는 것."
publishedAt: 2026-12-18T03:20:00+09:00
project: "number-baseball"
kind: "build"
tags: ["게임개발", "배포"]
draft: false
---

숫자야구 링크를 카카오톡이나 디스코드, X에 공유하면 제목 `숫자야구`만 보이고 미리보기 카드는 뜨지 않았다. `docs/index.html`의 `<head>`에는 제목과 뷰포트 말고 링크를 설명할 메타 태그가 없었다. 공유할 때 보여 줄 설명과 대표 이미지가 페이지에 없었던 것이다.

12월 17일 머지한 변경에서 `docs/index.html`의 `<head>`에 `description` 메타 태그와 Open Graph 태그를 넣었다. `og:title`, `og:description`, `og:url`, `og:image`, 이미지 크기 1200×630, 대체 텍스트, 로케일 `ko_KR`가 들어갔다. X가 쓰는 Twitter 카드 태그에도 같은 제목·설명·이미지를 지정하고 카드 종류를 `summary_large_image`로 정했다.

```html
<meta name="description" content="친구와 링크 하나로 즐기는 무료 온라인 숫자야구. 1대1 대전과 3·4인 생존전, 픽셀 카드 연출.">
<meta property="og:title" content="숫자야구 - 친구와 하는 온라인 숫자야구">
<meta property="og:image" content="https://minimal1.github.io/minimal-number-baseball/og.png">
<meta name="twitter:card" content="summary_large_image">
```

대표 이미지 `docs/og.png`는 새로 만들었다. 크기는 1200×630이고 파일 크기는 29,820바이트다. 어두운 배경에 `NUMBER BASEBALL` 타이틀과 숫자 카드 1·2·3·4, 아래에 `1v1 / 3-4P SURVIVAL / FREE` 문구를 넣었다. 게임 팔레트를 썼다.

![숫자야구 미리보기 이미지. 어두운 배경에 NUMBER BASEBALL 타이틀, 1·2·3·4 숫자 카드, 1v1 / 3-4P SURVIVAL / FREE 문구가 있다](./images/og-preview.png)

화면은 `docs/index.html` 한 파일을 그대로 올리는 구조라서 빌드 도구를 들이지 않았다. 머리에 메타 태그를 넣고 이미지 파일 하나를 같은 폴더에 더한 것이 전부다.

12월 17일 오전 10시 4분에 변경을 머지했고, 같은 시각 `Deploy Pages` 워크플로가 실행돼 성공했다. 공개 페이지에서 내려받은 HTML은 머지한 변경의 `docs/index.html`과 SHA-256이 같았고 `og.png`도 200으로 내려왔다.

메타 태그가 공개 페이지에 들어간 것과 `og.png`가 열리는 것은 확인했지만, 카카오톡·디스코드·X가 실제로 어떤 카드를 그리는지는 확인하지 않았다. 각 서비스가 미리보기를 어떻게 캐시하고 표시하는지도 이번에 확인한 범위가 아니다.

같은 변경에서 Worker의 요청과 Durable Object 로그를 대시보드에 저장하는 설정도 함께 켰다. 그 설정과 무료 한도는 [다음 기록](/blog/projects/number-baseball/logs/15-workers-logs-free-limit/)에 적었다.

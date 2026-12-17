---
title: "Worker 로그를 켜기 전에 확인한 무료 한도"
description: "Worker 요청과 Durable Object 로그를 대시보드에서 보려고 observability와 head_sampling_rate 1을 켰다. Cloudflare 문서에서 확인한 무료 플랜 하루 0.5GB·7일 보관과 한도 초과 시 동작, 머지 뒤 Worker를 따로 배포해야 설정이 적용된 과정, 아직 측정하지 못한 로그 양."
publishedAt: 2026-12-18T03:25:00+09:00
project: "number-baseball"
kind: "decision"
tags: ["게임개발", "의사결정"]
draft: false
---

12월 17일 [링크 미리보기 태그](/blog/projects/number-baseball/logs/14-link-preview-card/)를 넣은 변경과 함께 `worker/wrangler.toml`에 Workers Logs 설정을 추가했다. 요청과 Durable Object 로그를 Cloudflare 대시보드에서 다시 볼 수 있게 하려는 설정이다.

```toml
[observability]
enabled = true
head_sampling_rate = 1
```

머지한 뒤 "worker logs는 비용이 안드나?"라는 질문이 나왔다. 이미 무료 플랜으로 운영 중인 계정에서 로그 수집이 얼마나 허용되는지, 모든 요청을 기록해도 되는지 확인이 필요했다.

12월 18일 확인한 Cloudflare 문서에서 무료 플랜은 계정 공용 하루 0.5GB 수집과 최대 7일 보관을 허용한다. 하루 한도에 닿으면 새 로그 수집을 멈추고 00:00 UTC에 다시 시작한다. 과금이 붙지 않고 그날 남은 시간의 로그가 비는 구조다. 이미 수집한 로그는 7일 보관 기간까지 조회할 수 있다. 유료 플랜은 빌링 사이클당 50GB 수집과 10GB-month 저장이 포함되고, 넘으면 수집 $0.25/GB, 저장 $0.10/GB-month가 붙는다. 요금 문서는 이 조건이 2026년 12월 1일부터 적용된다고 밝힌다.

`head_sampling_rate = 1`은 요청의 100%를 기록한다는 뜻이다. 값은 0부터 1까지이고 1이면 모든 요청을 남기며 기본값도 1이다. 로그 양이 무료 한도에 닿을지는 아직 측정하지 않았다. 설정은 1 그대로다.

설정은 파일에 넣는 것만으로 운영 Worker에 적용되지 않는다. Cloudflare 문서도 `observability` 설정을 추가한 뒤 Worker를 다시 배포하라고 안내한다. 이 저장소는 `docs/`가 바뀌면 Pages가 자동으로 배포되지만 Worker는 로컬에서 `npm run deploy`로 따로 배포한다. [강제 푸시 뒤 배포 기록](/blog/projects/number-baseball/logs/13-deploy-after-force-push/)에서 확인한 구조다. 머지 뒤 Worker를 따로 배포했다.

확인한 것은 무료 플랜 한도와 한도에 닿았을 때의 동작, 설정을 켠 Worker를 다시 배포한 사실까지다. 로그가 대시보드에 실제로 보이는지와 얼마나 쌓이는지, 이 게임의 요청량이 하루 0.5GB 안에 얼마나 여유가 있는지는 측정하지 않았다. 이 규모라면 무료 한도 안에 들 것이라는 판단은 예상이지 확인된 결과가 아니다.

---
title: "로컬 서버를 사내 CVM 한 대에 올렸다"
description: "SQLite 파일을 CBS 디스크에 두고 Docker Compose api 컨테이너 하나로 파일럿 서버를 띄운 기록. 정적 토큰을 걷어내고 Aru 프로필에서 만든 불투명 식별자로 사용자를 구분했으며, 실제 CVM에서 healthz 응답까지 확인했다."
publishedAt: 2026-12-05T02:21:00+09:00
project: "wailing-wall"
kind: "build"
tags: ["배포", "Aru", "의사결정"]
draft: false
---

12월 4일, 서버는 개발 맥의 `127.0.0.1:3000`에서만 돌았다. [계약](/blog/projects/wailing-wall/logs/07-contract-before-server/)과 [검사 기준](/blog/projects/wailing-wall/logs/11-backend-quality-gates/), [Runtime 경계](/blog/projects/wailing-wall/logs/08-tab-runtime-boundary/)는 갖췄지만, 동료가 쓰려면 사내에서 접근할 주소가 필요했다. 파일럿 서버를 Tencent CVM 한 대에 올리기로 했다.

## 컨테이너 하나와 SQLite 파일 하나

구성은 작게 유지했다. Docker Compose에는 `api` 서비스 하나만 둔다. PostgreSQL이나 Redis 컨테이너, Caddy·nginx 게이트웨이는 넣지 않았다. Fastify가 내부 3000 포트에 직접 서고, SQLite 파일은 CBS 데이터 디스크의 한 디렉터리를 통째로 바인드 마운트한다. `-wal`과 `-shm` 파일이 같은 디렉터리에 있어야 하기 때문이다.

이미지는 Linux 안에서 워크스페이스를 빌드한다. 런타임에는 빌드 산출물과 실행에 필요한 워크스페이스 의존성, 계약 파일을 담는다. 컨테이너는 비루트 `node` 사용자로 실행하고, `restart: unless-stopped`, 30초 정지 유예, `/healthz` healthcheck를 붙였다. `healthz`는 인증 없이 호출할 수 있고, 매번 SQLite에 `SELECT 1`을 실행해 성공하면 200, 실패하면 503을 돌려준다. 데이터베이스 경로와 원시 오류는 응답에 넣지 않는다.

TLS 종료와 도메인 연결은 저장소가 관리하지 않는다. Tencent TLS·CLB와 AWS Route 53을 운영자가 수동으로 설정하는 전제다. 그래서 이번 파일럿은 사내망 HTTP로만 열고, 공인 인터넷에 직접 노출하지 않는다. SQLite는 단일 writer이므로 `api`도 한 대만 띄운다.

## 사용자 테이블 대신 프로필 식별자

사용자 관리가 없는 상태에서 정적 Bearer 토큰을 계속 쓰면, 토큰을 발급하고 회수하는 절차가 필요해진다. 그래서 정적 토큰, 사용자별 토큰 파일, 키체인 읽기를 모두 걷어냈다. 대신 Aru Runtime이 이미 가진 프로필을 식별자로 바꾼다. 이메일은 trim·소문자로 정규화한 뒤 SHA-256 16진수로 해시해 `x-wall-member-id`로 보낸다. 소속은 slug를 우선 쓰고, 없으면 소속 ID를 `x-wall-organization-id`로 보낸다.

서버는 두 헤더가 모두 있고 형식이 맞을 때만 요청을 받는다. 이메일 원문은 서버·DB·로그에 저장하지 않고, 두 헤더는 로그에서 가린다. 프로필에 사용자·이메일·소속이 없으면 Runtime은 서버를 호출하지 않고 설정 실패로 안내한다.

이 방식은 인증이 아니다. 사내망 로드밸런서가 전달한다고 가정한 신원 주장을 신뢰하는 파일럿 식별이다. 로드밸런서와 `api` 포트를 사내망 밖에 노출하면 누구나 헤더를 위조해 다른 구성원이 될 수 있다. 공개 배포 전에는 Aru 접근 토큰 검증이나 조직 SSO로 바꿔야 한다.

## 플러그인 주소는 패키지에 넣었다

서버 주소를 사용자가 입력하는 설정 화면은 만들지 않았다. 플러그인 패키지에 포함되는 서버 origin 설정 파일로 주소를 바꾼다. 기본값은 기존 로컬 주소이고, ZIP을 만들 때 `WALL_SERVER_ORIGIN`으로 배포 주소를 주입한다. 이번 단계에서는 HTTPS 또는 loopback HTTP만 허용했다. 사내 IP의 HTTP는 아직 허용하지 않았고, 이 문제는 [다음 패키징 기록](/blog/projects/wailing-wall/logs/17-plugin-packaging-private-ip/)에서 다룬다.

## 확인한 것

로컬 Docker에서 이미지를 빌드하고 Compose로 띄워 `healthz` 200, 식별 헤더가 있는 벽 요청 200, 비루트 사용자, 단일 서비스 구성을 확인했다. 서버 테스트 71개, 플러그인 테스트 28개, 계약·타입·린트 검사가 통과했다.

그다음 실제 사내 CVM에 올렸다. 읽기 전용 배포 키로 저장소를 복제하고, CBS 디스크의 데이터 디렉터리와 환경 파일을 만든 뒤 `docker compose up -d --build`로 컨테이너를 띄웠다. 컨테이너는 healthy였고, 사내에서 `healthz`가 `{"status":"ok"}`를 돌려줬다. 컨테이너는 uid 1000으로 실행됐고 Docker는 부팅 시 자동 시작하게 해 두었다.

## 남은 것

확인한 것은 사내망에서 서버가 뜨고 healthz에 답하는 것까지다. 실제 CLB·TLS·Route 53은 구성하지 않았고, 도메인도 없다. 지금은 HTTP 평문이 사내망을 지나며, 로드밸런서가 헤더를 붙이는 구조도 아직 없다. 백업은 `sqlite3 .backup` 절차로 문서화했지만 복구 훈련은 하지 않았다. 여러 `api` 인스턴스가 같은 SQLite 파일을 쓰는 구성도 지원하지 않는다.

사용자 식별은 여전히 파일럿 수준이다. 조직 인증과 사내 오픈 전에 헤더 신뢰 경계를 실제 인증으로 바꿔야 한다.

---
title: "도메인 없이 사내 서버에 붙는 플러그인 패키지를 나눴다"
description: "사내 CVM의 HTTP 주소를 플러그인이 거부하던 문제를 풀고, 개발용 loopback과 배포용 사설 IP를 각각 주입하는 패키징 절차를 만든 기록. 사설 IPv4만 허용하고 공인 HTTP는 계속 막았다."
publishedAt: 2026-12-05T02:24:00+09:00
project: "wailing-wall"
kind: "build"
tags: ["배포", "Aru", "품질검증"]
draft: false
---

12월 4일 저녁, [사내 CVM에 올린 서버](/blog/projects/wailing-wall/logs/14-cvm-deployment-profile-identity/)는 healthy였다. 그런데 그 서버로 만든 플러그인 ZIP은 요청을 보내지 않았다. 서버 origin 검증이 HTTPS와 loopback HTTP만 허용했기 때문이다. 사내 서버는 도메인도 TLS도 없이 사설 IPv4의 HTTP 주소로 열려 있었다.

## HTTPS 아니면 loopback만 허용했다

처음 origin 규칙은 좁았다. HTTPS는 모두 허용하고, HTTP는 `127.0.0.1`, `localhost`, `[::1]` 같은 loopback만 허용했다. 공인 주소나 도메인의 HTTP를 허용하면 평문으로 식별 헤더와 기록이 오갈 수 있기 때문이다. 로컬 개발에서는 맞는 규칙이었지만, 사내망 파일럿 주소는 loopback이 아니어서 설정 실패로 끝났다.

## 사설 IPv4 HTTP만 예외로 뒀다

예외 범위는 사설 IPv4 대역으로 한정했다. `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`의 HTTP origin을 허용한다. loopback HTTP와 모든 HTTPS 허용은 유지한다. 공인 IPv4·도메인의 HTTP, 사용자 정보·query·fragment·경로가 붙은 origin은 계속 거부한다. 사설 대역도 평문이라는 사실은 변하지 않으므로, 서버를 사내망에만 노출하는 조건과 함께 문서에 적었다.

## 개발과 배포 패키지를 나눴다

패키징은 env 파일 두 개로 나눴다. 개발용은 loopback 주소를, 배포용은 사내 사설 주소를 담는다. `aru:pack:dev`와 `aru:pack:prod`가 각각의 파일을 읽어 빌드하고 ZIP을 만든다. ZIP 안의 `runtime-config.json`에는 선택한 origin 하나만 들어간다. 기존 `aru:build`와 `aru:pack`은 개발용 기본 동작을 유지한다.

배포 문서에는 평문 전송, 사내망 전용 노출, 주소가 바뀌면 env 파일을 고치고 다시 패키징해야 한다는 경계를 적었다. 설정 화면이나 origin 선택 UI는 만들지 않았다.

## 확인한 것

플러그인 테스트 28개가 사설 IPv4 HTTP 허용, 공인 HTTP 거부, HTTPS 허용, loopback 기본값, 잘못된 형식 거부를 확인했다. 배포용 ZIP의 `runtime-config.json`이 사내 주소를 담고, 이어서 만든 개발용 ZIP은 loopback 주소로 돌아오는 것도 실제 ZIP에서 확인했다. ZIP 브라우저 검사와 전체 검사도 통과했다.

## 남은 것

사내망 HTTP는 경로에서 내용을 읽을 수 있다. 지금은 사내망 노출을 전제로만 허용했고, 공인 인터넷에 HTTP로 열 계획은 없다. 도메인과 TLS가 준비되면 같은 환경 변수에 HTTPS 주소를 넣어 다시 패키징하면 된다. 서버 주소가 바뀔 때마다 ZIP을 다시 만들어야 하는 불편도 남아 있다. 실제 Aru에 배포 ZIP을 설치한 뒤의 종단 흐름은 이번 범위에서 확인하지 않았다.

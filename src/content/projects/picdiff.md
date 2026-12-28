---
title: "picdiff"
summary: "사진 원본과 보정본을 겹쳐 비교하고, 고칠 곳의 번호와 메모를 PDF로 정리하는 브라우저 도구"
status: "building"
startedAt: 2026-12-24
updatedAt: 2026-12-28
order: 6
links:
  website: "https://minimal1.github.io/picdiff/"
  repository: "https://github.com/minimal1/picdiff"
milestones:
  - label: "원본·보정본 비교와 메모, PDF 내보내기"
    state: "done"
  - label: "공개 웹 배포"
    state: "done"
  - label: "휴대폰 지원"
    state: "done"
  - label: "써 보며 다듬기"
    state: "current"
---

picdiff는 사진의 원본과 보정본을 겹쳐 비교하고, 고칠 곳에 번호와 메모를 붙이는 도구다. 정리한 내용은 PDF나 텍스트로 내보낸다. 웨딩 사진의 1차, 2차 보정본을 받고 추가 요청을 정리하려고 만들기 시작했다.

잘리거나 기울어진 보정본은 위치, 회전, 배율을 맞춰 겹친다. 설치 없이 웹 브라우저에서 쓰고, 폴더나 ZIP 파일을 골라 넣는다. 사진 처리와 PDF 저장은 브라우저 안에서 한다. JPG, PNG, WebP를 지원하며 최신 버전의 브라우저가 필요하다. 사진이 많으면 PC를 권한다.

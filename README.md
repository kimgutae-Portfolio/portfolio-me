# 마치노웹 한국어 시스템 개발 사이트

기존 사이트와 분리한 한국어 버전입니다. 메인, 프로젝트 11개, 개발 사례 3개, 칼럼 5개를 제공합니다.

## 로컬 미리보기

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

브라우저에서 `http://127.0.0.1:8765`를 엽니다.

## 새 도메인 배포

현재 `machinowebs-system` Vercel 프로젝트에 빌드 결과를 직접 업로드해 배포했습니다. Git 저장소 자동 배포는 연결되어 있지 않습니다. 소스 브랜치는 `codex/korean-standalone-site`이며, 저장소 쓰기 인증 후 별도 프로젝트에 연결할 수 있습니다.

- 배포 브랜치: `codex/korean-standalone-site`
- 배포 주소: `https://system.machinowebs.com`

- 빌드 명령: `python3 scripts/build.py`
- 출력 폴더: `dist`
- 환경 변수 `SITE_URL`: 실제 배포할 주소. `https://도메인` 형식이며 경로는 넣지 않습니다.
- 문의 이메일: `site.config.json`의 `contactEmail`. 현재 `info@machinowebs.com`입니다. 환경 변수 `CONTACT_EMAIL`로도 변경할 수 있습니다.

`site.config.json`의 `siteUrl`은 `https://system.machinowebs.com`으로 설정되어 있습니다. 빌드가 각 페이지의 canonical·공유 주소와 사이트맵을 해당 도메인으로 생성합니다. 배포 환경의 `SITE_URL`이 설정되어 있다면 그 값이 우선하므로 같은 주소인지 확인합니다.

Vercel 프로젝트의 도메인 설정에 `system.machinowebs.com`을 추가한 뒤, 도메인을 관리하는 DNS에 이름이 `system`인 CNAME 레코드를 등록합니다. 연결 대상은 Vercel이 해당 프로젝트에 표시하는 값을 사용합니다. 연결 확인 후 HTTPS 인증서 발급 상태를 확인합니다.

현재 Cloudflare에는 `system` → `b166c090055abb33.vercel-dns-017.com` CNAME이 DNS 전용·자동 TTL로 등록되어 있습니다. Vercel에서 도메인 상태가 `Valid Configuration`임을 확인했습니다.

직접 업데이트할 때는 `python3 scripts/build.py`로 생성한 `dist` 폴더를 Vercel Drop에서 기존 `machinowebs-system` 프로젝트로 배포합니다. 소스 폴더 전체를 업로드하지 않습니다.

공개 출력에는 사이트 실행에 필요한 파일만 포함합니다. 영업 자료, 디자인 문서, 이전 이미지, 저장소 설정은 복사하지 않습니다.

## 프로젝트 이미지

프로젝트 비밀유지를 위해 AI로 제작한 예시 화면을 사용합니다. 실제 고객의 화면이나 데이터는 포함하지 않습니다. 사용자의 요청에 따라 프로젝트별 기존 이미지 11종(`images/services/*-v2.png`)을 복원했으며, 이미지 안의 문자는 기존 버전을 유지합니다. 공유용 이미지는 `images/social-card.png`입니다.

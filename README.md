# 마치노웹 한국어 시스템 개발 사이트

기존 사이트와 분리한 한국어 버전입니다. 메인, 프로젝트 11개, 개발 사례 3개, 칼럼 5개를 제공합니다.

## 디자인과 로고

웹사이트 로고는 `images/brand/machinoweb-symbol.svg` 심볼과 실제 HTML 텍스트 `마치노웹`을 조합합니다. 공통 글꼴은 `korean.css`의 `--font-site`로 지정하며 메인 그래픽의 글씨도 같은 글꼴을 사용합니다. 기본 바탕은 `#F1F3F4`, 기본 글씨는 `#1C2328`이며, 콘텐츠는 흰색 면과 옅은 민트색 영역으로 구분합니다. 버튼과 핵심 포인트에는 `#147D67`을 사용합니다. 공유 이미지에 필요한 PNG 로고는 `scripts/generate_brand_assets.py`로 실제 글꼴을 렌더링합니다. [로고 제작 기록](docs/brand-logo.md)에 제작 방식을 기록했습니다.

공유 이미지는 둥근 테두리와 네 모서리의 부가 문구를 빼고 로고·분류·제목·설명을 한 방향으로 정렬했습니다. 사이트도 기울어진 화면과 불필요한 등장 효과, 반복되는 이미지 안내와 태그를 정리했습니다. 본문과 문의 버튼의 크기를 키우고 메인·프로젝트·사례·칼럼의 글자 크기와 색상을 통일했습니다.

## 메인 아래의 인터랙션

`home-experience.css`와 `home.js`에서 프로젝트 가로 쇼케이스, 보안 원칙 연결도, 스크롤에 따라 단계가 강조되는 진행 과정을 제공합니다. 프로젝트는 버튼·터치·키보드로 직접 넘기며 자동 전환하지 않습니다. 등장과 연결선 애니메이션은 화면에 들어올 때 실행하고, 시스템의 움직임 줄이기 설정에서는 생략합니다. 모바일에서는 고정된 진행 설명을 일반 흐름으로 풀어 스크롤을 가로채지 않습니다.

## 로컬 미리보기

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

브라우저에서 `http://127.0.0.1:8765`를 엽니다.

## 새 도메인 배포

`machinowebs-system` Vercel 프로젝트는 GitHub의 `kimgutae-Portfolio/portfolio-me` 저장소와 연결되어 있습니다. Production 환경의 Branch Tracking은 `codex/korean-standalone-site`입니다. 이 브랜치에 커밋을 푸시하면 Vercel이 자동으로 빌드하고, 성공한 배포에 `system.machinowebs.com`을 연결합니다.

- 배포 브랜치: `codex/korean-standalone-site`
- 배포 주소: `https://system.machinowebs.com`

- 빌드 명령: `python3 scripts/build.py`
- 출력 폴더: `dist`
- 환경 변수 `SITE_URL`: 실제 배포할 주소. `https://도메인` 형식이며 경로는 넣지 않습니다.
- 문의 이메일: `site.config.json`의 `contactEmail`. 현재 `info@machinowebs.com`입니다. 환경 변수 `CONTACT_EMAIL`로도 변경할 수 있습니다.

`site.config.json`의 `siteUrl`은 `https://system.machinowebs.com`으로 설정되어 있습니다. 빌드가 각 페이지의 canonical·공유 주소와 사이트맵을 해당 도메인으로 생성합니다. 배포 환경의 `SITE_URL`이 설정되어 있다면 그 값이 우선하므로 같은 주소인지 확인합니다.

Vercel 프로젝트의 도메인 설정에 `system.machinowebs.com`을 추가한 뒤, 도메인을 관리하는 DNS에 이름이 `system`인 CNAME 레코드를 등록합니다. 연결 대상은 Vercel이 해당 프로젝트에 표시하는 값을 사용합니다. 연결 확인 후 HTTPS 인증서 발급 상태를 확인합니다.

현재 Cloudflare에는 `system` → `b166c090055abb33.vercel-dns-017.com` CNAME이 DNS 전용·자동 TTL로 등록되어 있습니다. Vercel에서 도메인 상태가 `Valid Configuration`임을 확인했습니다.

일반 업데이트는 작업 브랜치에서 커밋한 뒤 `git push origin codex/korean-standalone-site`로 진행합니다. 빌드 명령과 출력 폴더는 저장소 루트의 `vercel.json`을 사용합니다. Vercel의 Deployments에서 해당 커밋이 Production · Ready 상태인지 확인합니다. 다른 브랜치는 Preview 환경으로 구분됩니다.

수동 배포가 필요할 때만 `python3 scripts/build.py`로 생성한 `dist` 폴더를 Vercel Drop에서 기존 `machinowebs-system` 프로젝트로 업로드합니다. 소스 폴더 전체를 업로드하지 않습니다.

공개 출력에는 사이트 실행에 필요한 파일만 포함합니다. 영업 자료, 디자인 문서, 이전 이미지, 저장소 설정은 복사하지 않습니다.

## 방문 통계

Vercel Web Analytics는 `@vercel/analytics`의 일반 웹사이트용 `inject()`로 연결합니다. `analytics.js`를 esbuild로 묶어 공개 페이지 11개에 한 번씩 삽입합니다. `VERCEL_ENV=production`인 배포에서만 활성화하여 로컬·Preview 방문은 집계하지 않습니다. 방문 통계는 Vercel 프로젝트의 Analytics에서 확인합니다.

Vercel은 `npm ci --include=dev`로 고정된 버전의 의존성을 설치한 뒤 기존 Python 빌드를 실행합니다. 로컬에서 공개 배포와 같은 결과를 확인하려면 다음 명령을 사용합니다.

```sh
npm ci
VERCEL_ENV=production npm run build
npm test
```

## 프로젝트 소개 방식

프로젝트용 AI 예시 이미지는 사이트와 공개 빌드에서 제외했습니다. 메인은 큰 소개 문구와 수동 전환 가능한 세 가지 개발 방식, 다섯 가지 프로젝트의 반복 작업과 처리 흐름으로 구성합니다. 프로젝트 목록 11개와 상세 사례는 주요 기능 및 처리 순서를 설명하며 실제 고객 정보·운영 화면을 공개하지 않습니다. 기존 원본 이미지는 저장소에 보존하지만 배포하지 않습니다.

## URL 공유 미리보기

11개 페이지마다 마치노웹 이름, 제목, 설명과 1200×630 PNG 공유 이미지를 설정합니다. 이미지 원본은 `images/social`에 있으며, 빌드에서 파일 내용에 따른 해시를 파일명에 넣어 메신저 이미지 캐시를 구분합니다. 생성 스크립트는 `scripts/generate_social_cards.py`입니다. 이미지 재생성에는 Pillow와 한국어 글꼴이 필요합니다. 일반 배포에서는 저장된 이미지를 사용하며, 방문 통계 코드만 npm 의존성으로 빌드합니다.

공개 페이지는 `/systems`, `/column/excel-to-system`처럼 확장자 없는 주소를 사용합니다. 내부 링크, canonical, `og:url`, 구조화 데이터와 사이트맵도 같은 주소를 사용합니다. 이전 `.html` 링크는 Vercel의 clean URL 기능으로 연결됩니다.

플랫폼에서 이미 수집한 URL은 이전 미리보기가 남을 수 있습니다. 카카오톡에서는 [URL 메타정보 관리 도구](https://developers.kakao.com/tool/debugger/sharing)에서 확인·초기화할 수 있습니다. 메신저·블로그가 실제로 보여 주는 레이아웃과 갱신 시점은 각 플랫폼에 따라 다릅니다. 검색 결과에 등록되는 것은 공유 미리보기 설정과 별도입니다.

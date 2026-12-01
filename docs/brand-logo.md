# 마치노웹 로고와 글꼴

2026-12-01: 웹사이트의 로고 글자를 이미지에서 분리해 HTML 텍스트로 표시합니다. 메인 업무 흐름 그래픽의 글씨 역시 HTML/CSS로 표시하며 종이와 함께 기울이지 않습니다.

- 공통 글꼴: `korean.css`의 `--font-site` (`Apple SD Gothic Neo`, `Malgun Gothic`, `Noto Sans KR`, sans-serif)
- 웹 로고: `images/brand/machinoweb-symbol.svg` + `.logo-wordmark` HTML 텍스트
- 배경: #F1F3F4
- 기본 글씨: #1C2328
- 공유 이미지용 PNG 로고: `images/brand/machinoweb-logo.png` (1000×233, 투명 배경)
- 로고 미리보기: `images/brand/logo-preview.png` (1200×400)
- 파비콘: `images/brand/favicon-32.png`
- 모바일 아이콘: `images/brand/apple-touch-icon.png`

공유 미리보기는 이미지 파일이 필요하므로, 같은 실제 한글 글꼴로 `scripts/generate_brand_assets.py`와 `scripts/generate_social_cards.py`에서 렌더링합니다. 글꼴 파일 자체는 배포하지 않습니다. 웹사이트의 글꼴 표시에는 기기에 설치된 공통 글꼴 목록을 사용합니다.

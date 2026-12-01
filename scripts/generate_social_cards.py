"""공유용 타이포그래피 카드 생성. Pillow와 한국어 글꼴이 필요합니다.

글꼴 경로는 SOCIAL_FONT 환경 변수로 지정할 수 있습니다.
이미지는 저장소에 포함되므로 일반 사이트 빌드에는 Pillow가 필요하지 않습니다.
"""
from pathlib import Path
import os
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
FONT = os.environ.get('SOCIAL_FONT', '/System/Library/Fonts/AppleSDGothicNeo.ttc')
CARDS = [
    ('home', '업무 시스템 개발', '회사에서 쓰는 시스템,\n업무에 맞춰 만듭니다.', '재고 관리부터 예약 접수, 청구서 발행까지'),
    ('systems', '프로젝트', '업무를 바꾸는\n11가지 시스템', '결제와 예약부터 사내 관리, 판매 연동까지'),
    ('column', '업무 개선 가이드', '시스템 도입 전에\n함께 살펴볼 이야기', '엑셀 전환 · 개발 견적 · 재고 · 예약 · 보안'),
    ('inventory-management', '개발 사례 · 재고 관리', '흩어진 재고 정보를\n한곳에서 관리합니다.', '입출고 기록 · 현재 재고 · 부족 알림 · 보고서'),
    ('line-reservation', '개발 사례 · 예약 관리', '예약 접수부터 알림까지\n하나로 연결합니다.', '예약 일정 · 중복 방지 · 자동 안내'),
    ('cross-border-ecommerce', '개발 사례 · 판매 연동', '상품 정보부터 판매까지\n해외 판매를 자동화합니다.', '상품 수집 · 출품 · 가격과 재고 연동'),
    ('business-system-security-checklist', '칼럼 · 보안', '업무 시스템 도입 전\n보안 점검표', '접근 권한 · 작업 기록 · 백업 복원 · 운영 지원'),
    ('line-reservation-automation', '칼럼 · 예약 관리', 'LINE 예약 시스템\n도입 전에 정할 5가지', '예약 시간 · 확정 기준 · 중복 방지 · 알림'),
    ('excel-to-system', '칼럼 · 업무 개선', '엑셀에서 시스템으로\n전환할 때 확인할 것', '반복 입력과 대조를 줄이는 전환 기준과 절차'),
    ('system-development-cost', '칼럼 · 개발 비용', '개발 견적을 볼 때\n확인해야 할 항목', '기능 범위 · 데이터 이전 · 유지보수 · 완료 기준'),
    ('inventory-system-requirements', '칼럼 · 재고 관리', '재고 관리 시스템,\n도입 전에 정할 5가지', '관리 대상 · 기록 시점 · 수량 기준 · 전환 방법'),
]


def font(size, bold=False):
    return ImageFont.truetype(FONT, size, index=6 if bold else 0)


def generate():
    output = ROOT / 'images/social'
    output.mkdir(parents=True, exist_ok=True)
    for slug, category, title, subtitle in CARDS:
        image = Image.new('RGB', (1200, 630), '#F1F3F4')
        draw = ImageDraw.Draw(image)
        logo = Image.open(ROOT / 'images/brand/machinoweb-logo.png').convert('RGBA')
        logo.thumbnail((245, 62), Image.Resampling.LANCZOS)
        image.paste(logo, (87, 77), logo)
        draw.line((88, 156, 1112, 156), fill='#D3DBE0', width=2)
        draw.text((88, 202), category, font=font(25), fill='#5E6972')
        # One reading column; no corner labels or repeated service footer.
        title_font = font(62, True)
        if max(draw.textlength(line, font=title_font) for line in title.split('\n')) > 1010:
            title_font = font(55, True)
        draw.multiline_text((83, 269), title, font=title_font,
                            fill='#1C2328', spacing=17)
        draw.text((88, 493), subtitle, font=font(29), fill='#5E6972')
        image.save(output / f'{slug}.png', optimize=True)
    print(f'{len(CARDS)}개 공유 이미지 생성 완료')


if __name__ == '__main__':
    generate()

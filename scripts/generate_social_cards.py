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
    ('home', '맞춤형 업무 시스템 개발', '우리 업무에 맞는\n시스템을 만듭니다.', '재고 · 예약 · 청구 · 반복 업무 자동화'),
    ('systems', '프로젝트', '업무를 바꾸는\n11가지 시스템', '결제와 예약부터 사내 관리, 판매 연동까지'),
    ('column', '업무 개선 가이드', '시스템 도입 전에\n함께 살펴볼 이야기', '엑셀 전환 · 개발 견적 · 재고 · 예약 · 보안'),
    ('inventory-management', '개발 사례 · 재고 관리', '흩어진 재고 정보를\n한곳에서 관리합니다.', '입출고 기록 · 현재 재고 · 부족 알림 · 보고서'),
    ('line-reservation', '개발 사례 · 예약 관리', '예약 접수부터 알림까지\n하나로 연결합니다.', '예약 일정 · 중복 방지 · 자동 안내'),
    ('cross-border-ecommerce', '개발 사례 · 판매 연동', '상품 정보부터 판매까지\n해외 판매를 자동화합니다.', '상품 수집 · 출품 · 가격과 재고 연동'),
    ('business-system-security-checklist', '칼럼 · 보안', '업무 시스템 도입 전\n보안 점검표', '접근 권한 · 작업 기록 · 백업 복원 · 운영 지원'),
    ('line-reservation-automation', '칼럼 · 예약 관리', 'LINE 예약 시스템\n도입 전에 정할 5가지', '예약 시간 · 확정 기준 · 중복 방지 · 알림'),
    ('excel-to-system', '칼럼 · 업무 개선', '엑셀에서 시스템으로,\n언제 바꾸면 좋을까요?', '반복 입력과 대조를 줄이는 전환 기준과 절차'),
    ('system-development-cost', '칼럼 · 개발 비용', '시스템 개발 견적,\n무엇을 확인해야 할까요?', '기능 범위 · 데이터 이전 · 유지보수 · 완료 기준'),
    ('inventory-system-requirements', '칼럼 · 재고 관리', '재고 관리 시스템,\n도입 전에 정할 5가지', '관리 대상 · 기록 시점 · 수량 기준 · 전환 방법'),
]


def font(size, bold=False):
    return ImageFont.truetype(FONT, size, index=6 if bold else 4)


def generate():
    output = ROOT / 'images/social'
    output.mkdir(parents=True, exist_ok=True)
    for slug, category, title, subtitle in CARDS:
        image = Image.new('RGB', (1200, 630), '#f3f5ed')
        draw = ImageDraw.Draw(image)
        draw.rounded_rectangle((38, 38, 1162, 592), radius=26,
                               fill='#fbfcf7', outline='#d7dfd0', width=2)
        draw.text((88, 79), '마치노웹', font=font(38, True), fill='#204d35')
        draw.text((1110, 91), category, font=font(25), fill='#657e5c', anchor='ra')
        # Generous margins keep the title legible when previews crop to 2:1.
        title_font = font(61, True)
        if max(draw.textlength(line, font=title_font) for line in title.split('\n')) > 1010:
            title_font = font(55, True)
        draw.multiline_text((88, 202), title, font=title_font,
                            fill='#204d35', spacing=18)
        draw.text((91, 411), subtitle, font=font(29), fill='#62785a')
        draw.line((90, 488, 1110, 488), fill='#d7dfd0', width=2)
        draw.text((91, 521), 'system.machinowebs.com', font=font(25), fill='#204d35')
        draw.text((1110, 521), '업무 시스템 개발 · 업무 자동화',
                  font=font(22), fill='#62785a', anchor='ra')
        image.save(output / f'{slug}.png', optimize=True)
    print(f'{len(CARDS)}개 공유 이미지 생성 완료')


if __name__ == '__main__':
    generate()

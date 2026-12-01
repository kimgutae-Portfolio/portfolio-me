"""실제 한글 글꼴과 둥근 선 심볼로 브랜드 PNG를 렌더링합니다.

글꼴 파일은 배포하지 않습니다. BRAND_FONT 환경 변수로 로컬 글꼴을 지정할 수 있습니다.
"""
from pathlib import Path
import os
from PIL import Image, ImageDraw, ImageFont
ROOT = Path(__file__).resolve().parents[1]
FONT = os.environ.get('BRAND_FONT', '/System/Library/Fonts/AppleSDGothicNeo.ttc')
COLOR = '#1C2328'

def symbol(size):
    factor = 4
    image = Image.new('RGBA', (size * factor, size * factor))
    draw = ImageDraw.Draw(image)
    scale = size * factor / 100
    def box(coords): return tuple(round(x * scale) for x in coords)
    # Two gently rounded, connected work modules. No generated lettering.
    draw.rounded_rectangle(box((10, 10, 66, 66)), radius=round(13*scale), outline=COLOR, width=round(7*scale))
    draw.rounded_rectangle(box((35, 35, 91, 91)), radius=round(13*scale), fill=(0,0,0,0), outline=COLOR, width=round(7*scale))
    # Make the overlap transparent, keeping the same line geometry.
    draw.rounded_rectangle(box((42, 42, 84, 84)), radius=round(6*scale), fill=(0,0,0,0))
    return image.resize((size,size), Image.Resampling.LANCZOS)

def generate():
    output = ROOT/'images/brand'
    logo = Image.new('RGBA', (1000,233))
    mark = symbol(185)
    logo.alpha_composite(mark,(5,24))
    font = ImageFont.truetype(FONT, 161, index=2)
    draw = ImageDraw.Draw(logo)
    text='마치노웹'; bounds=draw.textbbox((0,0),text,font=font)
    draw.text((225,(233-(bounds[3]-bounds[1]))//2-bounds[1]-2),text,font=font,fill=COLOR,stroke_width=0)
    bbox=logo.getbbox()
    logo=logo.crop((0,0,bbox[2]+14,233))
    # Keep the navbar's original intrinsic dimensions, with correct proportions.
    final=Image.new('RGBA',(1000,233))
    logo.thumbnail((1000,233),Image.Resampling.LANCZOS)
    final.alpha_composite(logo,((1000-logo.width)//2,0))
    final.save(output/'machinoweb-logo.png',optimize=True)
    preview=Image.new('RGB',(1200,400),'#F1F3F4')
    preview.paste(final,(100,84),final)
    preview.save(output/'logo-preview.png',optimize=True)
    for size,name in [(32,'favicon-32.png'),(180,'apple-touch-icon.png')]:
        icon=Image.new('RGBA',(size,size),'#F1F3F4');icon.alpha_composite(symbol(size));icon.save(output/name,optimize=True)
    print('로고·미리보기·아이콘 생성 완료')
if __name__=='__main__':generate()

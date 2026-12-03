"""한국어 사이트의 공개 파일과 도메인별 검색 설정을 생성합니다."""
from pathlib import Path
from urllib.parse import urlsplit
from html import escape
import argparse
import json
import hashlib
import os
import re
import shutil
import subprocess
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
PAGES = [
    'index.html', 'systems.html', 'column.html',
    'cases/inventory-management.html', 'cases/line-reservation.html',
    'cases/cross-border-ecommerce.html',
    'column/business-system-security-checklist.html',
    'column/line-reservation-automation.html', 'column/excel-to-system.html',
    'column/system-development-cost.html', 'column/inventory-system-requirements.html',
]
ASSETS = [
    'service.css', 'mobile-contact.css', 'home.css', 'home-experience.css', 'systems.css',
    'korean.css', 'systems.js', 'home.js', 'cases/case.css',
    'column/column.css', 'images/brand/machinoweb-symbol.svg',
    'images/brand/machinoweb-logo.png',
    'images/brand/favicon-32.png', 'images/brand/apple-touch-icon.png',
]


def page_path(page):
    return '/' if page == 'index.html' else '/' + page.removesuffix('.html')


def build(output):
    config = json.loads((ROOT / 'site.config.json').read_text())
    site_url = os.environ.get('SITE_URL', config['siteUrl']).strip().rstrip('/')
    email = os.environ.get('CONTACT_EMAIL', config['contactEmail']).strip()
    if site_url:
        url = urlsplit(site_url)
        if url.scheme != 'https' or not url.hostname or url.username or url.password or url.path or url.query or url.fragment:
            raise ValueError('SITE_URL에는 https://도메인 형식의 주소를 지정하세요.')
    if not re.fullmatch(r'[^\s<>"@]+@[^\s<>"@]+\.[^\s<>"@]+', email):
        raise ValueError('문의 이메일 주소를 확인하세요.')
    output = output.resolve()
    if output == ROOT or output in ROOT.parents or output.is_symlink():
        raise ValueError('소스 폴더를 출력 대상으로 사용할 수 없습니다.')
    if output.exists():
        shutil.rmtree(output)
    output.mkdir(parents=True)

    # Keep local development and preview visits out of production analytics.
    analytics_script = ''
    if os.environ.get('VERCEL_ENV') == 'production':
        bundle = subprocess.run(
            ['node', str(ROOT / 'scripts/build-analytics.mjs')],
            cwd=ROOT, check=True, capture_output=True,
        ).stdout
        digest = hashlib.sha256(bundle).hexdigest()[:12]
        public = Path('assets') / f'analytics-{digest}.js'
        (output / public).parent.mkdir(parents=True, exist_ok=True)
        (output / public).write_bytes(bundle)
        analytics_script = f'  <script defer src="/{public.as_posix()}"></script>\n'

    # Copy only public assets, excluding research and old brand artwork.
    assets = ASSETS
    for asset in assets:
        target = output / asset
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(ROOT / asset, target)

    # A changed image gets a new URL, including for messenger image caches.
    social_images = {}
    for source in sorted((ROOT / 'images/social').glob('*.png')):
        digest = hashlib.sha256(source.read_bytes()).hexdigest()[:12]
        public = Path('images/social') / f'{source.stem}-{digest}.png'
        target = output / public
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source, target)
        social_images['/' + source.relative_to(ROOT).as_posix()] = '/' + public.as_posix()
    # Older link previews may still request the previous shared image URL.
    shutil.copy2(ROOT / 'images/social/home.png', output / 'images/social-card.png')

    def absolute(value):
        if isinstance(value, dict):
            return {k: absolute(v) for k, v in value.items()}
        if isinstance(value, list):
            return [absolute(v) for v in value]
        if isinstance(value, str) and value.startswith('/'):
            return site_url + value.removesuffix('.html')
        return value

    for page in PAGES:
        text = (ROOT / page).read_text().replace(config['contactEmail'], email)
        for source, public in social_images.items():
            text = text.replace(source, public)
        # Match Vercel's extensionless public URLs without a redirect hop.
        text = re.sub(r'(href=")(/[^"?]*?)\.html(?=[?#"])', r'\1\2', text)
        if site_url:
            path = page_path(page)
            url = escape(site_url + path, quote=True)
            meta = f'  <link rel="canonical" href="{url}">\n  <meta property="og:url" content="{url}">\n'
            text = text.replace('</head>', meta + '</head>')
            text = re.sub(r'(<meta (?:property="og:image(?::secure_url)?"|name="twitter:image") content=")(/[^\"]+)', lambda m: m[1] + site_url + m[2], text)
            text = re.sub(r'(<script type="application/ld\+json">)(.*?)(</script>)', lambda m: m[1] + json.dumps(absolute(json.loads(m[2])), ensure_ascii=False) + m[3], text, flags=re.S)
        else:
            def omit_url(match):
                data = json.loads(match[2])
                data.pop('url', None)
                return match[1] + json.dumps(data, ensure_ascii=False) + match[3]
            text = re.sub(r'(<script type="application/ld\+json">)(.*?)(</script>)', omit_url, text, flags=re.S)
        # Updated Korean UI labels must not reuse a previously cached script.
        def versioned_asset(match):
            asset = ROOT / match[2].lstrip('/')
            digest = hashlib.sha256(asset.read_bytes()).hexdigest()[:12]
            return match[1] + match[2] + '?v=' + digest + match[3]
        text = re.sub(r'((?:href|src)=")(/[^"?]+\.(?:css|js))(")', versioned_asset, text)
        if analytics_script:
            text = text.replace('</body>', analytics_script + '</body>')
        target = output / page
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(text)

    robots = 'User-agent: *\nAllow: /\n'
    if site_url:
        ns = 'http://www.sitemaps.org/schemas/sitemap/0.9'
        ET.register_namespace('', ns)
        sitemap = ET.Element(f'{{{ns}}}urlset')
        for page in PAGES:
            entry = ET.SubElement(sitemap, f'{{{ns}}}url')
            ET.SubElement(entry, f'{{{ns}}}loc').text = site_url + page_path(page)
            ET.SubElement(entry, f'{{{ns}}}lastmod').text = '2026-12-01'
        ET.ElementTree(sitemap).write(output / 'sitemap.xml', encoding='UTF-8', xml_declaration=True)
        robots += f'\nSitemap: {site_url}/sitemap.xml\n'
    (output / 'robots.txt').write_text(robots)
    print(f'한국어 사이트 {len(PAGES)}개 페이지 생성 완료: {output}')
    if not site_url:
        print('도메인 미정: SITE_URL을 지정하면 canonical·공유 주소·사이트맵이 생성됩니다.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, default=ROOT / 'dist')
    build(parser.parse_args().output)

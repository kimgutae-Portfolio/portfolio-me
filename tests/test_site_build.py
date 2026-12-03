"""한국어 사이트의 링크·도메인·공개 파일 범위를 확인합니다."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote
import json
import os
import re
import subprocess
import struct
import tempfile
import unittest
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]


class Page(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.elements = []
        self.ids = set()
        self.in_json = False
        self.json_text = ''
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        self.elements.append((tag, attrs))
        if 'id' in attrs:
            self.ids.add(attrs['id'])
        if tag == 'script' and attrs.get('type') == 'application/ld+json':
            self.in_json = True
            self.json_text = ''

    def handle_data(self, data):
        if self.in_json:
            self.json_text += data

    def handle_endtag(self, tag):
        if tag == 'script' and self.in_json:
            json.loads(self.json_text)
            self.in_json = False


class SiteBuildTest(unittest.TestCase):
    def build(self, output, url='', email='info@machinowebs.com', deployment=''):
        env = {**os.environ, 'SITE_URL': url, 'CONTACT_EMAIL': email,
               'VERCEL_ENV': deployment}
        subprocess.run(['python3', str(ROOT / 'scripts/build.py'), '--output', str(output)],
                       env=env, check=True, capture_output=True, text=True)

    def test_production_analytics_on_every_page_without_preview_tracking(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder) / 'site'
            self.build(root, deployment='production')
            sources = set()
            pages = list(root.rglob('*.html'))
            self.assertEqual(len(pages), 11)
            for file in pages:
                scripts = [attrs for tag, attrs in Page(file.read_text()).elements
                           if tag == 'script' and attrs.get('src', '').startswith('/assets/analytics-')]
                self.assertEqual(len(scripts), 1, file)
                self.assertIn('defer', scripts[0])
                sources.add(scripts[0]['src'])
            self.assertEqual(len(sources), 1)
            bundle = root / sources.pop().lstrip('/')
            # Execute the browser bundle twice to check SDK initialization and
            # duplicate protection without a module runtime in the browser.
            subprocess.run(['node', '-e', '''
                const fs = require('node:fs');
                const vm = require('node:vm');
                const assert = require('node:assert/strict');
                const scripts = [];
                const context = vm.createContext({ window: {}, document: {
                    head: {
                        querySelector: () => scripts[0],
                        appendChild: script => scripts.push(script),
                    },
                    createElement: () => ({ dataset: {} }),
                }});
                const code = fs.readFileSync(process.argv[1], 'utf8');
                vm.runInContext(code, context);
                vm.runInContext(code, context);
                assert.equal(scripts.length, 1);
                assert.equal(scripts[0].src, '/_vercel/insights/script.js');
                assert.equal(scripts[0].defer, true);
                assert.equal(scripts[0].dataset.sdkn, '@vercel/analytics');
                assert.equal(typeof context.window.va, 'function');
            ''', str(bundle)], check=True, capture_output=True, text=True)
            for deployment in ('', 'preview', 'development'):
                self.build(root, deployment=deployment)
                self.assertFalse(list(root.glob('assets/analytics-*.js')))
                for file in root.rglob('*.html'):
                    self.assertNotIn('/assets/analytics-', file.read_text())

    def test_korean_pages_and_internal_links(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder) / 'site'
            self.build(root)
            pages = {}
            for file in root.rglob('*.html'):
                text = file.read_text()
                self.assertIn('lang="ko"', text)
                self.assertNotRegex(text, r'KGT|gutae\.dev|堺|大阪|사카이|오사카|[ぁ-ゟ゠-ヿ一-鿿]|lin\.ee|line\.me')
                pages[file.relative_to(root).as_posix()] = Page(text)
            self.assertEqual(len(pages), 11)
            for filename, page in pages.items():
                for tag, attrs in page.elements:
                    for attr in ('href', 'src'):
                        value = attrs.get(attr, '')
                        url = urlsplit(value)
                        if value.startswith('mailto:'):
                            self.assertEqual(url.path, 'info@machinowebs.com')
                            self.assertNotRegex(unquote(value), '[ぁ-ゟ゠-ヿ一-鿿]')
                        if not value or url.scheme or value.startswith('//'):
                            continue
                        path = url.path
                        target = filename if not path else ('index.html' if path == '/' else path.lstrip('/'))
                        if not (root / target).is_file():
                            target += '.html'
                        self.assertTrue((root / target).is_file(), (filename, value))
                        if url.fragment and target in pages:
                            self.assertIn(url.fragment, pages[target].ids, (filename, value))
            scripts = (root / 'systems.js').read_text()
            self.assertIn('${visible}개 프로젝트', scripts)
            self.assertNotRegex(scripts, '[ぁ-ゟ゠-ヿ一-鿿]')
            self.assertIn('systems.js?v=', (root / 'systems.html').read_text())
            self.assertFalse((root / 'images/services').exists())
            for file in root.rglob('*.html'):
                self.assertNotRegex(file.read_text(), r'images/services/|AI로 제작|imagePreview|예시 화면 확대')
            for image in (root / 'images').rglob('*.svg'):
                ET.parse(image)
                self.assertNotRegex(image.read_text(), '[ぁ-ゟ゠-ヿ一-鿿]|KGT')
            for excluded in ('sales', 'docs', '.git', 'site.config.json', 'scripts', 'images/previews'):
                self.assertFalse((root / excluded).exists(), excluded)
            self.assertFalse((root / 'sitemap.xml').exists())
            self.assertNotIn('canonical', (root / 'index.html').read_text())

    def test_new_domain_and_email_override(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder) / 'site'
            self.build(root, 'https://preview.example.test', 'contact@example.test')
            for file in root.rglob('*.html'):
                page = Page(file.read_text())
                path = '/' if file.name == 'index.html' else '/' + file.relative_to(root).as_posix().removesuffix('.html')
                canon = [attrs['href'] for tag, attrs in page.elements if attrs.get('rel') == 'canonical']
                self.assertEqual(canon, ['https://preview.example.test' + path])
                for tag, attrs in page.elements:
                    if attrs.get('property') == 'og:image':
                        self.assertTrue(attrs['content'].startswith('https://preview.example.test/'))
                    if attrs.get('href', '').startswith('mailto:'):
                        self.assertEqual(urlsplit(attrs['href']).path, 'contact@example.test')
            self.assertEqual(len(ET.parse(root / 'sitemap.xml').getroot()), 11)
            self.assertIn('https://preview.example.test/sitemap.xml', (root / 'robots.txt').read_text())

    def test_share_previews_have_public_images_and_matching_urls(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder) / 'site'
            origin = 'https://system.machinowebs.com'
            self.build(root, origin)
            images = set()
            for file in root.rglob('*.html'):
                page = Page(file.read_text())
                meta = {attrs.get('property', attrs.get('name')): attrs.get('content')
                        for tag, attrs in page.elements if tag == 'meta'}
                canon = [attrs['href'] for tag, attrs in page.elements if attrs.get('rel') == 'canonical']
                self.assertEqual(meta['og:url'], canon[0])
                self.assertFalse(meta['og:url'].endswith('.html'))
                self.assertEqual(meta['og:site_name'], '마치노웹')
                self.assertIn('마치노웹', meta['og:title'])
                self.assertEqual(meta['og:image'], meta['og:image:secure_url'])
                self.assertEqual(meta['og:image'], meta['twitter:image'])
                self.assertEqual(meta['og:image:type'], 'image/png')
                self.assertEqual(meta['twitter:card'], 'summary_large_image')
                self.assertTrue(meta['og:image:alt'])
                self.assertTrue(meta['twitter:image:alt'])
                self.assertTrue(meta['og:image'].startswith(origin + '/images/social/'))
                image = root / urlsplit(meta['og:image']).path.lstrip('/')
                data = image.read_bytes()
                self.assertEqual(data[:8], b'\x89PNG\r\n\x1a\n')
                self.assertEqual(struct.unpack('>II', data[16:24]), (1200, 630))
                self.assertGreater(len(data), 5000)
                self.assertLess(len(data), 500000)
                images.add(meta['og:image'])
            self.assertEqual(len(images), 11)
            self.assertEqual((root / 'images/social-card.png').read_bytes(),
                             (ROOT / 'images/social/home.png').read_bytes())


if __name__ == '__main__':
    unittest.main()

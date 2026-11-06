#!/usr/bin/env python3
"""
Chạy tất cả scraper: Chợ Tốt + GoFundMe
Output: data/chotot_products.json + data/gofundme_campaigns.json

Cách chạy:
    cd backend/src/scripts/scrapers
    python run_all.py
"""
import subprocess
import sys
import os

os.chdir(os.path.dirname(os.path.abspath(__file__)))

print('=' * 60)
print('  REGIVE — CÀO DỮ LIỆU THẬT TỪ WEBSITE')
print('=' * 60)
print()

scripts = [
    ('scrape_chotot.py', 'Chợ Tốt (sản phẩm second-hand)'),
    ('scrape_gofundme.py', 'GoFundMe (chiến dịch từ thiện)'),
]

for script, desc in scripts:
    print(f'\n>>> Chạy {desc}...')
    print('-' * 40)
    result = subprocess.run([sys.executable, script], capture_output=False)
    if result.returncode != 0:
        print(f'  ✗ Lỗi khi chạy {script}')
    print()

print('=' * 60)
print('  HOÀN TẤT CÀO DỮ LIỆU')
print('  Tiếp theo chạy: cd backend && npm run seed:scraped')
print('=' * 60)

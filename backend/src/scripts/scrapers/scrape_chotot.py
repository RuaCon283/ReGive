#!/usr/bin/env python3
"""
Script Python cào dữ liệu sản phẩm second-hand từ Chợ Tốt
API: https://gateway.chotot.com/v1/public/ad-listing

Cách chạy:
    cd backend/src/scripts/scrapers
    python scrape_chotot.py

Output: chotot_products.json
"""

import requests
import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')

import json
import time
import re
import os
from bs4 import BeautifulSoup

# ─── CONFIG ──────────────────────────────────────────────────────────────────
OUTPUT_FILE = os.path.join(os.path.dirname(__file__), '..', 'data', 'chotot_products.json')
CHOTOT_API = 'https://gateway.chotot.com/v1/public/ad-listing'

# Categories trên Chợ Tốt (category_id → category ReGive)
CATEGORIES = {  # Reduced for speed
    # Thời trang
    2100: 'clothing', 2101: 'clothing', 2102: 'clothing', 2103: 'clothing',
    2104: 'clothing', 2105: 'clothing', 2106: 'clothing',
    # Điện tử
    1000: 'electronics', 1001: 'electronics', 1002: 'electronics',
    1003: 'electronics', 1004: 'electronics', 1005: 'electronics',
    # Sách, văn phòng phẩm
    63: 'books', 64: 'books',
    # Túi xách, vali
    2200: 'bags', 2201: 'bags',
    # Đồ chơi
    3000: 'toys', 3001: 'toys', 3002: 'toys',
    # Đồ gia dụng
    4000: 'home', 4001: 'home', 4002: 'home', 4003: 'home',
    4004: 'home', 4005: 'home', 4006: 'home',
}

# Regions (2 = TP.HCM, 3 = Hà Nội, ...)
REGIONS = [2]  # Only TP.HCM for speed

# Từ khóa cần loại bỏ (không phải sản phẩm second-hand)
SKIP_KEYWORDS = [
    'tuyển', 'tuyển dụng', 'căn hộ', 'chung cư', 'nhà đất', 'đất nền',
    'cho thuê', 'oto', 'ô tô', 'xe tải', 'xe máy', 'cu gáy', 'chim cảnh',
    'chó', 'mèo', 'thú cưng', 'sim số', 'vé máy bay',
]

HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'application/json',
    'Accept-Language': 'vi-VN,vi;q=0.9',
}

# ─── HELPERS ─────────────────────────────────────────────────────────────────

def clean_html(text):
    """Loại bỏ HTML tags"""
    if not text:
        return ''
    return BeautifulSoup(text, 'lxml').get_text(separator=' ', strip=True)

def parse_price(price_str):
    """Parse giá từ string sang int"""
    if isinstance(price_str, (int, float)):
        return int(price_str)
    if not price_str:
        return 0
    cleaned = re.sub(r'[^\d]', '', str(price_str))
    return int(cleaned) if cleaned else 0

def detect_category_from_title(title):
    """Detect category từ tiêu đề vì API không trả về category_id chính xác"""
    t = title.lower()
    if any(w in t for w in ['áo', 'quần', 'giày', 'váy', 'đầm', 'áo khoác', 'sneaker', 'hoodie', 'polo', 'sơ mi', 'len', 'jeans', 'thun']):
        return 'clothing'
    if any(w in t for w in ['điện thoại', 'iphone', 'samsung', 'laptop', 'macbook', 'ipad', 'tai nghe', 'loa', 'máy ảnh', 'canon', 'sony', 'đồng hồ', 'casio', 'g-shock', 'switch', 'nintendo', 'máy chơi game', 'tablet']):
        return 'electronics'
    if any(w in t for w in ['sách', 'truyện', 'doraemon', 'harry potter', 'giáo trình', 'từ điển', 'grammar', 'sách giáo khoa']):
        return 'books'
    if any(w in t for w in ['balo', 'túi', 'ví', 'vali', 'cặp']):
        return 'bags'
    if any(w in t for w in ['đồ chơi', 'lego', 'gấu bông', 'teddy', 'đất nặn', 'play-doh', 'xe điều khiển']):
        return 'toys'
    if any(w in t for w in ['nồi', 'chảo', 'quạt', 'máy xay', 'bàn', 'ghế', 'kệ', 'thảm', 'đèn', 'bình', 'ấm', 'chén', 'dĩa', 'máy sấy', 'máy hút bụi', 'máy lọc', 'khăn', 'chăn', 'ga giường']):
        return 'home'
    return 'other'

def map_condition(title, body=''):
    """Map tình trạng sản phẩm từ tiêu đề + mô tả"""
    text = f'{title} {body}'.lower()
    if any(w in text for w in ['mới 100%', 'nguyên seal', 'mới nguyên', 'chưa qua sử dụng']):
        return 'new'
    if any(w in text for w in ['như mới', 'like new', '99%', 'mới 9']):
        return 'like_new'
    if any(w in text for w in ['hỏng', 'hư', 'vỡ', 'nát', 'chết']):
        return 'damaged'
    if any(w in text for w in ['trầy', 'xước', 'ố', 'cũ', '70%', '80%']):
        return 'fair'
    return 'good'  # default

def map_quality(condition):
    """Map chất lượng từ tình trạng"""
    if condition in ['new', 'like_new']:
        return 'high'
    if condition in ['good', 'fair']:
        return 'medium'
    return 'low'

def should_skip(title, body=''):
    """Kiểm tra có nên bỏ qua tin này không"""
    text = f'{title} {body}'.lower()
    return any(kw in text for kw in SKIP_KEYWORDS)

# ─── SCRAPER ─────────────────────────────────────────────────────────────────

def scrape_chotot(category_id, region, limit=30):
    """Cào sản phẩm từ Chợ Tốt theo category + region"""
    params = {
        'category_id': category_id,
        'region': region,
        'limit': limit,
        'page': 1,
    }
    
    try:
        resp = requests.get(CHOTOT_API, params=params, headers=HEADERS, timeout=10)
        resp.raise_for_status()
        data = resp.json()
        return data.get('ads', [])
    except Exception as e:
        print(f'  ✗ Lỗi category={category_id}, region={region}: {e}')
        return []

def process_ad(ad):
    """Xử lý 1 tin rao thành product data"""
    title = clean_html(ad.get('subject', '') or ad.get('title', ''))
    body = clean_html(ad.get('body', '') or ad.get('description', ''))
    price = parse_price(ad.get('price', 0))
    
    # Images
    images = []
    if ad.get('images'):
        for img in ad['images']:
            if isinstance(img, str):
                images.append(img)
            elif isinstance(img, dict) and img.get('id'):
                images.append(f"https://img.chotot.com/{img['id']}")
    
    condition = map_condition(title, body)
    quality = map_quality(condition)
    category_id = ad.get('category_id', 0)
    category = detect_category_from_title(title)
    
    return {
        'name': title[:200],
        'description': body[:2000],
        'price': price,
        'images': images[:5],
        'condition': condition,
        'quality': quality,
        'category': category,
        'source': 'chotot',
        'source_id': str(ad.get('list_id', '')),
    }

def main():
    print('=== CÀO DỮ LIỆU CHỢ TỐT ===\n')
    
    all_products = []
    seen_ids = set()
    
    for region in REGIONS:
        region_name = 'TP.HCM' if region == 2 else 'Hà Nội'
        print(f'── Region: {region_name} ──')
        
        # Chỉ cào 6 category chính cho nhanh
        for cat_id in [0, 2100, 1000, 4000]:
            ads = scrape_chotot(cat_id, region, limit=30)
            cat_label = 'general' if cat_id == 0 else str(cat_id)
            print(f'  [cat={cat_label}] {len(ads)} listings')
            
            for ad in ads:
                ad_id = str(ad.get('list_id', ''))
                if ad_id in seen_ids:
                    continue
                seen_ids.add(ad_id)
                
                title = clean_html(ad.get('subject', '') or ad.get('title', ''))
                body = clean_html(ad.get('body', '') or ad.get('description', ''))
                price = parse_price(ad.get('price', 0))
                
                # Filter
                if should_skip(title, body):
                    continue
                if price <= 0 or price > 50000000:
                    continue
                
                product = process_ad(ad)
                if product['name']:
                    all_products.append(product)
            
            time.sleep(0.3)  # Rate limit
    
    # Save
    os.makedirs(os.path.dirname(OUTPUT_FILE), exist_ok=True)
    with open(OUTPUT_FILE, 'w', encoding='utf-8') as f:
        json.dump(all_products, f, ensure_ascii=False, indent=2)
    
    print(f'\n=== KẾT QUẢ ===')
    print(f'  Tổng sản phẩm hợp lệ: {len(all_products)}')
    print(f'  Lưu tại: {OUTPUT_FILE}')
    
    # Stats
    cats = {}
    for p in all_products:
        cats[p['category']] = cats.get(p['category'], 0) + 1
    print(f'\n  Theo danh mục:')
    for cat, count in sorted(cats.items(), key=lambda x: -x[1]):
        print(f'    {cat}: {count}')

if __name__ == '__main__':
    main()

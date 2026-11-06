#!/usr/bin/env python3
"""
Script Python cào dữ liệu chiến dịch từ thiện từ GoFundMe
API: https://www.gofundme.com/f/discover  (search page)
     https://gateway.gofundme.com/web-gateway/v1/  (internal API)

Cách chạy:
    cd backend/src/scripts/scrapers
    python scrape_gofundme.py

Output: gofundme_campaigns.json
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
OUTPUT_FILE = os.path.join(os.path.dirname(__file__), '..', 'data', 'gofundme_campaigns.json')

HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'application/json, text/html',
    'Accept-Language': 'en-US,en;q=0.9',
}

# Các category để tìm kiếm
categories = [
    'community', 'education', 'environment', 'health',
    'emergency', 'children', 'poverty', 'animals',
]

# ─── HELPERS ─────────────────────────────────────────────────────────────────

def clean_html(text):
    if not text:
        return ''
    return BeautifulSoup(text, 'lxml').get_text(separator=' ', strip=True)

def map_category(gfm_cat):
    cat = str(gfm_cat or '').lower()
    if 'education' in cat or 'học' in cat: return 'education'
    if 'medical' in cat or 'health' in cat or 'y' in cat: return 'healthcare'
    if 'emergency' in cat or 'khẩn' in cat: return 'disaster_relief'
    if 'children' in cat or 'tr' in cat: return 'children'
    if 'environment' in cat or 'môi' in cat: return 'environment'
    if 'community' in cat or 'poverty' in cat: return 'poverty_alleviation'
    return 'chung'

def map_urgency(category):
    if category in ['emergency', 'disaster_relief']: return 'emergency'
    if category in ['healthcare', 'children']: return 'urgent'
    return 'normal'

# ─── SCRAPER ─────────────────────────────────────────────────────────────────

def scrape_gofundme_discover(category='community', limit=20):
    """
    Cào chiến dịch từ GoFundMe discover/explore page.
    GoFundMe có internal API tại:
    https://www.gofundme.com/campaign-proxy/v2.1/campaigns/search
    """
    url = 'https://www.gofundme.com/campaign-proxy/v2.1/campaigns/search'
    params = {
        'category': category,
        'limit': limit,
        'offset': 0,
        'sort': 'trending',
    }
    
    try:
        resp = requests.get(url, params=params, headers=HEADERS, timeout=15)
        if resp.status_code == 200:
            data = resp.json()
            campaigns = data.get('campaigns', data.get('results', []))
            return campaigns
        else:
            print(f'  ✗ HTTP {resp.status_code} cho category={category}')
    except Exception as e:
        print(f'  ✗ Lỗi category={category}: {e}')
    
    # Fallback: scrape HTML page
    return scrape_gofundme_html(category, limit)

def scrape_gofundme_html(category='community', limit=20):
    """Fallback: cào từ HTML trang discover"""
    url = f'https://www.gofundme.com/discover/{category}'
    
    try:
        resp = requests.get(url, headers=HEADERS, timeout=15)
        if resp.status_code != 200:
            print(f'  ✗ HTML HTTP {resp.status_code} cho {category}')
            return []
        
        soup = BeautifulSoup(resp.text, 'lxml')
        campaigns = []
        
        # Tìm các campaign card trong HTML
        cards = soup.find_all('div', class_=re.compile(r'campaign|fundraiser|card', re.I))
        
        for card in cards[:limit]:
            title_el = card.find(['h2', 'h3', 'a'])
            title = clean_html(title_el.get_text()) if title_el else ''
            
            desc_el = card.find(['p', 'span'], class_=re.compile(r'desc|story|text', re.I))
            desc = clean_html(desc_el.get_text()) if desc_el else ''
            
            img_el = card.find('img')
            image = img_el.get('src', '') if img_el else ''
            
            # Tìm số tiền
            amount_el = card.find(string=re.compile(r'\$[\d,]+'))
            raised = 0
            if amount_el:
                match = re.search(r'\$([\d,]+)', amount_el)
                if match:
                    raised = int(match.group(1).replace(',', ''))
            
            # Tìm organizer
            org_el = card.find(string=re.compile(r'Organizer|organizer'))
            org = ''
            if org_el:
                parent = org_el.find_parent()
                if parent:
                    org = clean_html(parent.get_text())
            
            link_el = card.find('a', href=re.compile(r'/f/'))
            slug = ''
            if link_el:
                href = link_el.get('href', '')
                slug = href.split('/f/')[-1].split('/')[0] if '/f/' in href else ''
            
            if title:
                campaigns.append({
                    'title': title[:300],
                    'description': desc[:3000],
                    'raised_amount_usd': raised,
                    'image_url': image,
                    'organizer': org[:200],
                    'slug': slug,
                    'category': category,
                })
        
        return campaigns
    except Exception as e:
        print(f'  ✗ Lỗi HTML {category}: {e}')
        return []

def process_campaign(c, category):
    """Xử lý campaign data thành format ReGive"""
    title = c.get('title', '') or c.get('name', '') or ''
    desc = c.get('description', '') or c.get('story', '') or ''
    
    # Convert USD to VND (tỷ giá ~25000)
    raised_usd = c.get('raised_amount_usd', 0) or c.get('current_amount', 0) or 0
    target_usd = c.get('target_amount_usd', 0) or c.get('goal_amount', 0) or 0
    
    if isinstance(raised_usd, str):
        raised_usd = int(re.sub(r'[^\d]', '', raised_usd) or 0)
    if isinstance(target_usd, str):
        target_usd = int(re.sub(r'[^\d]', '', target_usd) or 0)
    
    raised_vnd = int(raised_usd * 25000) if raised_usd else 0
    target_vnd = int(target_usd * 25000) if target_usd else max(raised_vnd * 2, 50000000)
    
    image = c.get('image_url', '') or c.get('picture_url', '') or c.get('cover_image', '')
    org = c.get('organizer', '') or c.get('organizer_name', '') or ''
    location = c.get('location', '') or ''
    if isinstance(location, dict):
        city = location.get('city', '')
        state = location.get('state', '')
        location = f'{city}, {state}' if city else ''
    
    slug = c.get('slug', '') or c.get('url_slug', '') or ''
    
    mapped_cat = map_category(c.get('category', category))
    
    return {
        'title': title.strip()[:300],
        'description': clean_html(desc)[:3000],
        'shortDescription': clean_html(desc)[:200],
        'targetAmount': target_vnd,
        'raisedAmount': raised_vnd,
        'bannerImage': image,
        'organization': clean_html(org)[:200] or 'Tổ chức từ thiện',
        'location': location or 'Quốc tế',
        'category': mapped_cat,
        'urgency': map_urgency(mapped_cat),
        'source': 'gofundme',
        'source_slug': slug,
        'source_url': f'https://www.gofundme.com/f/{slug}' if slug else '',
    }

# ─── MAIN ────────────────────────────────────────────────────────────────────

def main():
    print('=== CÀO DỮ LIỆU GOFUNDME ===\n')
    
    all_campaigns = []
    seen_titles = set()
    
    for cat in categories:
        print(f'── Category: {cat} ──')
        raw = scrape_gofundme_discover(cat, limit=15)
        print(f'  Lấy {len(raw)} campaigns')
        
        for c in raw:
            campaign = process_campaign(c, cat)
            title_key = campaign['title'][:50].lower()
            
            if not campaign['title'] or title_key in seen_titles:
                continue
            seen_titles.add(title_key)
            
            all_campaigns.append(campaign)
            print(f'  ✓ {campaign["title"][:60]}...')
        
        time.sleep(1)  # Rate limit
    
    # Save
    os.makedirs(os.path.dirname(OUTPUT_FILE), exist_ok=True)
    with open(OUTPUT_FILE, 'w', encoding='utf-8') as f:
        json.dump(all_campaigns, f, ensure_ascii=False, indent=2)
    
    print(f'\n=== KẾT QUẢ ===')
    print(f'  Tổng chiến dịch: {len(all_campaigns)}')
    print(f'  Lưu tại: {OUTPUT_FILE}')
    
    cats = {}
    for c in all_campaigns:
        cats[c['category']] = cats.get(c['category'], 0) + 1
    print(f'\n  Theo danh mục:')
    for cat, count in sorted(cats.items(), key=lambda x: -x[1]):
        print(f'    {cat}: {count}')

if __name__ == '__main__':
    main()

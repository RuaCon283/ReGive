import requests, json, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
for cat_id in [2100, 1000, 63, 2200, 3000, 4000]:
    r = requests.get(f'https://gateway.chotot.com/v1/public/ad-listing?category_id={cat_id}&region=2&limit=3',
                     headers={'User-Agent': 'Mozilla/5.0'}, timeout=10)
    d = r.json()
    for a in d.get('ads', []):
        print(f'cat_id={a.get("category_id")} subject={a.get("subject","")[:60]}')

import re

with open('D:\\project\\Project_Capstone_2_REGIVE\\backend\\src\\scripts\\seed-scraped.js', 'r', encoding='utf8') as f:
    data = f.read()

# Replace the entire line 357 with correct template literal
# Looking for: console.log(  → Tổng: \ sản phẩm (\\ thật + \\ fallback));
old = '  console.log(  → Tổng:  sản phẩm ( thật +  fallback));'
new = '  console.log(`  → Tổng: ${prodList.length} sản phẩm (${scrapedProducts.length} thật + ${prodList.length - scrapedProducts.length} fallback)`);'

if old in data:
    data = data.replace(old, new)
    with open('D:\\project\\Project_Capstone_2_REGIVE\\backend\\src\\scripts\\seed-scraped.js', 'w', encoding='utf8') as f:
        f.write(data)
    print('Replaced successfully')
else:
    print('Old pattern not found, trying alternative...')
    # Try alternative pattern
    old2 = '  console.log(  → Tổng: \\\\ sản phẩm (\\\\ thật + \\\\ fallback));'
    new2 = '  console.log(`  → Tổng: ${prodList.length} sản phẩm (${scrapedProducts.length} thật + ${prodList.length - scrapedProducts.length} fallback)`);'
    if old2 in data:
        data = data.replace(old2, new2)
        with open('D:\\project\\Project_Capstone_2_REGIVE\\backend\\src\\scripts\\seed-scraped.js', 'w', encoding='utf8') as f:
            f.write(data)
        print('Replaced with alternative pattern')
    else:
        print('Neither pattern found')
        # Print what's actually on that line
        lines = data.split('\n')
        if len(lines) > 356:
            print(f'Line 357 actual: {repr(lines[356])}')
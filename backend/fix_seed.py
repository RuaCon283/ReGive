import re

with open('D:\\project\\Project_Capstone_2_REGIVE\\backend\\src\\scripts\\seed-scraped.js', 'r', encoding='utf8') as f:
    data = f.read()

# Fix the template literal on the "Tổng" line
old = '  console.log(  → Tổng: \\\\ sản phẩm (\\\\ thật + \\\\ fallback));'
new = '  console.log(`  → Tổng: ${prodList.length} sản phẩm (${scrapedProducts.length} thật + ${prodList.length - scrapedProducts.length} fallback)`);'

data = data.replace(old, new)

with open('D:\\project\\Project_Capstone_2_REGIVE\\backend\\src\\scripts\\seed-scraped.js', 'w', encoding='utf8') as f:
    f.write(data)

print('Fixed line 357')
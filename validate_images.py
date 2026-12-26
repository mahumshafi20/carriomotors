import json
import os
import sys
import urllib.request
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor, as_completed

ROOT = os.path.dirname(os.path.abspath(__file__))
CARS_FILE = os.path.join(ROOT, "cars.json")
BRANDS = ["BMW", "Audi", "Hyundai", "Jeep", "Suzuki", "Kia", "MG", "Toyota"]

print("=" * 72)
print("CARRIO MOTORS - ONLINE CAR IMAGE VALIDATION REPORT")
print("=" * 72)

try:
    with open(CARS_FILE, "r", encoding="utf-8") as file:
        cars = json.load(file)
except Exception as exc:
    print(f"ERROR: Could not read cars.json: {exc}")
    sys.exit(1)

url_status = {}
unique_urls = list(dict.fromkeys(car.get("image", "") for car in cars if car.get("image", "")))

def check_url(url):
    if not url.startswith("https://"):
        return url, "FAIL", "URL is not HTTPS"
    try:
        request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(request, timeout=15) as response:
            if response.status in (200, 206):
                return url, "PASS", f"HTTP {response.status}"
            return url, "FAIL", f"HTTP {response.status}"
    except Exception as exc:
        return url, "FAIL", str(exc)

with ThreadPoolExecutor(max_workers=12) as executor:
    futures = [executor.submit(check_url, url) for url in unique_urls]
    for future in as_completed(futures):
        url, status, detail = future.result()
        url_status[url] = (status, detail)

valid_by_brand = defaultdict(int)
broken_by_brand = defaultdict(list)

for car in cars:
    brand = car.get("brand", "Unknown")
    model = car.get("model", "Unknown")
    url = car.get("image", "")
    status, detail = url_status.get(url, ("FAIL", "missing or empty URL"))
    if status == "PASS":
        valid_by_brand[brand] += 1
    else:
        broken_by_brand[brand].append((model, url, detail))

print(f"Total catalog entries: {len(cars)}")
print(f"Unique online image URLs: {len(unique_urls)}")
print(f"Working URLs: {sum(status == 'PASS' for status, _ in url_status.values())}")
print(f"Broken URLs: {sum(status == 'FAIL' for status, _ in url_status.values())}")
print("-" * 72)

for brand in BRANDS:
    count = sum(1 for car in cars if car.get("brand") == brand)
    valid = valid_by_brand[brand]
    broken = broken_by_brand[brand]
    status = "PASS" if count == 12 and valid == 12 and not broken else "FAIL"
    print(f"{brand:<10} catalog: {count}/12 | valid: {valid}/12 | broken: {len(broken)} | {status}")
    for model, url, detail in broken:
        print(f"  - {model}: {detail}")

print("-" * 72)
status = (
    len(cars) == 96
    and all(valid_by_brand[brand] == 12 for brand in BRANDS)
    and not any(broken_by_brand[brand] for brand in BRANDS)
)
print("FINAL RESULT:", "PASS - all 96 car entries use working HTTPS images." if status else "FAIL - online image problems remain.")
print("=" * 72)

sys.exit(0 if status else 1)

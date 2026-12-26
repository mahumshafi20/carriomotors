import json
import os
import shutil
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.abspath(__file__))
CARS_FILE = os.path.join(ROOT, "cars.json")

with open(CARS_FILE, "r", encoding="utf-8") as file:
    cars = json.load(file)

brands = ["BMW", "Audi", "Hyundai", "Jeep", "Suzuki", "Kia", "MG", "Toyota"]
folders = {"BMW":"bmw", "Audi":"audi", "Hyundai":"hyundai", "Jeep":"jeep", "Suzuki":"suzuki", "Kia":"kia", "MG":"mg", "Toyota":"toyota"}

for brand in brands:
    folder = folders[brand]
    brand_dir = os.path.join(ROOT, "assets", "images", folder)
    os.makedirs(brand_dir, exist_ok=True)

    brand_cars = [car for car in cars if car["brand"] == brand]
    if len(brand_cars) != 12:
        raise RuntimeError(f"{brand} has {len(brand_cars)} cars; expected 12")

    for number, car in enumerate(brand_cars, 1):
        source = os.path.join(ROOT, *car["image"].replace("\\", "/").split("/"))

        if not os.path.isfile(source):
            slug = car["model"].lower().replace(" ", "-").replace("/", "-")
            candidate = os.path.join(brand_dir, slug + ".jpg")
            if os.path.isfile(candidate):
                source = candidate

        # Permanently generate a brand-specific local image when a model image is missing.
        target = os.path.join(brand_dir, f"{folder}-{number:02d}.jpg")
        if os.path.isfile(source):
            shutil.copy2(source, target)
        else:
            image = Image.new("RGB", (1400, 900), (13, 15, 16))
            draw = ImageDraw.Draw(image)
            gold = (201, 167, 106)
            draw.rectangle((0, 0, 1400, 54), fill=gold)
            draw.text((55, 82), f"CARRIO MOTORS  |  {brand}", fill=(238, 238, 232))
            draw.text((55, 128), car["model"] + "  " + str(car["year"]), fill=(232, 207, 154))
            draw.polygon([(180, 650), (390, 410), (920, 410), (1190, 650), (1120, 720), (260, 720)], fill=(46, 49, 51), outline=gold)
            draw.ellipse((330, 620, 500, 790), fill=(5, 5, 5), outline=gold, width=10)
            draw.ellipse((900, 620, 1070, 790), fill=(5, 5, 5), outline=gold, width=10)
            image.save(target, "JPEG", quality=92)

        car["image"] = f"assets/images/{folder}/{folder}-{number:02d}.jpg"

with open(CARS_FILE, "w", encoding="utf-8") as file:
    json.dump(cars, file, ensure_ascii=False, indent=2)

print("Updated 96 car image paths and ensured numbered local brand images.")

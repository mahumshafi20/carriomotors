import json, os, random
from PIL import Image, ImageDraw, ImageFont
import imageio_ffmpeg
import subprocess

ROOT = os.path.dirname(os.path.abspath(__file__))
random.seed(2026)

models = {
"BMW":["3 Series","5 Series","7 Series","X1","X3","X5","X7","M3","M4","i4","i5","iX"],
"Audi":["A3","A4","A6","A8","Q3","Q5","Q7","Q8","e-tron","RS3","RS5","S8"],
"Hyundai":["i10","i20","Verna","Aura","Creta","Venue","Exter","Alcazar","Tucson","Ioniq 5","Grand i10 Nios","Kona Electric"],
"Jeep":["Compass","Meridian","Wrangler","Grand Cherokee","Gladiator","Renegade","Avenger","Commander","Wagoneer","Cherokee","Recon","Grand Wagoneer"],
"Suzuki":["Swift","Baleno","Dzire","Ciaz","Ertiga","XL6","Grand Vitara","Jimny","Fronx","Ignis","Brezza","Invicto"],
"Kia":["Seltos","Sonet","Carens","Carnival","EV6","EV9","Syros","Niro","K5","Stinger","Sportage","Sorento"],
"MG":["Hector","Hector Plus","Astor","ZS EV","Gloster","Comet EV","MG4 Electric","Cyberster","GS","RX5","Maxus 9","Windsor EV"],
"Toyota":["Glanza","Urban Cruiser","Innova Crysta","Innova Hycross","Fortuner","Legender","Camry","Hilux","Vellfire","Land Cruiser","Corolla Altis","bZ4X"]
}
folders={"BMW":"bmw","Audi":"audi","Hyundai":"hyundai","Jeep":"jeep","Suzuki":"suzuki","Kia":"kia","MG":"mg","Toyota":"toyota"}
categories=["Sports Cars","Luxury Cars","SUVs","Sedans","Hatchbacks","Electric Vehicles","Hybrid Vehicles","Family Cars"]
fuel_by_cat={"Sports Cars":"Petrol","Luxury Cars":"Petrol","SUVs":"Petrol","Sedans":"Petrol","Hatchbacks":"Petrol","Electric Vehicles":"Electric","Hybrid Vehicles":"Hybrid","Family Cars":"Petrol"}
interiors=["Leather upholstery","Ventilated seats","Panoramic sunroof","Digital cockpit","Wireless charging","Premium audio","Ambient lighting","Powered tailgate"]
exteriors=["LED matrix headlights","Aerodynamic alloy wheels","Signature grille","Panoramic glass roof","Power-folding mirrors","Sport diffuser","Electric tailgate","Sunroof"]
safeties=["Multiple airbags","ABS with EBD","Blind-spot monitoring","Lane assist","360-degree camera","Electronic stability control","Adaptive cruise control","Tyre pressure monitoring"]

cars=[]
for brand, names in models.items():
    folder=folders[brand]
    for i,name in enumerate(names,1):
        cat=categories[(i-1)%len(categories)]
        year=2026-(i%4)
        base={"BMW":7200000,"Audi":6800000,"Hyundai":1450000,"Jeep":2800000,"Suzuki":1100000,"Kia":1800000,"MG":2100000,"Toyota":2600000}[brand]
        price=base+(i*170000)+(random.randint(-3,8)*25000)
        if cat=="Electric Vehicles": price+=350000
        engine="Electric Motor" if cat=="Electric Vehicles" else (f"{round(1.2+(i%14)/10,1):.1f} L")
        fuel=fuel_by_cat[cat]
        transmission="Automatic" if i%3 else "Manual"
        horsepower=240+(i*18)+(100 if cat=="Sports Cars" else 0)
        mileage=180 if cat=="Electric Vehicles" else (23-(i%8))
        top=220+(i*4)+(40 if cat=="Sports Cars" else 0)
        slug=name.lower().replace(" ","-").replace("/","-")
        file=f"assets/images/{folder}/{slug}.jpg"
        cars.append({
            "id":f"{brand.lower()}-{i:02d}","brand":brand,"model":name,"year":year,"price":price,
            "engine":engine,"fuel":fuel,"transmission":transmission,"category":cat,"horsepower":horsepower,
            "mileage":mileage,"topSpeed":top,"image":file,
            "interior":[interiors[(i-1)%8],interiors[i%8],interiors[(i+2)%8]],
            "exterior":[exteriors[(i-1)%8],exteriors[i%8],exteriors[(i+3)%8]],
            "safety":[safeties[(i-1)%8],safeties[i%8],safeties[(i+2)%8]],
            "dealerLocation":"Carrio Motors — Premium Experience Centre, Mumbai","contact":"+91 98765 43210"
        })

with open(os.path.join(ROOT,"cars.json"),"w",encoding="utf-8") as f:
    json.dump(cars,f,ensure_ascii=False,indent=2)

# Create folders and local placeholder images.
brand_folders=list(folders.values())
for folder in ["hero","gallery"]+brand_folders:
    os.makedirs(os.path.join(ROOT,"assets","images",folder),exist_ok=True)

def make_jpg(path,title="CARRIO MOTORS",size=(1400,900)):
    im=Image.new("RGB",size,(18,20,21)); d=ImageDraw.Draw(im)
    d.rectangle((0,0,size[0],55),fill=(201,167,106)); d.text((35,70),title,fill=(232,207,154),spacing=8)
    d.polygon([(100,size[1]-220),(size[0]-180,size[1]-220),(size[0]-80,size[1]-90),(220,size[1]-90)],fill=(48,52,54))
    d.ellipse((260,size[1]-180,430,size[1]-10),fill=(8,8,8),outline=(201,167,106),width=8)
    d.ellipse((size[0]-430,size[1]-180,size[0]-260,size[1]-10),fill=(8,8,8),outline=(201,167,106),width=8)
    im.save(path,"JPEG",quality=88)

make_jpg(os.path.join(ROOT,"assets","images","placeholder.jpg"))
make_jpg(os.path.join(ROOT,"assets","images","hero","hero-car-1.jpg"),"DISCOVER YOUR NEXT DRIVE")
make_jpg(os.path.join(ROOT,"assets","images","hero","hero-car-2.jpg"),"PREMIUM PERFORMANCE")
make_jpg(os.path.join(ROOT,"assets","images","hero","hero-car-3.jpg"),"CARRIO COLLECTION")

# Logo PNG
logo=Image.new("RGBA",(320,320),(0,0,0,0)); ld=ImageDraw.Draw(logo)
ld.rounded_rectangle((20,20,300,300),radius=42,fill=(12,14,15),outline=(201,167,106),width=10)
ld.line((75,235,155,85,245,235),fill=(201,167,106),width=18)
ld.text((78,255),"CARRIO",fill=(247,247,245))
logo.save(os.path.join(ROOT,"assets","images","logo.png"))

for car in cars:
    path=os.path.join(ROOT,*car["image"].split("/"))
    os.makedirs(os.path.dirname(path),exist_ok=True)
    make_jpg(path,f'{car["brand"]}  {car["model"]}\n{car["year"]}')

gallery_names=["bmw","audi","hyundai","jeep","suzuki","kia","mg","toyota","luxury","sports","showroom","interior","exterior"]
for i,name in enumerate(gallery_names):
    make_jpg(os.path.join(ROOT,"assets","images","gallery",f"{name}.jpg"),name.upper(),(1000,700+(i%3)*180))

# Generate a local, stylized 8-second MP4 hero background with gold automotive graphics.
os.makedirs(os.path.join(ROOT,"assets","videos"),exist_ok=True)
video=os.path.join(ROOT,"assets","videos","hero-video.mp4")
ffmpeg=imageio_ffmpeg.get_ffmpeg_exe()
frames=[]
W,H=1280,720
for n in range(80):
    im=Image.new("RGB",(W,H),(8,10,11)); d=ImageDraw.Draw(im)
    d.rectangle((0,int(H*.65),W,H),fill=(22,24,25))
    d.line((0,int(H*.72),W,int(H*.72)),fill=(201,167,106),width=3)
    shift=int((n/79)*650)-325
    d.polygon([(300+shift,500),(470+shift,350),(830+shift,350),(1040+shift,500),(980+shift,560),(350+shift,560)],fill=(45,48,50),outline=(201,167,106))
    d.ellipse((430+shift,500,600+shift,670),fill=(5,5,5),outline=(201,167,106),width=8)
    d.ellipse((790+shift,500,960+shift,670),fill=(5,5,5),outline=(201,167,106),width=8)
    d.text((50,50),"CARRIO MOTORS",fill=(201,167,106))
    frames.append(im)

proc=subprocess.Popen([ffmpeg,'-y','-f','rawvideo','-vcodec','rawvideo','-s',f'{W}x{H}','-pix_fmt','rgb24','-r','10','-i','-','-an','-vcodec','libx264','-pix_fmt','yuv420p','-t','8',video],stdin=subprocess.PIPE,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
for im in frames:
    proc.stdin.write(im.tobytes())
proc.stdin.close(); proc.wait()
print(f"Generated {len(cars)} cars")

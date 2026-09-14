from PIL import Image
from rembg import remove

def clean_v2():
    img_path = "C:/Users/ACER/.gemini/antigravity/brain/690aaa52-3076-4804-b38e-ee48765afa91/media__1785001213569.png"
    img = Image.open(img_path).convert("RGBA")
    w, h = img.size
    
    # Crop to remove all screenshot artifacts
    left = 5
    top = 40
    right = 640
    bottom = 890
    cropped = img.crop((left, top, right, bottom))
    
    # Use rembg
    nobg = remove(cropped)
    
    # Trim transparent edges
    bbox = nobg.getbbox()
    if bbox:
        nobg = nobg.crop(bbox)
        
    nobg.save("e:/GVC/frontend/public/mask_step3.png")
    print("Done rembg v2!")

if __name__ == "__main__":
    clean_v2()

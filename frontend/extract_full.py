from PIL import Image
from rembg import remove

def extract_full_mask():
    img_path = "C:/Users/ACER/.gemini/antigravity/brain/690aaa52-3076-4804-b38e-ee48765afa91/media__1785002292997.png"
    img = Image.open(img_path).convert("RGBA")
    
    # 1. Remove background using rembg
    nobg = remove(img)
    
    pixels = nobg.load()
    w, h = nobg.size
    
    # 2. Clean up artifacts (watermarks and text)
    for y in range(h):
        for x in range(w):
            # Erase top-left Canva watermark
            if x < 250 and y < 150:
                pixels[x, y] = (0, 0, 0, 0)
            
            # Erase bottom-right Canva watermark
            if x > w - 250 and y > h - 150:
                pixels[x, y] = (0, 0, 0, 0)
                
            # Erase "UPON THE VISAGES" text.
            if y < 270:
                # If it's outside the crown area, erase it safely
                if x < 250 or x > 480:
                    pixels[x, y] = (0, 0, 0, 0)
                else:
                    # Inside the crown area, only erase above y=200 to remove top text
                    if y < 200:
                        pixels[x, y] = (0, 0, 0, 0)
    
    # Trim transparent edges tightly
    bbox = nobg.getbbox()
    if bbox:
        nobg = nobg.crop(bbox)
        
    nobg.save("e:/GVC/frontend/public/mask_step3.png")
    print(f"Final mask size: {nobg.size}")
    print("Done!")

if __name__ == "__main__":
    extract_full_mask()

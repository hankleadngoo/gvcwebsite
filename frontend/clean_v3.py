from PIL import Image

def clean_v3():
    img_path = "C:/Users/ACER/.gemini/antigravity/brain/690aaa52-3076-4804-b38e-ee48765afa91/media__1785001213569.png"
    img = Image.open(img_path).convert("RGBA")
    w, h = img.size
    
    # Crop to remove all screenshot artifacts
    left = 5
    top = 40
    right = 640
    bottom = 890
    cropped = img.crop((left, top, right, bottom))
    
    pixels = cropped.load()
    cw, ch = cropped.size
    
    # We will make anything close to white or light gray transparent
    for y in range(ch):
        for x in range(cw):
            r, g, b, a = pixels[x, y]
            # Make light pixels transparent
            if r > 210 and g > 210 and b > 210:
                pixels[x, y] = (r, g, b, 0)
            # Handle the gray diagonal lines on the right side
            elif r == g and g == b and r > 100:
                 if x > cw - 180:
                     pixels[x, y] = (r, g, b, 0)
    
    # Soften edges (simple antialiasing)
    # Just trim transparent edges
    bbox = cropped.getbbox()
    if bbox:
        cropped = cropped.crop(bbox)
        
    cropped.save("e:/GVC/frontend/public/mask_step3.png")
    print("Done manual cleaning v3!")

if __name__ == "__main__":
    clean_v3()

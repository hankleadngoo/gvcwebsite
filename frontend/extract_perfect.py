from PIL import Image

def perfect_mask_extraction():
    img_path = "C:/Users/ACER/.gemini/antigravity/brain/690aaa52-3076-4804-b38e-ee48765afa91/media__1785002292997.png"
    img = Image.open(img_path).convert("RGBA")
    w, h = img.size
    
    pixels = img.load()
    
    # We will manually clean the image pixel by pixel
    for y in range(h):
        for x in range(w):
            r, g, b, a = pixels[x, y]
            
            # 1. Remove the dark blue background
            # The background is roughly (5, 8, 28). We'll be a bit generous.
            if r < 35 and g < 35 and b < 60:
                pixels[x, y] = (0, 0, 0, 0)
                continue
                
            # 2. Erase the top-left Canva watermark & text area (left of the crown)
            if x < 250 and y < 270:
                pixels[x, y] = (0, 0, 0, 0)
                continue
                
            # 3. Erase the top-right text area (right of the crown)
            if x > 480 and y < 350:
                # Except keep the white diagonal part if any
                if not (r > 200 and g > 200 and b > 200):
                    pixels[x, y] = (0, 0, 0, 0)
                continue
                
            # 4. Carefully erase the text "UPON THE VISAGES" above the crown (x: 250-480, y < 270)
            # The crown itself is bright silver/white. The text is thin lines.
            # We will just erase everything above y=230, as the crown's main body is below it.
            # The very tip of the crown is around 250, we'll keep it if it's bright.
            if y < 230 and x >= 250 and x <= 480:
                # If it's a bright crown pixel, keep it. Otherwise, erase (removes text lines).
                if r < 150 or g < 150 or b < 150:
                    pixels[x, y] = (0, 0, 0, 0)
                    
            # 5. Erase the bottom Canva watermark
            if x > w - 250 and y > h - 150:
                # Keep the white diagonal part
                if not (r > 200 and g > 200 and b > 200):
                    pixels[x, y] = (0, 0, 0, 0)
    
    # Crop transparent edges
    bbox = img.getbbox()
    if bbox:
        img = img.crop(bbox)
        
    img.save("e:/GVC/frontend/public/mask_step3_v4.png")
    print("Done! Saved as mask_step3_v4.png")

if __name__ == "__main__":
    perfect_mask_extraction()

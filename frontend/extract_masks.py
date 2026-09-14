from PIL import Image
from rembg import remove

def extract_masks_v2():
    img_path = "C:/Users/ACER/.gemini/antigravity/brain/690aaa52-3076-4804-b38e-ee48765afa91/media__1785000801528.png"
    img = Image.open(img_path).convert("RGBA")
    w, h = img.size
    print(f"Original: {w}x{h}")
    
    # The 3 masks are in the upper-left area
    # The large silver mask with ornate crown is the biggest, center-right
    # The silver glitter mask is center-left  
    # The blue/teal mask is top-center
    # Crop generously to include all 3 masks but exclude bowls/vases at bottom
    # and the white triangle on the right
    mask_crop = img.crop((0, 0, 520, 550))
    print(f"Cropped: {mask_crop.size}")
    
    # Make the white/light background transparent
    # The background is white/very light gray
    pixels = mask_crop.load()
    cw, ch = mask_crop.size
    for y in range(ch):
        for x in range(cw):
            r, g, b, a = pixels[x, y]
            # If pixel is very light (near white), make transparent
            if r > 230 and g > 230 and b > 230:
                pixels[x, y] = (r, g, b, 0)
            # Also handle the light gray triangle area on right
            elif r > 200 and g > 200 and b > 200 and x > 400:
                pixels[x, y] = (r, g, b, 0)
    
    # Trim transparent edges
    bbox = mask_crop.getbbox()
    if bbox:
        mask_crop = mask_crop.crop(bbox)
    
    mask_crop.save("e:/GVC/frontend/public/mask_step3.png")
    print(f"Final: {mask_crop.size}")
    print("Done!")

if __name__ == "__main__":
    extract_masks_v2()

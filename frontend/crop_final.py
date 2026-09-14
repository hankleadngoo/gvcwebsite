from PIL import Image

def crop_final():
    img_path = "e:/GVC/frontend/public/mask_step3_v4.png"
    img = Image.open(img_path)
    w, h = img.size
    
    # Crop pink ruler (x < 40) and top text residue (y < 265)
    left = 40
    top = 265
    right = w
    bottom = h
    
    cropped = img.crop((left, top, right, bottom))
    
    # Trim
    bbox = cropped.getbbox()
    if bbox:
        cropped = cropped.crop(bbox)
        
    cropped.save("e:/GVC/frontend/public/mask_step3_final.png")
    print(f"Final size: {cropped.size}")

if __name__ == "__main__":
    crop_final()

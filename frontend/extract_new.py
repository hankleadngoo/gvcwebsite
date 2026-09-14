from PIL import Image
from rembg import remove

def extract_new_subjects():
    img_path = "C:/Users/ACER/.gemini/antigravity/brain/690aaa52-3076-4804-b38e-ee48765afa91/media__1785001213569.png"
    img = Image.open(img_path).convert("RGBA")
    
    # The image has a white/light gray background with a diagonal gray shape on the right.
    # We will use rembg to remove the background.
    nobg = remove(img)
    
    # Trim transparent edges
    bbox = nobg.getbbox()
    if bbox:
        nobg = nobg.crop(bbox)
        
    nobg.save("e:/GVC/frontend/public/mask_step3.png")
    print(f"Final size: {nobg.size}")
    print("Background removed and image saved as mask_step3.png")

if __name__ == "__main__":
    extract_new_subjects()

from PIL import Image
from rembg import remove

def fix_all_images():
    # 1. Fix mask_step3: re-process from original, crop tighter to just the mask
    print("Fixing mask_step3...")
    original_path = "C:/Users/ACER/.gemini/antigravity/brain/690aaa52-3076-4804-b38e-ee48765afa91/media__1784998717491.png"
    original = Image.open(original_path)
    w, h = original.size  # 723x1024
    
    # Crop to just the mask area (remove top text/watermark area and right empty area)
    # The mask is roughly at x:0-420, y:280-1024
    mask_crop = original.crop((0, 280, 480, h))
    
    # Remove background from cropped version
    mask_nobg = remove(mask_crop)
    mask_nobg.save("e:/GVC/frontend/public/mask_step3.png")
    print(f"  mask_step3 saved: {mask_nobg.size}")
    
    # 2. Fix mask_group: trim transparent edges for tighter fit
    print("Fixing mask_group (trimming)...")
    mask_group = Image.open("e:/GVC/frontend/public/mask_group.png")
    bbox = mask_group.getbbox()
    if bbox:
        mask_group_trimmed = mask_group.crop(bbox)
        mask_group_trimmed.save("e:/GVC/frontend/public/mask_group.png")
        print(f"  mask_group trimmed: {mask_group_trimmed.size}")
    
    print("All images fixed!")

if __name__ == "__main__":
    fix_all_images()

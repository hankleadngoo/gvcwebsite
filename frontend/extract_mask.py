from PIL import Image

def extract_mask_only():
    img = Image.open("C:/Users/ACER/.gemini/antigravity/brain/690aaa52-3076-4804-b38e-ee48765afa91/media__1784998717491.png")
    w, h = img.size  # 723x1024
    print(f"Original: {w}x{h}")
    
    # Crop tightly to just the mask fragments, no Canva watermark
    left = 20
    top = 300
    right = 480
    bottom = 900
    
    mask_crop = img.crop((left, top, right, bottom))
    mask_crop.save("e:/GVC/frontend/public/mask_step3_v3.png")
    print(f"Cropped mask: {mask_crop.size}")
    print("Done! Saved as mask_step3_v3.png")

if __name__ == "__main__":
    extract_mask_only()

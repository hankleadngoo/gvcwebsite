from PIL import Image

def crop_out_vases():
    img = Image.open("e:/GVC/frontend/public/mask_step3.png")
    w, h = img.size
    print(f"Current: {w}x{h}")
    
    # The vases are on the left side roughly x:0-120
    # Crop from x=115 to remove the vases
    cropped = img.crop((115, 0, w, h))
    
    # Trim transparent edges
    bbox = cropped.getbbox()
    if bbox:
        cropped = cropped.crop(bbox)
    
    cropped.save("e:/GVC/frontend/public/mask_step3.png")
    print(f"Final: {cropped.size}")

if __name__ == "__main__":
    crop_out_vases()

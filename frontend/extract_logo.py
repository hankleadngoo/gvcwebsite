from PIL import Image
from rembg import remove
import sys

def extract_logo():
    input_path = "C:/Users/ACER/.gemini/antigravity/brain/690aaa52-3076-4804-b38e-ee48765afa91/media__1784998717491.png"
    output_path = "e:/GVC/frontend/public/show_logo.png"
    
    # Open original image
    original = Image.open(input_path)
    
    # Remove background using rembg to get transparent text
    # Since text is tricky, rembg might or might not keep it perfectly. 
    # But this is the best automated way.
    transparent_img = remove(original)
    
    # Crop to just the text, excluding the Canva watermark on the left.
    # The Canva logo is roughly x:0-250, y:0-150.
    # The text "UPON THE VISAGES" is roughly x:220-720, y:30-280.
    width, height = transparent_img.size
    
    left = 220
    top = 20
    right = width
    bottom = 280
    
    cropped_logo = transparent_img.crop((left, top, right, bottom))
    cropped_logo.save(output_path)
    print("Logo extracted successfully!")

if __name__ == "__main__":
    extract_logo()

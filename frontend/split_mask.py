from PIL import Image
import sys

input_path = "e:/GVC/frontend/public/mask.png"
try:
    img = Image.open(input_path)
    w, h = img.size
    
    # Left half
    left_img = img.crop((0, 0, w//2, h))
    left_img.save("e:/GVC/frontend/public/mask_left.png")
    
    # Right half
    right_img = img.crop((w//2, 0, w, h))
    right_img.save("e:/GVC/frontend/public/mask_right.png")
    
    print("Mask split successfully!")
except Exception as e:
    print("Error:", e)

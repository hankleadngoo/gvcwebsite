from PIL import Image

def crop_mask():
    img_path = 'e:/GVC/frontend/public/mask_step3.png'
    img = Image.open(img_path)
    
    width, height = img.size
    # Crop from y=280 to remove all the top text and watermark
    left = 0
    top = 280
    right = width
    bottom = height
    
    cropped_img = img.crop((left, top, right, bottom))
    cropped_img.save(img_path)
    print("Mask cropped successfully!")

if __name__ == "__main__":
    crop_mask()

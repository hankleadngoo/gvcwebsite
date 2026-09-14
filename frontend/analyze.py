from PIL import Image

def analyze_image():
    img_path = "C:/Users/ACER/.gemini/antigravity/brain/690aaa52-3076-4804-b38e-ee48765afa91/media__1785002290455.png"
    img = Image.open(img_path)
    print(f"Size: {img.size}")
    
if __name__ == "__main__":
    analyze_image()

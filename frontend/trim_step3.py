from PIL import Image

def trim_step3():
    img = Image.open("e:/GVC/frontend/public/mask_step3.png")
    # Trim transparent/empty edges
    bbox = img.getbbox()
    if bbox:
        trimmed = img.crop(bbox)
        trimmed.save("e:/GVC/frontend/public/mask_step3.png")
        print(f"mask_step3 trimmed: {trimmed.size}")

if __name__ == "__main__":
    trim_step3()

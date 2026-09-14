from PIL import Image

def clean_image():
    img_path = "C:/Users/ACER/.gemini/antigravity/brain/690aaa52-3076-4804-b38e-ee48765afa91/media__1785001213569.png"
    img = Image.open(img_path).convert("RGBA")
    w, h = img.size
    
    # Crop to remove the screenshot borders (black bars, X button, etc)
    # The image is 679x922. The content is roughly from x=20 to x=660, y=0 to y=880
    cropped = img.crop((20, 0, 660, 880))
    
    pixels = cropped.load()
    cw, ch = cropped.size
    
    # We will make anything close to white or light gray transparent
    for y in range(ch):
        for x in range(cw):
            r, g, b, a = pixels[x, y]
            # Make light pixels transparent
            if r > 210 and g > 210 and b > 210:
                pixels[x, y] = (r, g, b, 0)
            # Also handle the gray diagonal lines on the right side
            # This is roughly a gradient of grays
            elif r == g and g == b and r > 100:
                 # If it's very gray and near the right edge, make it transparent
                 if x > cw - 200:
                     pixels[x, y] = (r, g, b, 0)
                     
    # After manually clearing the background, save it.
    cropped.save("e:/GVC/frontend/public/mask_step3.png")
    print("Done cleaning!")

if __name__ == "__main__":
    clean_image()

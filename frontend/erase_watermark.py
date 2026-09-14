from PIL import Image

def remove_watermarks():
    img_path = 'e:/GVC/frontend/public/mask_step3.png'
    img = Image.open(img_path).convert("RGBA")
    data = img.getdata()
    
    new_data = []
    width, height = img.size
    for y in range(height):
        for x in range(width):
            # Erase top-left Canva watermark (approx 250x150 px)
            if x < 250 and y < 150:
                new_data.append((0, 0, 0, 0))
            # Erase bottom-right Canva watermark (approx 220x150 px)
            elif x > width - 250 and y > height - 150:
                new_data.append((0, 0, 0, 0))
            else:
                new_data.append(data[y * width + x])
                
    img.putdata(new_data)
    img.save(img_path)
    print("Watermarks removed.")

if __name__ == "__main__":
    remove_watermarks()

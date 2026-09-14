from PIL import Image

imgs = ['mask_step3.png', 'mask_group.png', 'show_logo.png', 'mask.png']
for n in imgs:
    try:
        img = Image.open("e:/GVC/frontend/public/" + n)
        print(f"{n}: {img.size}, mode={img.mode}")
    except Exception as e:
        print(f"{n}: ERROR - {e}")

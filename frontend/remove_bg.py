from rembg import remove
from PIL import Image
import sys

input_path = sys.argv[1]
output_path = sys.argv[2]

try:
    input = Image.open(input_path)
    output = remove(input)
    output.save(output_path)
    print("Background removed successfully!")
except Exception as e:
    print("Error:", e)

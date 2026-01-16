import requests
import bz2
import os

URL = "http://dlib.net/files/shape_predictor_68_face_landmarks.dat.bz2"
# Robust path handling for both local and Docker environments
if os.path.exists("backend/app"):
    BASE_DIR = "backend/app"
elif os.path.exists("app"):
    BASE_DIR = "app"
else:
    BASE_DIR = "."

FILE_NAME = os.path.join(BASE_DIR, "shape_predictor_68_face_landmarks.dat")

def download_and_extract():
    if not os.path.exists(BASE_DIR):
        os.makedirs(BASE_DIR)
    
    if os.path.exists(FILE_NAME):
        print(f"Model already exists at {FILE_NAME}, skipping download.")
        return

    print(f"Downloading {URL}...")
    response = requests.get(URL, stream=True)
    if response.status_code == 200:
        with open("temp_landmarks.dat.bz2", 'wb') as f:
            for chunk in response.iter_content(chunk_size=1024):
                f.write(chunk)
        
        print("Extracting...")
        with bz2.BZ2File("temp_landmarks.dat.bz2") as fr, open(FILE_NAME, "wb") as fw:
            fw.write(fr.read())
            
        os.remove("temp_landmarks.dat.bz2")
        print(f"Saved to {FILE_NAME}")
    else:
        print("Failed to download model.")

if __name__ == "__main__":
    download_and_extract()

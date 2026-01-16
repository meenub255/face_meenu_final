import torch
import torchvision.transforms as transforms
import numpy as np
from PIL import Image, ImageFilter
import io
from typing import Union
import ssl

# Bypass SSL verification for torch.hub
try:
    _create_unverified_https_context = ssl._create_unverified_context
except AttributeError:
    pass
else:
    ssl._create_default_https_context = _create_unverified_https_context

class EdgeFaceWrapper:
    def __init__(self, device='cpu', use_defense=True):
        self.device = torch.device(device)
        self.model = torch.hub.load('otroshi/edgeface', 'edgeface_s_gamma_05', pretrained=True, trust_repo=True)
        self.model.to(self.device)
        self.model.eval()
        self.use_defense = use_defense
        
        # Standard transformations for face recognition models (often 112x112)
        self.transform = transforms.Compose([
            transforms.Resize((112, 112)),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.5, 0.5, 0.5], std=[0.5, 0.5, 0.5]),
        ])

    def _apply_defenses(self, img: Image.Image) -> Image.Image:
        """
        Applies adversarial defenses: JPEG compression.
        This effectively removes high-frequency 'noise' used in adversarial attacks.
        """
        print("DEBUG: Adversarial Defense (JPEG Q:50) applied!")
        # JPEG Compression Defense (Quality 50) - Optimal for removing adversarial noise
        buffer = io.BytesIO()
        img.save(buffer, format="JPEG", quality=50)
        buffer.seek(0)
        img = Image.open(buffer)
        
        return img

    def get_embedding(self, face_image: Union[np.ndarray, Image.Image], force_no_defense=False) -> np.ndarray:
        """
        Takes a cropped face image (PIL Image or numpy).
        Returns the 512-d embedding as a numpy array.
        """
        # Ensure PIL
        if isinstance(face_image, np.ndarray):
             img = Image.fromarray(face_image)
        elif isinstance(face_image, Image.Image):
             img = face_image
        else:
             raise ValueError("Unsupported image type")

        # Apply defense if enabled
        if self.use_defense and not force_no_defense:
            img = self._apply_defenses(img)

        # Transform
        input_tensor = self.transform(img).unsqueeze(0).to(self.device)

        with torch.no_grad():
            embedding = self.model(input_tensor)
            
        return embedding.cpu().numpy().flatten()

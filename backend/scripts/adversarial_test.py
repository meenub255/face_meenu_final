import torch
import torch.nn.functional as F
import numpy as np
from PIL import Image
import os
import sys

# Adding the app directory to path so we can import models and wrappers
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from app.edgeface import EdgeFaceWrapper

def fgsm_attack(model, image_tensor, epsilon, original_embedding):
    """
    Performs Fast Gradient Sign Method (FGSM) attack.
    Maximizes distance from the original embedding.
    """
    image_tensor.requires_grad = True
    
    # Get current embedding
    current_embedding = model(image_tensor)
    
    # Loss: maximize distance from original (negative cosine similarity)
    loss = -F.cosine_similarity(current_embedding, original_embedding).mean()
    
    model.zero_grad()
    loss.backward()
    
    # Move pixels to MAXIMIZE loss (move AWAY from original)
    data_grad = image_tensor.grad.data
    perturbed_image = image_tensor + epsilon * data_grad.sign()
    
    # Clip values to maintain valid range
    perturbed_image = torch.clamp(perturbed_image, -1, 1)
    return perturbed_image.detach()

def pgd_attack(model, image_tensor, epsilon, original_embedding, alpha=0.002, iterations=20):
    """
    Performs Projected Gradient Descent (PGD) attack (Iterative FGSM).
    Stronger than FGSM.
    """
    original_image = image_tensor.detach()
    adv_image = image_tensor.detach().clone()
    
    for _ in range(iterations):
        adv_image.requires_grad = True
        current_embedding = model(adv_image)
        
        loss = -F.cosine_similarity(current_embedding, original_embedding).mean()
        
        model.zero_grad()
        loss.backward()
        
        # Iterative update
        adv_image = adv_image + alpha * adv_image.grad.data.sign()
        
        # Projection (keep within epsilon-ball of original and valid range)
        eta = torch.clamp(adv_image - original_image, -epsilon, epsilon)
        adv_image = torch.clamp(original_image + eta, -1, 1).detach()
        
    return adv_image

def run_adversarial_audit(image_path, epsilon=0.01, method='pgd', use_defense=False):
    print(f"--- Starting Adversarial Audit ---")
    print(f"Epsilon: {epsilon}, Method: {method}, Defense: {'ENABLED' if use_defense else 'DISABLED'}")
    
    # Initialize wrapper
    wrapper = EdgeFaceWrapper(device='cpu', use_defense=use_defense)
    model = wrapper.model
    
    # Load and preprocess image
    img = Image.open(image_path).convert('RGB')
    input_tensor = wrapper.transform(img).unsqueeze(0).to(wrapper.device)
    
    # 1. Get original embedding (ALWAYS without defense for ground truth)
    with torch.no_grad():
        original_emb_tensor = model(input_tensor)
        original_emb = original_emb_tensor.cpu().numpy().flatten()
    
    # 2. Generate adversarial image (Attack the NAKED model)
    if method == 'fgsm':
        adv_tensor = fgsm_attack(model, input_tensor, epsilon, original_emb_tensor)
    else:
        adv_tensor = pgd_attack(model, input_tensor, epsilon, original_emb_tensor)
    
    # 3. Get adversarial embedding
    if use_defense:
        # If defense is enabled, we apply it to the adversarial tensor before checking the result
        # Convert tensor back to image to apply our defenses
        adv_img_data = (adv_tensor.squeeze().cpu().detach().numpy().transpose(1, 2, 0) * 0.5) + 0.5
        adv_img_data = (np.clip(adv_img_data, 0, 1) * 255).astype(np.uint8)
        adv_pil = Image.fromarray(adv_img_data)
        
        # Apply defense logic
        defended_pil = wrapper._apply_defenses(adv_pil)
        adv_tensor_final = wrapper.transform(defended_pil).unsqueeze(0).to(wrapper.device)
    else:
        adv_tensor_final = adv_tensor

    with torch.no_grad():
        adv_emb = model(adv_tensor_final).cpu().numpy().flatten()
    
    # 4. Compare
    def similarity(v1, v2):
        return np.dot(v1, v2) / (np.linalg.norm(v1) * np.linalg.norm(v2))
    
    sim = similarity(original_emb, adv_emb)
    
    print(f"Original vs Adversarial Similarity: {sim:.4f}")
    
    if sim < 0.5:
        print("RESULT: SUCCESSFUL ATTACK! (Similarity fell below threshold 0.5)")
        print("ALERT: The model is VULNERABLE.")
    else:
        print("RESULT: MODEL RESISTED. (Similarity stayed above threshold 0.5)")
        print("SUCCESS: The model is ROBUST (Defenses working).")

    # Save adversarial image for visual inspection
    adv_img_data = (adv_tensor.squeeze().cpu().detach().numpy().transpose(1, 2, 0) * 0.5) + 0.5
    adv_img_data = (np.clip(adv_img_data, 0, 1) * 255).astype(np.uint8)
    Image.fromarray(adv_img_data).save("adversarial_sample.jpg")
    print(f"Sample saved to adversarial_sample.jpg")

if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument("path", help="Path to face image")
    parser.add_argument("--epsilon", type=float, default=0.01)
    parser.add_argument("--method", choices=['fgsm', 'pgd'], default='pgd')
    parser.add_argument("--defense", action="store_true", help="Enable adversarial defenses")
    
    args = parser.parse_args()
    run_adversarial_audit(args.path, args.epsilon, args.method, args.defense)

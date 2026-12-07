"""Monta os PDFs de impressão do brinde a partir dos PNG gerados por brinde.js (300 dpi, com sangria de 3 mm)."""
import json
from PIL import Image
P = '/home/user/denise-/identidade-advm/papelaria/impressao/'
pessoas = json.load(open(P + 'pessoas.json'))
frente = Image.open(P + 'cartao-frente.png').convert('RGB')
for p in pessoas:
    verso = Image.open(P + f"cartao-verso-{p['arq']}.png").convert('RGB')
    frente.save(P + f"cartao-{p['arq']}.pdf", save_all=True, append_images=[verso], resolution=300)
Image.open(P + 'papel-timbrado-a4.png').convert('RGB').save(P + 'papel-timbrado-a4-sangria.pdf', resolution=300)
print('pdfs ok')

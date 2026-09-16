import glob
import re
import json

files = glob.glob('/home/kali/İndirilenler/alpermdr.github.io-main (1)/alpermdr.github.io-main/*.html')
for file in files:
    with open(file, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Check if cv.html link already exists to avoid duplicates
    if 'href="cv.html"' in content:
        continue
    
    # 1. Update nav-menu
    content = re.sub(
        r'(<li><a href="projects\.html".*?</li>)',
        r'\1\n      <li><a href="cv.html"          data-i18n="nav-cv">CV</a></li>',
        content
    )
    
    # 2. Update nav-drawer
    content = re.sub(
        r'(<a href="projects\.html".*?Projeler</a>)',
        r'\1\n  <a href="cv.html"          data-i18n="nav-cv">CV</a>',
        content
    )

    with open(file, 'w', encoding='utf-8') as f:
        f.write(content)

trans_file = '/home/kali/İndirilenler/alpermdr.github.io-main (1)/alpermdr.github.io-main/translations.json'
with open(trans_file, 'r', encoding='utf-8') as f:
    data = json.load(f)

if "nav-cv" not in data["tr"]:
    # Insert nav-cv after nav-projects
    new_tr = {}
    for k, v in data["tr"].items():
        new_tr[k] = v
        if k == "nav-projects":
            new_tr["nav-cv"] = "Özgeçmiş"
    data["tr"] = new_tr

if "nav-cv" not in data["en"]:
    new_en = {}
    for k, v in data["en"].items():
        new_en[k] = v
        if k == "nav-projects":
            new_en["nav-cv"] = "CV"
    data["en"] = new_en

with open(trans_file, 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=4, ensure_ascii=False)

print("Navigation updated successfully.")

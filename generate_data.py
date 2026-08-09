import pypdf
import json
import re
import unicodedata
import os

global_pdf = r"c:\Users\VICTOR MOSSO\Desktop\Carrera Tunja\GENERAL GLOBAL.pdf"
diplomas_pdf = r"c:\Users\VICTOR MOSSO\Desktop\Carrera Tunja\Diplomas\DIPLOMAS.pdf"
output_json = r"c:\Users\VICTOR MOSSO\Desktop\Carrera Tunja\data.json"

def normalize_name(name):
    if not name:
        return ""
    name = unicodedata.normalize('NFD', name)
    name = "".join([c for c in name if unicodedata.category(c) != 'Mn'])
    name = name.upper().strip()
    name = re.sub(r'[^A-Z\s]', '', name)
    name = re.sub(r'\s+', ' ', name)
    return name

def get_gender(category, gen_tot):
    # Normalize category text: lowercase, remove accents
    cat_norm = "".join([c for c in unicodedata.normalize('NFD', category) if unicodedata.category(c) != 'Mn']).lower()
    # Replace non-alphanumeric/non-space chars
    cat_norm = re.sub(r'[^a-z0-9\s]', '', cat_norm)
    
    if "mayores" in cat_norm:
        return "Hombres" if gen_tot == 19 else "Damas"
    elif "sub 18" in cat_norm:
        return "Hombres" if gen_tot == 8 else "Damas"
    elif "recreativa" in cat_norm:
        return "Hombres" if gen_tot == 8 else "Damas"
    elif "master a" in cat_norm or "mster a" in cat_norm:
        return "Hombres" if gen_tot == 13 else "Damas"
    elif "master b" in cat_norm or "mster b" in cat_norm:
        return "Hombres" if gen_tot == 12 else "Damas"
    elif "master c" in cat_norm or "mster c" in cat_norm:
        return "Hombres" if gen_tot == 15 else "Damas"
    return "Unknown"


# Parse global runners
reader_global = pypdf.PdfReader(global_pdf)
text_global = ""
for page in reader_global.pages:
    text_global += page.extract_text() + "\n"

lines = text_global.split('\n')
reconstructed_lines = []
current_line = ""
for line in lines:
    line_str = line.strip()
    if not line_str:
        continue
    if re.match(r'^\d+\.', line_str):
        if current_line:
            reconstructed_lines.append(current_line)
        current_line = line_str
    else:
        if current_line:
            current_line += " " + line_str
        else:
            current_line = line_str
if current_line:
    reconstructed_lines.append(current_line)

cat_pattern = re.compile(r'\s+(Recreativa \(\s*8K\s*\)|M.ster\s+[ABC]\s*\(\s*10K\s*\)|M.ster\s+[ABC]\s*\(\s*10k\s*\)|Mayores \(\s*10K\s*\)|Sub\s+18\s*\(\s*8K\s*\))', re.IGNORECASE)
pattern = re.compile(r'^(\d+)\.\s+(\d+)\s+(.*?)\s+(\d{1,2}:\d{2}:\d{2})\s+(\S+)\s+([\d,]+\s*Km/h)\s+([\d,:]+\s*Min/km)', re.IGNORECASE)

runners = []
for idx, rl in enumerate(reconstructed_lines):
    match = pattern.match(rl)
    if match:
        puesto = int(match.group(1))
        dorsal = int(match.group(2))
        mid_text = match.group(3).strip()
        tiempo = match.group(4)
        dif = match.group(5)
        vel = match.group(6)
        ritmo = match.group(7)
        
        cat_match = cat_pattern.search(mid_text)
        if cat_match:
            cat = cat_match.group(1).strip()
            nombre = mid_text[:cat_match.start()].strip()
        else:
            cat_match_gen = re.search(r'\s+([A-Za-z0-9\s]+\(\d+[Kk]\))$', mid_text)
            if cat_match_gen:
                cat = cat_match_gen.group(1).strip()
                nombre = mid_text[:cat_match_gen.start()].strip()
            else:
                cat = "Unknown"
                nombre = mid_text
                
        runners.append({
            "puesto": puesto,
            "dorsal": dorsal,
            "nombre_original": nombre,
            "norm_nombre": normalize_name(nombre),
            "categoria_original": cat,
            "tiempo": tiempo,
            "diferencia": dif,
            "velocidad_promedio": vel,
            "ritmo": ritmo,
        })

# Parse diplomas
reader_dip = pypdf.PdfReader(diplomas_pdf)
diplomas = []
gender_regex = re.compile(r'(\d+)\.\s*/\s*129\s*(\d+)\.\s*/\s*(\d+)')

for page_idx in range(len(reader_dip.pages)):
    page = reader_dip.pages[page_idx]
    text = page.extract_text()
    flat_text = " ".join(text.split())
    lines_dip = [l.strip() for l in text.split('\n') if l.strip()]
    
    name = "Unknown"
    category = "Unknown"
    number = "Unknown"
    
    # Extract name and category
    for l_idx, line in enumerate(lines_dip):
        if "CERTIFICA LA PARTICIPACION" in line.upper():
            if l_idx + 1 < len(lines_dip):
                name = lines_dip[l_idx+1]
        if "DE LA CATEGORIA" in line.upper() or "DE LA CATEGORÍ" in line.upper():
            if l_idx + 1 < len(lines_dip):
                category = lines_dip[l_idx+1]
            if l_idx + 2 < len(lines_dip):
                number = lines_dip[l_idx+2]
                
    # Extract gender stats
    gen_pos = None
    gen_tot = None
    gender_match = gender_regex.search(flat_text)
    if gender_match:
        gen_pos = int(gender_match.group(2))
        gen_tot = int(gender_match.group(3))
    else:
        alt_match = re.search(r'129\s*(\d+)\.\s*/\s*(\d+)', flat_text)
        if alt_match:
            gen_pos = int(alt_match.group(1))
            gen_tot = int(alt_match.group(2))
            
    # Extract category stats
    cat_pos = None
    cat_tot = None
    cat_match = re.search(r'CATEGORIA\s*(\d+)\.\s*/\s*(\d+)', flat_text, re.IGNORECASE)
    if cat_match:
        cat_pos = int(cat_match.group(1))
        cat_tot = int(cat_match.group(2))
                
    diplomas.append({
        "page": page_idx + 1,
        "name": name,
        "norm_name": normalize_name(name),
        "category": category,
        "number": number,
        "gen_pos": gen_pos,
        "gen_tot": gen_tot,
        "cat_pos": cat_pos,
        "cat_tot": cat_tot
    })

# Match and generate clean records
matched_records = []
unmatched_diplomas = list(diplomas)

for runner in runners:
    found = False
    for dip in unmatched_diplomas:
        if runner["norm_nombre"] == dip["norm_name"]:
            # Use the clean name and category from the diploma
            clean_name = dip["name"]
            clean_category = dip["category"]
            
            if "Mster" in clean_category:
                clean_category = clean_category.replace("Mster", "Máster")
                
            # Classify gender
            gender = get_gender(clean_category, dip["gen_tot"])
            
            matched_records.append({
                "puesto": runner["puesto"],
                "dorsal": runner["dorsal"],
                "nombre": clean_name,
                "categoria": clean_category,
                "genero": gender,
                "tiempo": runner["tiempo"],
                "diferencia": runner["diferencia"],
                "velocidad_promedio": runner["velocidad_promedio"],
                "ritmo": runner["ritmo"],
                "diploma_page": dip["page"],
                "posicion_categoria": dip["cat_pos"],
                "posicion_genero": dip["gen_pos"]
            })
            unmatched_diplomas.remove(dip)
            found = True
            break
            
    if not found:
        # Fallback if not matched
        clean_name = runner["nombre_original"].replace("", "á").replace("", "é").replace("", "í").replace("", "ó").replace("", "ú")
        clean_category = runner["categoria_original"].replace("Mster", "Máster")
        matched_records.append({
            "puesto": runner["puesto"],
            "dorsal": runner["dorsal"],
            "nombre": clean_name,
            "categoria": clean_category,
            "genero": "Unknown",
            "tiempo": runner["tiempo"],
            "diferencia": runner["diferencia"],
            "velocidad_promedio": runner["velocidad_promedio"],
            "ritmo": runner["ritmo"],
            "diploma_page": None,
            "posicion_categoria": None,
            "posicion_genero": None
        })

print(f"Generated {len(matched_records)} records.")

# Save to JSON
with open(output_json, 'w', encoding='utf-8') as f:
    json.dump(matched_records, f, indent=2, ensure_ascii=False)
    
print(f"Saved data to {output_json}")

# Split diplomas automatically
try:
    from split_diplomas import split_pdf
    output_directory = r"c:\Users\VICTOR MOSSO\Desktop\Carrera Tunja\Diplomas_Individual"
    if not os.path.exists(output_directory) or len(os.listdir(output_directory)) < len(reader_dip.pages):
        print("Splitting diplomas...")
        split_pdf(diplomas_pdf, output_directory)
    else:
        print("Diplomas already split, skipping.")
except Exception as e:
    print("Error splitting diplomas:", e)

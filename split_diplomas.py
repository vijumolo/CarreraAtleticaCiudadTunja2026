import os
import pypdf

def split_pdf(input_pdf_path, output_dir):
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)
        print(f"Created directory: {output_dir}")
        
    print(f"Reading {input_pdf_path}...")
    reader = pypdf.PdfReader(input_pdf_path)
    total_pages = len(reader.pages)
    print(f"Total pages to split: {total_pages}")
    
    for page_num in range(total_pages):
        writer = pypdf.PdfWriter()
        writer.add_page(reader.pages[page_num])
        
        # Save page as diploma_pag_{1-based_page_num}.pdf
        output_filename = os.path.join(output_dir, f"diploma_pag_{page_num + 1}.pdf")
        with open(output_filename, 'wb') as out_file:
            writer.write(out_file)
            
        if (page_num + 1) % 20 == 0 or (page_num + 1) == total_pages:
            print(f"Split {page_num + 1}/{total_pages} pages...")
            
    print("PDF splitting completed successfully!")

if __name__ == "__main__":
    diplomas_pdf = r"c:\Users\VICTOR MOSSO\Desktop\Carrera Tunja\Diplomas\DIPLOMAS.pdf"
    output_directory = r"c:\Users\VICTOR MOSSO\Desktop\Carrera Tunja\Diplomas_Individual"
    
    split_pdf(diplomas_pdf, output_directory)

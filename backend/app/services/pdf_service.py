import pymupdf as fitz
from io import BytesIO
from typing import List, Dict, Any

#===============================================
# extract links from a pdf file
#===============================================

def extract_links(pdf_bytes: bytes) -> List[Dict[str, Any]]:

    links_data = []

    try:
        doc = fitz.open(stream=pdf_bytes, filetype="pdf")

        for page_number in range(len(doc)):

            page = doc[page_number]

            links = page.get_links()

            for link in links:

                # Only external URL links
                if "uri" in link:

                    links_data.append({
                        "page": page_number + 1,
                        "url": link["uri"],
                        "xref": link["xref"],
                        "rect": {
                            "x0": link["from"].x0,
                            "y0": link["from"].y0,
                            "x1": link["from"].x1,
                            "y1": link["from"].y1,
                        }
                    })

        doc.close()

        return links_data

    except Exception as e:
        raise Exception(f"Failed to extract links: {str(e)}")
    

#===============================================
# update links in a pdf file
#===============================================

def update_links(pdf_bytes: bytes, updates: list):

    try:
        doc = fitz.open(stream=pdf_bytes, filetype="pdf")

        for page_number in range(len(doc)):

            page = doc[page_number]

            links = page.get_links()

            for link in links:

                current_xref = link.get("xref")

                for update in updates:

                    if current_xref == update["xref"]:

                        # Delete old link
                        page.delete_link(link)

                        # Insert new updated link
                        new_link = {
                            "kind": fitz.LINK_URI,
                            "from": link["from"],
                            "uri": update["new_url"]
                        }

                        page.insert_link(new_link)

        output_stream = BytesIO()

        doc.save(output_stream)

        doc.close()

        output_stream.seek(0)

        return output_stream

    except Exception as e:
        raise Exception(f"Failed to update links: {str(e)}")
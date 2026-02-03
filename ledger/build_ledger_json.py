import json
import openpyxl

def build(xlsx_path: str, out_json_path: str, sheet_name='fix10.2'):
    wb = openpyxl.load_workbook(xlsx_path, data_only=True)
    ws = wb[sheet_name]
    ledger = {}
    for no, title, ref, owner, link in ws.iter_rows(min_row=2, values_only=True):
        if no is None:
            continue
        ledger[int(no)] = {
            "title": title or "",
            "reference": ref or "",
            "owner": owner or "",
            "docLink": link or ""
        }
    with open(out_json_path, "w", encoding="utf-8") as f:
        json.dump(ledger, f, ensure_ascii=False, indent=2)

if __name__ == "__main__":
    import sys
    build(sys.argv[1], sys.argv[2])

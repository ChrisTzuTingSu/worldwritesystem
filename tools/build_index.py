"""Rebuild the local index from the pinned Glottolog CLDF release and Natural Earth.
Usage: python3 tools/build_index.py languages.csv values.csv ne_110m_admin_0_countries.geojson
"""
import csv
import json
import sys
from pathlib import Path

data = Path(__file__).resolve().parents[1] / "data"
csv.field_size_limit(20000000)
with open(sys.argv[1], encoding="utf-8-sig") as stream:
    rows = {row["ID"]: row for row in csv.DictReader(stream)}
category, parent = {}, {}
with open(sys.argv[2], encoding="utf-8-sig") as stream:
    for row in csv.DictReader(stream):
        if row["Parameter_ID"] == "category":
            category[row["Language_ID"]] = row["Value"]
        elif row["Parameter_ID"] == "classification":
            parent[row["Language_ID"]] = row["Value"].split("/")[-1]
# Administrative containers such as "Unclassified X" are not genealogical clades.
for key, ancestor in list(parent.items()):
    while category[ancestor] == "Pseudo_Family" and ancestor in parent:
        ancestor = parent[ancestor]
    parent[key] = ancestor
languages = {}
families = {}
for key, entry in rows.items():
    if category[key] != "Spoken_L1_Language":
        continue
    path = []
    cursor = key
    while cursor in parent:
        cursor = parent[cursor]
        assert cursor not in path and category[cursor] == "Family", (cursor, entry["Name"])
        path.append(cursor)
        families[cursor] = [rows[cursor]["Name"], parent.get(cursor, "")]
    assert path or entry["Is_Isolate"] == "true", entry["Name"]
    languages[key] = [entry["Name"], entry["ISO639P3code"], parent.get(key, ""), entry["Countries"]]
with open(sys.argv[3], encoding="utf-8") as stream:
    countries = {p["ADMIN"]: p["ISO_A2_EH"] for f in json.load(stream)["features"]
                 if (p := f["properties"])["ISO_A2_EH"] != "-99"}
assert not set(countries).difference(f["properties"]["ADMIN"] for f in json.loads((data / "countries.geojson").read_text())["features"])
result = {"version": "5.4", "license": "CC BY 4.0", "source": "https://doi.org/10.5281/zenodo.24101243",
          "languages": languages, "families": families, "countries": countries}
(data / "genealogy.json").write_text(json.dumps(result, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf8")
print(len(languages), "languages,", len(families), "groups,", len(countries), "geographic lookup keys")

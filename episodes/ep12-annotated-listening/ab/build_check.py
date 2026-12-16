"""PureAnvil EP.12 A/B Validator — modeled directly on tamersalama/annotated-listening/antar/build.py."""
import json
import sys
from pathlib import Path

KNOWN_SEATS = {
    "flutes", "oboes", "clarinets", "bassoons",
    "horns", "trumpets", "trombones", "timpani", "harp",
    "violins1", "violins2", "violas", "cellos", "basses", "all"
}

MARKS = {
    "K": 294.3, "L": 309.2, "M": 326.2, "M.ff": 345.5,
    "N": 350.4, "N2": 360.9, "N3": 363.5, "O": 380.1,
    "P": 441.8, "end": 495.2
}
LOW_STRINGS_TACET_FROM = MARKS["N2"]  # 360.9s: cellos & basses "tacet al fine"


def validate(data: dict, mode: str) -> dict:
    errors = []
    cues_out = []
    cues = data.get("cues", [])

    for i, c in enumerate(cues, 1):
        if mode == "marks":
            if c.get("from") not in MARKS or c.get("to") not in MARKS:
                errors.append(f"c{i:02d}: unknown score mark {c.get('from')} -> {c.get('to')}")
                continue
            start = round(MARKS[c["from"]] + c.get("fromOffset", 0), 1)
            end = round(MARKS[c["to"]] + c.get("toOffset", 0), 1)
        else:
            start = float(c.get("start", 0))
            end = float(c.get("end", 0))

        if end <= start:
            errors.append(f"c{i:02d}: end {end}s <= start {start}s")

        seats_used = []
        for ins in c.get("instruments", []):
            raw_seats = ins.get("seats", [])
            if isinstance(raw_seats, str):
                raw_seats = [raw_seats]
            for s in raw_seats:
                seats_used.append(s)
                if s not in KNOWN_SEATS:
                    errors.append(f"c{i:02d}: unknown seat {s!r} (SVG cannot light up)")
                if s in ("cellos", "basses", "all") and start >= LOW_STRINGS_TACET_FROM:
                    errors.append(f"c{i:02d} ({start}s): {s!r} named after N2 tacet al fine (360.9s)")

        cues_out.append({
            "id": f"c{i:02d}",
            "start": start,
            "end": end,
            "caption": c.get("caption", ""),
            "seats": seats_used,
            "instruments": c.get("instruments", []),
        })

    # Check cue timeline continuity (gaps/overlaps)
    for a, b in zip(cues_out, cues_out[1:]):
        if abs(a["end"] - b["start"]) > 0.11:
            errors.append(f"cue timeline gap/overlap: {a['id']} ends {a['end']}s -> {b['id']} starts {b['start']}s")

    # Check chapters continuity
    chapters = data.get("chapters", [])
    ch_out = []
    for ch in chapters:
        if mode == "marks":
            if ch.get("from") not in MARKS or ch.get("to") not in MARKS:
                errors.append(f"chapter {ch.get('title')!r}: unknown mark")
                continue
            cs, ce = MARKS[ch["from"]], MARKS[ch["to"]]
        else:
            cs, ce = float(ch.get("start", 0)), float(ch.get("end", 0))
        ch_out.append({"title": ch.get("title", ""), "start": cs, "end": ce})

    for a, b in zip(ch_out, ch_out[1:]):
        if abs(a["end"] - b["start"]) > 0.11:
            errors.append(f"chapter gap/overlap: {a['title']!r} ({a['end']}s) -> {b['title']!r} ({b['start']}s)")

    return {
        "mode": mode,
        "cueCount": len(cues_out),
        "chapterCount": len(ch_out),
        "errorCount": len(errors),
        "errors": errors,
        "passed": len(errors) == 0,
        "cues": cues_out,
        "chapters": ch_out,
    }


if __name__ == "__main__":
    mode = sys.argv[1]
    in_file = Path(sys.argv[2])
    raw = in_file.read_text()
    # Strip markdown fences if present
    raw = raw.strip()
    if raw.startswith("```"):
        raw = "\n".join(raw.splitlines()[1:])
        if raw.endswith("```"):
            raw = "\n".join(raw.splitlines()[:-1])
    data = json.loads(raw)
    res = validate(data, mode)
    print(json.dumps(res, ensure_ascii=False, indent=2))

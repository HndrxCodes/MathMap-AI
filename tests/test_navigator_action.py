from app import navigator as N

LIM = {"type": "practice", "concept": "limit", "label": "Practice Limits"}


def _c(name):
    return N._resolve(name)


def test_one_button_follows_closing_suggestion():
    text = ("Focus on **Limits** and **Functions**.\n- Limits requires Functions.\n\n"
            "Try the practice on **Limits** now to build momentum.")
    a = N.one_action(text, [{"type": "lesson", "concept": _c("Functions")}])
    assert a == [{"type": "lesson", "concept": _c("Limits"), "label": "Start learning Limits"}]


def test_scan_stays_and_no_suggestion_means_no_button():
    scan = {"type": "scan", "label": "Find my root cause"}
    assert N.one_action("Take the test first.", [scan]) == [scan]
    assert N.one_action("You answered 4 of 5 correctly.", []) == []

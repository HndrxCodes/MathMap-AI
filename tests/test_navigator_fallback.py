from types import SimpleNamespace as NS

from app import clients, navigator as N


def _resp(text):
    return NS(choices=[NS(message=NS(content=text, tool_calls=None), finish_reason="stop")], usage=None)


def test_fallback_gets_real_data(monkeypatch):
    seen = []

    def create(model, messages, **kw):
        seen.append((model, [m["role"] for m in messages]))
        return _resp("" if model == clients.ORCHESTRATOR_MODEL else "Practice Limits.")

    monkeypatch.delenv("NAV_MODEL", raising=False)
    monkeypatch.setattr(clients, "FALLBACK_MODEL", "fallback/x")
    monkeypatch.setattr(clients, "nebius_client", NS(chat=NS(completions=NS(create=create))))
    monkeypatch.setattr(N.time, "sleep", lambda s: None)
    text, trace, _, model = N._run("fb-test", "I only have 10 minutes", [])
    assert model == "fallback/x" and text == "Practice Limits."
    assert [m for m, _ in seen] == [clients.ORCHESTRATOR_MODEL] * 3 + ["fallback/x"]
    assert [t["tool"] for t in trace] == ["get_progress", "build_session_plan"]
    assert seen[-1][1][-1] == "tool"

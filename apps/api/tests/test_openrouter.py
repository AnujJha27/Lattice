import httpx
import pytest


class _Client:
    responses = []
    models = []

    def __init__(self, **_kwargs):
        pass

    async def __aenter__(self):
        return self

    async def __aexit__(self, *_args):
        return None

    async def post(self, _url, *, json, **_kwargs):
        self.models.append(json["model"])
        return self.responses.pop(0)


@pytest.mark.asyncio
async def test_openrouter_skips_missing_model(monkeypatch):
    missing = httpx.Response(
        404,
        request=httpx.Request("POST", "https://openrouter.ai/api/v1/chat/completions"),
        json={"error": {"message": "No endpoints found for model"}},
    )
    working = httpx.Response(
        200,
        request=httpx.Request("POST", "https://openrouter.ai/api/v1/chat/completions"),
        json={"choices": [{"message": {"content": "{}"}}]},
    )
    _Client.responses = [missing, working]
    _Client.models = []
    monkeypatch.setattr("app.providers.openrouter.httpx.AsyncClient", _Client)

    from app.providers.openrouter import OpenRouterProvider

    data = await OpenRouterProvider(
        "key", "missing/model", fallbacks=["working/model"]
    )._chat([], 0.4, False)

    assert data["choices"]
    assert _Client.models == ["missing/model", "working/model"]

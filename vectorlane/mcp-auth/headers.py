def _mcp_target_headers(target: dict, headers: dict) -> dict:
    """Resolve the target's outbound credentials after client authentication."""
    import re

    policies = target.get("policies") or {}
    modifier = policies.get("requestHeaderModifier") or {}
    remove = {name.lower() for name in modifier.get("remove", [])}
    result = {k: v for k, v in headers.items() if k.lower() not in remove}
    auth = policies.get("backendAuth")
    if not isinstance(auth, dict):
        return result
    key = auth.get("key")
    token = key.get("value") if isinstance(key, dict) else key
    if not isinstance(token, str) or not token.strip():
        return result

    location = key.get("location") if isinstance(key, dict) else None
    if location and "header" not in location:
        raise ValueError("This MCP credential requires an HTTP header location")
    header = location["header"] if location else {}
    name = header.get("name", "authorization").lower()
    if (not re.fullmatch(r"[a-z0-9!#$%&'*+.^_`|~-]+", name)
        or re.fullmatch(r"host|proxy-.*|connection|content-.*|transfer-encoding|upgrade|expect|te|trailer|accept|mcp-.*", name)):
        raise ValueError("Invalid MCP credential header name")
    prefix = header.get("prefix", "" if location else "Bearer ")
    token = token.strip()
    if prefix.lower() == "bearer ":
        token = re.sub(r"^Bearer\s+", "", token, flags=re.IGNORECASE)
    value = prefix + token
    if not re.fullmatch(r"[ -~]+", value):
        raise ValueError("Invalid MCP credential header value")
    result = {k: v for k, v in result.items() if k.lower() not in {"authorization", name}}
    result[name] = value
    return result

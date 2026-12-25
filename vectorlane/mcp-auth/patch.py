from pathlib import Path

root = Path("/tmp/mcp-auth")
gateway = Path("/app/start_local_gateway.py")
bundle = Path("/app/ui/dist/assets/index-CF69--52.js")


def replace_once(source, old, new):
    if source.count(old) != 1:
        raise ValueError(f"Unexpected v2.5 source near {old[:70]!r}")
    return source.replace(old, new)


code = gateway.read_text()
probe = code.index("async def _probe_single_mcp_target(")
code = code[:probe] + (root / "headers.py").read_text() + "\n\n" + code[probe:]
anchor = '    t0 = time.perf_counter()\n    headers = {"Content-Type": "application/json", "Accept": "application/json, text/event-stream"}'
code = replace_once(code, anchor, anchor + "\n    headers = _mcp_target_headers(t, headers)")
code = replace_once(code, "headers=forward_headers, content=body", "headers=_mcp_target_headers(http_targets[0], forward_headers), content=body")
anchor = '    base_headers = {k: request.headers[k]'
code = replace_once(code, anchor, '    targets_by_name = {str(t["name"]): t for t in targets}\n' + anchor)
code = replace_once(code, "headers=base_headers, content=raw_body", "headers=_mcp_target_headers(targets_by_name[tname], base_headers), content=raw_body")
for following, target in [('if str(t["name"]) in sid_map:', "t"), ("if tname in sid_map:", "targets_by_name[tname]")]:
    anchor = "                h = {**base_headers}\n                " + following
    code = replace_once(code, anchor, anchor.replace("{**base_headers}", f"_mcp_target_headers({target}, base_headers)"))
code = replace_once(code, "        h = {**base_headers}\n        if tname in sid_map:", "        h = _mcp_target_headers(chosen, base_headers)\n        if tname in sid_map:")
compile(code, str(gateway), "exec")
gateway.write_text(code)

js = bundle.read_text()
js = replace_once(js, "function XZ(e){", (root / "form.js").read_text(encoding="utf-8-sig") + "\nfunction XZ(e){")
site = "b?null:(0,_.jsx)(XZ,{help:e.help,value:m,onChange:e=>C({policies:e})})"
js = replace_once(js, site, site.replace("(XZ,", '(o==="openapi"?XZ:McpBackendPolicies,'))
save_check = 'function T(){try{return y(null),S()}catch(e){return y(e instanceof Error?e.message:`Invalid server configuration`),null}}'
js = replace_once(js, save_check, save_check.replace('y(null),S()', 'y(null),((o==="mcp"||o==="sse")&&!b&&validateMcpAuth(decodeMcpAuth(m?.backendAuth))),S()'))
bundle.write_text(js)

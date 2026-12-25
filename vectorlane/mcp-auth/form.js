function mcpAuthType(auth) {
  if (!auth) return "inherit";
  if (!Uq(auth) || Object.keys(auth).length !== 1) return "custom";
  if (auth.none === true) return "none";
  if (typeof auth.key === "string") return "bearer";
  if (Uq(auth.key) && Object.keys(auth.key).length === 1 && typeof auth.key.value === "string") return "bearer";
  if (Uq(auth.basic) && Object.keys(auth.basic).every(k => ["username","password"].includes(k))
      && typeof auth.basic.username === "string" && typeof auth.basic.password === "string") return "basic";
  if (Uq(auth.apiKey) && Object.keys(auth.apiKey).every(k => ["header","value"].includes(k))
      && typeof auth.apiKey.header === "string" && typeof auth.apiKey.value === "string") return "apiKey";
  return "custom";
}

function validateMcpAuth(auth) {
  switch (mcpAuthType(auth)) {
    case "bearer": {
      const token = (auth.key.value ?? auth.key).trim().replace(/^Bearer(?:\s+|$)/i, "");
      if (!token || /\s/.test(token) || !/^[\x21-\x7e]+$/.test(token)) throw Error("Nhập Bearer token hợp lệ.");
      break;
    }
    case "basic":
      if (!auth.basic.username || auth.basic.username.includes(":") || !auth.basic.password)
        throw Error("Nhập Username và Password. Username không được chứa dấu hai chấm.");
      break;
    case "apiKey":
      if (!/^[A-Za-z0-9!#$%&'*+.^_`|~-]+$/.test(auth.apiKey.header)
          || /^(host|authorization|proxy-.*|connection|content-.*|transfer-encoding|upgrade|expect|te|trailer|accept|mcp-.*)$/i.test(auth.apiKey.header))
        throw Error("Nhập tên header API riêng, ví dụ X-API-Key.");
      if (!auth.apiKey.value.trim() || !/^[\x20-\x7e]+$/.test(auth.apiKey.value))
        throw Error("Nhập giá trị API key hợp lệ.");
      break;
  }
}

function McpBackendPolicies(props) {
  const h = _.jsx;
  const policies = props.value || {};
  const {backendAuth, ...other} = policies;
  const removed = other.requestHeaderModifier?.remove || [];
  const noAuth = removed.some(name=>name.toLowerCase()==="authorization");
  const auth = decodeMcpAuth(backendAuth) ?? (noAuth ? {none:true} : undefined);
  const mode = mcpAuthType(auth);
  const [tab, setTab] = g.useState("auth");
  function save(next) { props.onChange(Object.keys(next).length ? next : undefined); }
  function updateAuth(next) {
    const out = {...other};
    const modifier = {...out.requestHeaderModifier};
    const names = removed.filter(name=>name.toLowerCase()!=="authorization");
    if (next?.none) names.push("authorization");
    if (names.length) modifier.remove=names; else delete modifier.remove;
    if (Object.keys(modifier).length) out.requestHeaderModifier=modifier; else delete out.requestHeaderModifier;
    if (next && !next.none) out.backendAuth=encodeMcpAuth(next);
    save(out);
  }
  function field(label, value, onChange, secret, placeholder) {
    return h(tX, {label, children:h("input", {
      type:secret ? "password" : "text", autoComplete:secret ? "new-password" : "off",
      spellCheck:false, "aria-label":label, placeholder, value,
      onChange:event=>onChange(event.target.value)
    })}, label);
  }
  const modes = {
    none:["No Auth", {none:true}],
    bearer:["Bearer Token", {key:{value:""}}],
    basic:["Basic Auth", {basic:{username:"",password:""}}],
    apiKey:["API Key", {apiKey:{header:"X-API-Key",value:""}}],
    inherit:["Inherit from client", undefined]
  };
  const hints = {
    none:"Gateway không gửi Authorization đến MCP này.",
    inherit:"Gateway chuyển tiếp Authorization của client nếu có.",
    bearer:"Dán token của MCP server. Gateway sẽ gửi Authorization: Bearer <token>.",
    basic:"Gateway gửi username và password trong header Authorization theo chuẩn Basic.",
    apiKey:"Gateway gửi API key trong HTTP header bạn chọn."
  };
  function authFields() {
    if (mode === "custom") return h(XZ, props);
    const fields = [h(tX, {label:"Auth type", children:h("select", {
      "aria-label":"Auth type", value:mode, onChange:event=>updateAuth(modes[event.target.value][1]),
      children:Object.entries(modes).map(([id,[label]])=>h("option",{value:id,children:label},id))
    }),hint:hints[mode]}, "mode")];
    if (mode === "bearer") fields.push(field("Token", auth.key.value ?? auth.key,
      value=>updateAuth({key:{value}}), true, "Token của MCP server"));
    if (mode === "basic") {
      for (const [key,label] of [["username","Username"],["password","Password"]])
        fields.push(field(label,auth.basic[key],value=>updateAuth({basic:{...auth.basic,[key]:value}}),key==="password",label));
    }
    if (mode === "apiKey") {
      fields.push(field("Header name",auth.apiKey.header,header=>updateAuth({apiKey:{...auth.apiKey,header}}),false,"X-API-Key"));
      fields.push(field("Value",auth.apiKey.value,value=>updateAuth({apiKey:{...auth.apiKey,value}}),true,"API key"));
    }
    return fields;
  }
  return h("section", {"aria-label":"MCP backend policies",
    style:{border:"1px solid #8290a450", borderRadius:12, overflow:"hidden"},
    children:[
      h("div", {style:{display:"flex",gap:6,padding:"10px 14px",borderBottom:"1px solid #8290a438"},
        children:[["auth","Authorization"],["advanced","Advanced policies"]].map(([id,label])=>h("button",{
          type:"button",className:"button","aria-pressed":tab===id,onClick:()=>setTab(id),
          style:tab===id?{borderColor:"#ef456a",fontWeight:700}:undefined,children:label
        },id))}, "nav"),
      h("div", {style:{display:"grid",gap:12,padding:16},
        children:tab==="auth"?authFields():h(XZ,{...props,value:other,onChange:updated=>{
          const next={...updated};
          if (backendAuth && !next.backendAuth) next.backendAuth=backendAuth;
          save(next);
        }})},tab)
    ]});
}
function decodeMcpAuth(auth) {
  const key = auth?.key;
  const header = key?.location?.header;
  if (!header || typeof key.value !== "string" ||
      Object.keys(key).some(k => !["value","location"].includes(k)) ||
      Object.keys(auth).length !== 1) return auth;
  if (header.name?.toLowerCase() === "authorization" && header.prefix === "Basic ") {
    try {
      const text = new TextDecoder("utf-8",{fatal:true}).decode(Uint8Array.from(atob(key.value), c=>c.charCodeAt(0)));
      const split = text.indexOf(":");
      if (split >= 0) return {basic:{username:text.slice(0,split),password:text.slice(split+1)}};
    } catch {}
  }
  if (!header.prefix) return {apiKey:{header:header.name,value:key.value}};
  return auth;
}

function encodeMcpAuth(model) {
  if (model?.basic) {
    const data = new TextEncoder().encode(model.basic.username + ":" + model.basic.password);
    const value = btoa(Array.from(data,byte=>String.fromCharCode(byte)).join(""));
    return {key:{value,location:{header:{name:"authorization",prefix:"Basic "}}}};
  }
  if (model?.apiKey) return {key:{value:model.apiKey.value,location:{header:{name:model.apiKey.header}}}};
  return model;
}

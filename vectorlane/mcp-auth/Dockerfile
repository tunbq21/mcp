FROM vectorlane-agentgateway:v2.5
USER root
COPY headers.py form.js patch.py /tmp/mcp-auth/
RUN python /tmp/mcp-auth/patch.py
USER appuser

#!/bin/bash
# Двойной клик — запускает помощник озвучки для словарей.
cd "$(dirname "$0")" && exec python3 tools/voice-server.py

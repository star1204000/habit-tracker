#!/bin/bash
URL="https://habit-tracker-two-khaki.vercel.app"
PASS=0
FAIL=0
ROUNDS=0

echo "=============================="
echo "  静态资源完整性验证 (10+ 轮)"
echo "  目标: $URL"
echo "=============================="

for round in $(seq 1 12); do
  ROUNDS=$round
  echo ""
  echo "--- 第 $round 轮验证 ---"

  # 1. index.html
  resp=$(curl -s -o /tmp/verify_index.html -w "%{http_code}" "$URL/")
  content=$(head -c 50 /tmp/verify_index.html)
  if [ "$resp" = "200" ] && echo "$content" | grep -q "<!DOCTYPE html>"; then
    echo "  ✅ index.html → 200 OK (HTML)"
    PASS=$((PASS+1))
  else
    echo "  ❌ index.html → $resp (NOT HTML: $content)"
    FAIL=$((FAIL+1))
  fi

  # 2. app.js
  resp=$(curl -s -o /tmp/verify_app.js -w "%{http_code}" "$URL/app.js")
  content=$(head -c 30 /tmp/verify_app.js)
  if [ "$resp" = "200" ] && echo "$content" | grep -q "const Store"; then
    echo "  ✅ app.js → 200 OK (JS)"
    PASS=$((PASS+1))
  else
    echo "  ❌ app.js → $resp (NOT JS: $content)"
    FAIL=$((FAIL+1))
  fi

  # 3. style.css
  resp=$(curl -s -o /tmp/verify_style.css -w "%{http_code}" "$URL/style.css")
  content=$(head -c 30 /tmp/verify_style.css)
  if [ "$resp" = "200" ] && echo "$content" | grep -q ":root"; then
    echo "  ✅ style.css → 200 OK (CSS)"
    PASS=$((PASS+1))
  else
    echo "  ❌ style.css → $resp (NOT CSS: $content)"
    FAIL=$((FAIL+1))
  fi

  # 4. sw.js
  resp=$(curl -s -o /tmp/verify_sw.js -w "%{http_code}" "$URL/sw.js")
  content=$(head -c 50 /tmp/verify_sw.js)
  if [ "$resp" = "200" ] && echo "$content" | grep -q "self.addEventListener"; then
    echo "  ✅ sw.js → 200 OK (Service Worker JS)"
    PASS=$((PASS+1))
  else
    echo "  ❌ sw.js → $resp (NOT SW: $content)"
    FAIL=$((FAIL+1))
  fi

  # 5. manifest.json
  resp=$(curl -s -o /tmp/verify_manifest.json -w "%{http_code}" "$URL/manifest.json")
  content=$(head -c 50 /tmp/verify_manifest.json)
  if [ "$resp" = "200" ] && echo "$content" | grep -q '"name"'; then
    echo "  ✅ manifest.json → 200 OK (JSON)"
    PASS=$((PASS+1))
  else
    echo "  ❌ manifest.json → $resp (NOT JSON: $content)"
    FAIL=$((FAIL+1))
  fi

  # 6. quotes.js
  resp=$(curl -s -o /tmp/verify_quotes.js -w "%{http_code}" "$URL/quotes.js")
  content=$(head -c 30 /tmp/verify_quotes.js)
  if [ "$resp" = "200" ] && echo "$content" | grep -q "BUILTIN_QUOTES"; then
    echo "  ✅ quotes.js → 200 OK (JS)"
    PASS=$((PASS+1))
  else
    echo "  ❌ quotes.js → $resp (NOT JS: $content)"
    FAIL=$((FAIL+1))
  fi

  # 7. icon-192.png
  resp=$(curl -s -o /tmp/verify_icon192.png -w "%{http_code}" "$URL/icons/icon-192.png")
  content=$(head -c 8 /tmp/verify_icon192.png | xxd | head -1)
  if [ "$resp" = "200" ] && echo "$content" | grep -q "8950 4e47"; then
    echo "  ✅ icon-192.png → 200 OK (PNG)"
    PASS=$((PASS+1))
  else
    echo "  ❌ icon-192.png → $resp (NOT PNG: $content)"
    FAIL=$((FAIL+1))
  fi

  # 8. icon-512.png
  resp=$(curl -s -o /tmp/verify_icon512.png -w "%{http_code}" "$URL/icons/icon-512.png")
  content=$(head -c 8 /tmp/verify_icon512.png | xxd | head -1)
  if [ "$resp" = "200" ] && echo "$content" | grep -q "8950 4e47"; then
    echo "  ✅ icon-512.png → 200 OK (PNG)"
    PASS=$((PASS+1))
  else
    echo "  ❌ icon-512.png → $resp (NOT PNG: $content)"
    FAIL=$((FAIL+1))
  fi

  # 9. Content-Type header verification for JS
  ct=$(curl -s -I "$URL/app.js" | grep -i "^content-type:" | tr -d '\r')
  if echo "$ct" | grep -qi "javascript"; then
    echo "  ✅ app.js Content-Type: correct"
    PASS=$((PASS+1))
  else
    echo "  ⚠️  app.js Content-Type: $ct"
    FAIL=$((FAIL+1))
  fi

  # 10. Content-Type header for manifest
  ct=$(curl -s -I "$URL/manifest.json" | grep -i "^content-type:" | tr -d '\r')
  if echo "$ct" | grep -qi "json"; then
    echo "  ✅ manifest.json Content-Type: correct"
    PASS=$((PASS+1))
  else
    echo "  ⚠️  manifest.json Content-Type: $ct"
    FAIL=$((FAIL+1))
  fi

  # 11. Verify no HTML leak into JS file (full check)
  js_len=$(wc -c < /tmp/verify_app.js)
  if [ "$js_len" -gt 1000 ]; then
    echo "  ✅ app.js size OK ($js_len bytes)"
    PASS=$((PASS+1))
  else
    echo "  ❌ app.js too small ($js_len bytes) - likely HTML leak"
    FAIL=$((FAIL+1))
  fi

  # 12. Verify SW has v2 cache name
  if head -c 100 /tmp/verify_sw.js | grep -q "v2"; then
    echo "  ✅ sw.js cache version: v2 (fresh deploy)"
    PASS=$((PASS+1))
  else
    echo "  ❌ sw.js still using old cache version"
    FAIL=$((FAIL+1))
  fi

  sleep 1
done

echo ""
echo "=============================="
echo "  验证完成"
echo "  总轮数: $ROUNDS"
echo "  通过: $PASS"
echo "  失败: $FAIL"
echo "=============================="

# Exit with failure if any failures
[ "$FAIL" -eq 0 ] && exit 0 || exit 1

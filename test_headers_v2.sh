#!/bin/bash

PORT=3000
echo "Hitting API and showing headers..."

for i in {1..2}
do
   echo "Request $i: "
   curl -v http://localhost:$PORT/ 2>&1 | grep -E "X-RateLimit|< HTTP"
   echo ""
done

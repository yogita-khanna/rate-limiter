#!/bin/bash

PORT=3000
echo "Hitting API and showing headers..."

for i in {1..2}
do
   echo "Request $i: "
   curl -s -i http://localhost:$PORT/ | grep -i "X-RateLimit"
   echo ""
done

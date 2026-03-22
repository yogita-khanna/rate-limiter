#!/bin/bash

PORT=3000
echo "Hitting API 7 times..."

for i in {1..7}
do
   echo -n "Request $i: "
   curl -s -o /dev/null -w "%{http_code}" http://localhost:$PORT/
   echo ""
done

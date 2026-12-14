$out = node src/index.js 2>&1
$out | Out-File "c:\Users\HP\Downloads\store-rating\backend\nodeout.txt" -Encoding UTF8

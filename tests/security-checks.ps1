$base = "http://localhost:5001/api/v1"
$jsonHdr = @{ "Content-Type" = "application/json" }

function Get-Code($method, $uri, $hdrs, $body) {
  try {
    $p = @{ Method = $method; Uri = $uri; UseBasicParsing = $true }
    if ($hdrs) { $p.Headers = $hdrs }
    if ($body) { $p.Body = $body; $p.ContentType = "application/json" }
    return (Invoke-WebRequest @p).StatusCode
  } catch { return $_.Exception.Response.StatusCode.value__ }
}

function New-TestUser($prefix) {
  $mail = $prefix + (Get-Random) + "@gmail.com"
  Invoke-RestMethod -Method Post -Uri "$base/auth/register" -Headers $jsonHdr -Body (@{ name = $prefix; email = $mail; password = "Test1234!" } | ConvertTo-Json) | Out-Null
  $login = Invoke-RestMethod -Method Post -Uri "$base/auth/login" -Headers $jsonHdr -Body (@{ email = $mail; password = "Test1234!" } | ConvertTo-Json)
  $tok = if ($login.data.token) { $login.data.token } else { $login.token }
  return @{ Authorization = "Bearer $tok" }
}

function Check($name, $got, $expected) {
  $mark = if ($got -eq $expected) { "PASS" } else { "FAIL" }
  "{0}  {1}  (got {2}, expected {3})" -f $mark, $name, $got, $expected
}

$userA = New-TestUser "usera"
$userB = New-TestUser "userb"

$plan = Invoke-RestMethod -Method Post -Uri "$base/plans" -Headers $userA -ContentType "application/json" -Body '{"title":"A plan","week_start_date":"2026-12-07"}'
$planId = $plan.data.id
Get-Code Post "$base/favorites" $userA '{"recipeId":1}' | Out-Null

"=== Cross-user access (plan id $planId)"
Check "B reads A's plan nutrition"  (Get-Code Get "$base/plans/$planId/nutrition" $userB) 404
Check "B reads A's plan"            (Get-Code Get "$base/plans/$planId" $userB) 404
Check "B deletes A's plan"          (Get-Code Delete "$base/plans/$planId" $userB) 404
Check "B deletes A's favorite"      (Get-Code Delete "$base/favorites/1" $userB) 404
$bFavs = Invoke-RestMethod "$base/favorites" -Headers $userB
Check "B's favorites list is empty" @($bFavs.data).Count 0

"=== No token"
Check "favorites without token"      (Get-Code Get "$base/favorites" $null) 401
Check "plan nutrition without token" (Get-Code Get "$base/plans/$planId/nutrition" $null) 401

"=== Bad input"
Check "recipe id is text"           (Get-Code Get "$base/recipes/abc" $null) 400
Check "recipe not found"            (Get-Code Get "$base/recipes/999999" $null) 404
Check "search limit too large"      (Get-Code Get "$base/recipes?limit=1000" $null) 400
Check "favorite with bad body"      (Get-Code Post "$base/favorites" $userA '{"recipeId":"x"}') 400
Check "ingredient name too short"   (Get-Code Get "$base/nutrition/ingredient?name=a" $userA) 400

"=== Rate limit (searchLimiter, 30 per minute)"
$codes = 1..35 | ForEach-Object { Get-Code Get "$base/recipes?limit=1000" $null }
Check "429 returned after too many searches" ([bool]($codes -contains 429)) $true

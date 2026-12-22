<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

$urls = [
    "https://open.er-api.com/v6/latest/USD",
    "https://exchangerate.fun",
    "https://jsdelivr.net"
];

$tryRate = null;
$sypRate = null;

foreach ($urls as $url) {
    $ctx = stream_context_create([
        "http" => ["timeout" => 5, "ignore_errors" => true],
        "ssl" => ["verify_peer" => false, "verify_peer_name" => false]
    ]);
    $response = @file_get_contents($url, false, $ctx);
    if ($response) {
        $data = json_decode($response, true);
        if (isset($data["rates"]["TRY"])) {
            $tryRate = round((float)$data["rates"]["TRY"], 2);
            $sypRate = isset($data["rates"]["SYP"]) ? round((float)$data["rates"]["SYP"], 0) : null;
            break;
        }
        if (isset($data["usd"]["try"])) {
            $tryRate = round((float)$data["usd"]["try"], 2);
            $sypRate = isset($data["usd"]["syp"]) ? round((float)$data["usd"]["syp"], 0) : null;
            break;
        }
    }
}

if ($tryRate !== null) {
    echo json_encode([
        "status" => "success",
        "TRY" => $tryRate,
        "SYP" => $sypRate
    ]);
} else {
    echo json_encode([
        "status" => "error",
        "message" => "تعذر الاتصال بمزود الأسعار العالمي"
    ]);
}
<?php
// Invio del modulo contatti BC Graph (Netsons). Risponde in JSON.
header('Content-Type: application/json; charset=utf-8');
$DESTINATARIO = 'bcgraph.snc@gmail.com';
$MITTENTE = 'noreply@bcgraph.it'; // usa una casella del dominio del sito
function fine($ok, $errore = '') { http_response_code($ok ? 200 : 400); echo json_encode(['ok' => $ok, 'errore' => $errore]); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') fine(false, 'Richiesta non valida.');
if (!empty($_POST['sito'])) fine(true); // honeypot: i bot ricevono un finto ok
// Limite: massimo 5 invii ogni 10 minuti per indirizzo IP
$ip = preg_replace('/[^0-9a-f:.]/i', '', $_SERVER['REMOTE_ADDR'] ?? '');
$f = sys_get_temp_dir() . '/bcgraph_' . md5($ip);
$tempi = array_filter(json_decode(@file_get_contents($f) ?: '[]', true) ?: [], fn($t) => $t > time() - 600);
if (count($tempi) >= 5) fine(false, 'Troppi invii in poco tempo. Riprova tra qualche minuto.');
$pulisci = fn($k) => trim(str_replace(["\r", "\n"], ' ', strip_tags($_POST[$k] ?? '')));
$nome = $pulisci('nome'); $email = $pulisci('email'); $azienda = $pulisci('azienda');
$telefono = $pulisci('telefono'); $servizio = $pulisci('servizio');
$messaggio = trim(strip_tags($_POST['messaggio'] ?? ''));
if (mb_strlen($nome) < 2 || !filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($messaggio) < 10 || empty($_POST['privacy'])) fine(false, 'Controlla i campi del modulo.');
$testo = "Nuova richiesta dal sito\n\nNome: $nome\nAzienda: $azienda\nEmail: $email\nTelefono: $telefono\nServizio: $servizio\n\nMessaggio:\n$messaggio\n";
$intest = "From: BC Graph sito <$MITTENTE>\r\nReply-To: $email\r\nContent-Type: text/plain; charset=utf-8\r\n";
if (!mail($DESTINATARIO, '=?UTF-8?B?' . base64_encode("Richiesta dal sito: $nome") . '?=', $testo, $intest)) fine(false, 'Invio non riuscito.');
$tempi[] = time(); @file_put_contents($f, json_encode(array_values($tempi)));
fine(true);

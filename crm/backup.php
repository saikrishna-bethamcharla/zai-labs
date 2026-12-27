<?php
/* Zai Labs CRM: daily backup. Only the hosting scheduler (cron) can run it.
   Files go to zl-crm-backups, next to the settings file and outside the
   website folder. The newest 30 are kept. */
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
define('ZL_CRM', 1);
require __DIR__ . '/lib/boot.php';

upgrade();
$dir = (getenv('ZL_CRM_CONFIG') ? dirname(getenv('ZL_CRM_CONFIG')) : dirname(__DIR__, 2)) . '/zl-crm-backups';
if (!is_dir($dir) && !mkdir($dir, 0700)) { fwrite(STDERR, "Could not create $dir\n"); exit(1); }
$file = $dir . '/crm-' . date('Y-m-d-His') . '.sql.gz';
$gz = gzopen($file . '.part', 'wb9');
backup_sql(function (string $s) use ($gz) { if (gzwrite($gz, $s) === false) throw new RuntimeException('Backup could not be written.'); });
gzclose($gz);
chmod($file . '.part', 0600);
rename($file . '.part', $file);
$old = glob($dir . '/crm-*.sql.gz');
sort($old);
foreach (array_slice($old, 0, -30) as $f) unlink($f);
echo "Saved $file\n";

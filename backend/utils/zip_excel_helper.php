<?php
// backend/utils/zip_excel_helper.php

/**
 * Sanitizes a string for safe use inside ZIP archive filenames and HTTP Content-Disposition headers.
 */
function sanitizeZipFilename(string $name, string $fallback = 'file'): string {
    $clean = preg_replace('/[^A-Za-z0-9_-]+/', '_', trim($name));
    $clean = trim($clean, '_');
    return $clean !== '' ? substr($clean, 0, 120) : $fallback;
}

/**
 * Converts a 0-based column index to an Excel column letter (0 => A, 25 => Z, 26 => AA).
 */
function excelColLetter(int $index): string {
    $letter = '';
    while ($index >= 0) {
        $letter = chr(($index % 26) + 65) . $letter;
        $index = intdiv($index, 26) - 1;
    }
    return $letter;
}

/**
 * Safe UTF-8 string length helper (works even if PHP mbstring extension is disabled).
 */
function safeExcelStrLen(string $str): int {
    if (function_exists('mb_strlen')) {
        return mb_strlen($str, 'UTF-8');
    }
    $len = @preg_match_all('/./u', $str, $m);
    return $len !== false ? $len : strlen($str);
}

/**
 * Finds a writable temporary directory compatible with restrictive open_basedir hosts.
 */
function getWritableTempDir(): string {
    $candidates = [
        sys_get_temp_dir(),
        dirname(__DIR__) . '/logs',
        '/tmp',
    ];
    foreach ($candidates as $dir) {
        if ($dir && @is_dir($dir) && @is_writable($dir)) {
            return rtrim($dir, '/\\');
        }
    }
    return sys_get_temp_dir();
}

/**
 * Escapes XML special characters and strips invalid XML 1.0 control characters.
 */
function excelXmlEscape($value): string {
    $str = (string)($value ?? '');
    $clean = @preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $str);
    if ($clean !== null) {
        $str = $clean;
    }
    return htmlspecialchars($str, ENT_XML1 | ENT_QUOTES, 'UTF-8');
}

/**
 * Generates a valid OOXML (.xlsx) Excel workbook in memory with zero external dependencies.
 * Features a styled bold header row, auto-sized column widths, and inline string cells.
 *
 * @param string[] $headers
 * @param array<int, array<int, mixed>> $rows
 * @param string $sheetTitle
 * @return string Binary .xlsx file contents
 */
function buildSimpleXlsx(array $headers, array $rows, string $sheetTitle = 'Certificates'): string {
    if (!class_exists('ZipArchive')) {
        throw new RuntimeException('PHP ZipArchive extension is required to generate Excel (.xlsx) files.');
    }

    $safeTitle = preg_replace('/[\\\\\\/\\?\\*\\[\\]:]+/', ' ', trim($sheetTitle));
    $safeTitle = substr($safeTitle !== '' ? $safeTitle : 'Certificates', 0, 31);
    $xmlSheetTitle = excelXmlEscape($safeTitle);

    $colCount = count($headers);
    $colWidths = array_fill(0, max(1, $colCount), 12);

    foreach ($headers as $c => $h) {
        $len = safeExcelStrLen((string)$h) + 4;
        if ($len > $colWidths[$c]) $colWidths[$c] = min(55, $len);
    }
    foreach ($rows as $r) {
        foreach ($r as $c => $val) {
            if (!isset($colWidths[$c])) continue;
            $len = safeExcelStrLen((string)($val ?? '')) + 3;
            if ($len > $colWidths[$c]) $colWidths[$c] = min(55, $len);
        }
    }

    $colsXml = '<cols>';
    foreach ($colWidths as $c => $width) {
        $colNum = $c + 1;
        $colsXml .= '<col min="' . $colNum . '" max="' . $colNum . '" width="' . $width . '" customWidth="1"/>';
    }
    $colsXml .= '</cols>';

    $sheetData = '<sheetData>';

    // Row 1: Styled Header
    $sheetData .= '<row r="1" ht="22" customHeight="1">';
    foreach ($headers as $c => $headerText) {
        $ref = excelColLetter($c) . '1';
        $sheetData .= '<c r="' . $ref . '" t="inlineStr" s="1"><is><t xml:space="preserve">'
            . excelXmlEscape($headerText) . '</t></is></c>';
    }
    $sheetData .= '</row>';

    // Data rows
    $rowNum = 2;
    foreach ($rows as $row) {
        $sheetData .= '<row r="' . $rowNum . '">';
        for ($c = 0; $c < $colCount; $c++) {
            $ref = excelColLetter($c) . $rowNum;
            $val = $row[$c] ?? '';
            if (is_int($val) || is_float($val)) {
                $sheetData .= '<c r="' . $ref . '" s="0"><v>' . $val . '</v></c>';
            } else {
                $sheetData .= '<c r="' . $ref . '" t="inlineStr" s="0"><is><t xml:space="preserve">'
                    . excelXmlEscape($val) . '</t></is></c>';
            }
        }
        $sheetData .= '</row>';
        $rowNum++;
    }
    $sheetData .= '</sheetData>';

    $contentTypesXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        . '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
        . '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
        . '<Default Extension="xml" ContentType="application/xml"/>'
        . '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
        . '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
        . '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
        . '</Types>';

    $relsXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        . '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        . '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
        . '</Relationships>';

    $workbookXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        . '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
        . 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
        . '<sheets><sheet name="' . $xmlSheetTitle . '" sheetId="1" r:id="rId1"/></sheets>'
        . '</workbook>';

    $workbookRelsXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        . '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        . '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
        . '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
        . '</Relationships>';

    $stylesXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        . '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
        . '<fonts count="2">'
        . '<font><sz val="11"/><name val="Calibri"/><color rgb="FF0F172A"/></font>'
        . '<font><b/><sz val="11"/><name val="Calibri"/><color rgb="FFFFFFFF"/></font>'
        . '</fonts>'
        . '<fills count="3">'
        . '<fill><patternFill patternType="none"/></fill>'
        . '<fill><patternFill patternType="gray125"/></fill>'
        . '<fill><patternFill patternType="solid"><fgColor rgb="FF1E3A8A"/><bgColor indexed="64"/></patternFill></fill>'
        . '</fills>'
        . '<borders count="2">'
        . '<border><left/><right/><top/><bottom/><diagonal/></border>'
        . '<border>'
        . '<left style="thin"><color rgb="FFCBD5E1"/></left>'
        . '<right style="thin"><color rgb="FFCBD5E1"/></right>'
        . '<top style="thin"><color rgb="FFCBD5E1"/></top>'
        . '<bottom style="thin"><color rgb="FFCBD5E1"/></bottom>'
        . '<diagonal/>'
        . '</border>'
        . '</borders>'
        . '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
        . '<cellXfs count="2">'
        . '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>'
        . '<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>'
        . '</cellXfs>'
        . '</styleSheet>';

    $sheetXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        . '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
        . $colsXml
        . $sheetData
        . '</worksheet>';

    $tmpDir = getWritableTempDir();
    $tmpPath = $tmpDir . '/xlsx_' . uniqid('', true) . '.xlsx';
    $zip = new ZipArchive();
    $openRes = $zip->open($tmpPath, ZipArchive::CREATE | ZipArchive::OVERWRITE);
    if ($openRes !== true) {
        throw new RuntimeException('Unable to create temporary Excel (.xlsx) archive (ZipArchive code: ' . $openRes . ').');
    }

    $zip->addFromString('[Content_Types].xml', $contentTypesXml);
    $zip->addFromString('_rels/.rels', $relsXml);
    $zip->addFromString('xl/workbook.xml', $workbookXml);
    $zip->addFromString('xl/_rels/workbook.xml.rels', $workbookRelsXml);
    $zip->addFromString('xl/styles.xml', $stylesXml);
    $zip->addFromString('xl/worksheets/sheet1.xml', $sheetXml);
    $zip->close();

    $binary = file_get_contents($tmpPath);
    @unlink($tmpPath);

    return $binary !== false ? $binary : '';
}

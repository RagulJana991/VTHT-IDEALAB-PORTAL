<?php
require_once __DIR__ . "/../vendor/autoload.php";
require_once __DIR__ . "/../vendor/setasign/fpdi/autoload.php";

use setasign\Fpdi\Fpdi;

/**
 * Appends all current remarks (admin_remarks and review_remarks) for a project
 * to the end of its uploaded PDF file, preserving the original uploaded file.
 *
 * @param array $project The database row for the project
 * @return bool True if successfully updated or skipped (non-PDF), false otherwise
 */
function appendRemarksToProjectPdf($project) {
    if (empty($project['supporting_doc'])) {
        return true;
    }

    $baseDir = dirname(__DIR__); // Point to backend/
    $absPath = $baseDir . "/" . $project['supporting_doc'];
    
    // Resolve absolute path and verify file exists
    if (!file_exists($absPath)) {
        return false;
    }

    $ext = strtolower(pathinfo($absPath, PATHINFO_EXTENSION));
    if ($ext !== 'pdf') {
        // Only append to PDF files as requested
        return true;
    }

    $dir = dirname($absPath);
    $filename = basename($absPath);
    
    // Original uploaded file path (without remarks)
    $originalPath = $dir . "/original_" . $filename;

    // If original copy doesn't exist, create it from the current file
    if (!file_exists($originalPath)) {
        if (!copy($absPath, $originalPath)) {
            return false;
        }
    }

    try {
        $pdf = new Fpdi();
        
        // Import pages from the original clean PDF
        $pageCount = $pdf->setSourceFile($originalPath);
        for ($pageNo = 1; $pageNo <= $pageCount; $pageNo++) {
            $templateId = $pdf->importPage($pageNo);
            $size = $pdf->getTemplateSize($templateId);
            $pdf->AddPage($size['orientation'], [$size['width'], $size['height']]);
            $pdf->useTemplate($templateId);
        }

        // Add a premium Remarks page at the end
        $pdf->AddPage();
        
        // Header Banner
        $pdf->SetFillColor(15, 23, 42); // Slate-900
        $pdf->Rect(0, 0, 210, 35, 'F');
        
        $pdf->SetTextColor(255, 255, 255);
        $pdf->SetFont('Arial', 'B', 16);
        $pdf->SetXY(15, 10);
        $pdf->Cell(0, 10, 'AICTE IDEA LAB EVALUATION REPORT', 0, 1, 'L');
        
        $pdf->SetTextColor(148, 163, 184); // Slate-400
        $pdf->SetFont('Arial', 'I', 9);
        $pdf->SetXY(15, 18);
        $pdf->Cell(0, 10, 'Official Project Feedback & Progress Review History', 0, 1, 'L');

        // Reset text color for content
        $pdf->SetTextColor(30, 41, 59); // Slate-800
        
        // Project ID Info Row
        $pdf->SetXY(15, 45);
        $pdf->SetFont('Arial', 'B', 12);
        $pdf->Cell(40, 8, 'Project ID:', 0, 0);
        $pdf->SetFont('Arial', '', 12);
        $pdf->Cell(0, 8, $project['assigned_project_id'] ?: 'Pending Assignment', 0, 1);

        $pdf->SetX(15);
        $pdf->SetFont('Arial', 'B', 12);
        $pdf->Cell(40, 8, 'Lead Innovator:', 0, 0);
        $pdf->SetFont('Arial', '', 12);
        $pdf->Cell(0, 8, $project['student_name'] . ' (' . $project['vh_number'] . ')', 0, 1);

        $pdf->SetX(15);
        $pdf->SetFont('Arial', 'B', 12);
        $pdf->Cell(40, 8, 'Last Review Date:', 0, 0);
        $pdf->SetFont('Arial', '', 12);
        $pdf->Cell(0, 8, date('Y-m-d H:i:s'), 0, 1);

        // Divider
        $pdf->SetDrawColor(226, 232, 240); // Slate-200
        $pdf->Line(15, 74, 195, 74);

        $currentY = 80;

        // 1. General Admin Decision Remarks
        if (!empty($project['admin_remarks'])) {
            $pdf->SetXY(15, $currentY);
            $pdf->SetFont('Arial', 'B', 12);
            $pdf->SetFillColor(241, 245, 249); // Slate-100
            $pdf->Cell(180, 8, '  General Administration Remarks', 0, 1, 'L', true);
            
            $pdf->SetX(15);
            $pdf->SetFont('Arial', 'I', 10);
            $pdf->MultiCell(180, 6, $project['admin_remarks']);
            $currentY = $pdf->GetY() + 10;
        }

        // 2. Review Milestones Remarks
        if (!empty($project['review_remarks'])) {
            $reviews = json_decode($project['review_remarks'], true);
            if (is_array($reviews)) {
                $hasReviews = false;
                foreach ($reviews as $key => $rem) {
                    if (!empty($rem)) {
                        $hasReviews = true;
                        break;
                    }
                }
                
                if ($hasReviews) {
                    $pdf->SetXY(15, $currentY);
                    $pdf->SetFont('Arial', 'B', 12);
                    $pdf->SetFillColor(239, 246, 255); // Blue-50
                    $pdf->Cell(180, 8, '  Progress Milestones Reviews', 0, 1, 'L', true);
                    $currentY = $pdf->GetY() + 4;

                    foreach ($reviews as $key => $rem) {
                        if (empty($rem)) continue;
                        if (str_ends_with((string)$key, '_draft')) continue;
                        
                        // Check page overflow
                        if ($currentY > 250) {
                            $pdf->AddPage();
                            $currentY = 20;
                        }

                        $pdf->SetXY(15, $currentY);
                        $pdf->SetFont('Arial', 'B', 10);
                        $pdf->Cell(40, 6, $key . ':', 0, 0);
                        $pdf->SetFont('Arial', '', 10);
                        $pdf->MultiCell(140, 6, $rem);
                        $currentY = $pdf->GetY() + 4;
                    }
                }
            }
        }

        // Footer note on the remarks page
        $pdf->SetXY(15, 270);
        $pdf->SetFont('Arial', 'I', 8);
        $pdf->SetTextColor(100, 116, 139); // Slate-500
        $pdf->Cell(180, 6, 'Generated by AICTE IDEA Lab Project Submission Portal. Document is electronically updated.', 0, 0, 'C');

        // Output and overwrite viewable PDF
        $pdf->Output('F', $absPath);
        return true;

    } catch (Exception $e) {
        error_log("Failed to append remarks to PDF: " . $e->getMessage());
        return false;
    }
}

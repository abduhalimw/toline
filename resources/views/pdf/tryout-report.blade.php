<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Laporan Hasil Tryout - {{ $reportData["tryout"]["title"] }}</title>
    <style>
        body {
            font-family: "Arial", sans-serif;
            color: #333;
            line-height: 1.6;
            margin: 0;
            padding: 20px;
        }
        
        .header {
            text-align: center;
            border-bottom: 2px solid #3b82f6;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }
        
        .header h1 {
            color: #1e40af;
            margin: 0;
            font-size: 28px;
        }
        
        .header h2 {
            color: #6b7280;
            margin: 10px 0 0 0;
            font-size: 18px;
            font-weight: normal;
        }
        
        .info-grid {
            display: table;
            width: 100%;
            margin-bottom: 30px;
        }
        
        .info-row {
            display: table-row;
        }
        
        .info-label {
            display: table-cell;
            font-weight: bold;
            padding: 8px 20px 8px 0;
            width: 30%;
        }
        
        .info-value {
            display: table-cell;
            padding: 8px 0;
        }
        
        .results-summary {
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 20px;
            margin-bottom: 30px;
        }
        
        .results-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin-bottom: 20px;
        }
        
        .result-item {
            text-align: center;
            padding: 15px;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            background: white;
        }
        
        .result-number {
            font-size: 24px;
            font-weight: bold;
            color: #1e40af;
        }
        
        .result-label {
            font-size: 14px;
            color: #6b7280;
            margin-top: 5px;
        }
        
        .subtest-section {
            margin-bottom: 30px;
        }
        
        .subtest-item {
            background: white;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 15px;
            margin-bottom: 10px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        
        .subtest-name {
            font-weight: bold;
            color: #1e40af;
        }
        
        .subtest-stats {
            text-align: right;
        }
        
        .ranking-section {
            background: #fef3c7;
            border: 1px solid #f59e0b;
            border-radius: 8px;
            padding: 20px;
            margin-bottom: 30px;
        }
        
        .footer {
            text-align: center;
            color: #6b7280;
            font-size: 12px;
            border-top: 1px solid #e2e8f0;
            padding-top: 20px;
            margin-top: 30px;
        }

        .print-button {
            position: fixed;
            top: 20px;
            right: 20px;
            background: #3b82f6;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 5px;
            cursor: pointer;
            font-size: 14px;
        }

        @media print {
            .print-button {
                display: none;
            }
            body {
                margin: 0;
                padding: 15px;
            }
        }
    </style>
</head>
<body>
    <button class="print-button" onclick="window.print()">🖨️ Print / Save as PDF</button>

    <div class="header">
        <h1>LAPORAN HASIL TRYOUT</h1>
        <h2>{{ $reportData["tryout"]["title"] }}</h2>
        <p>{{ $reportData["tryout"]["type_name"] }}</p>
    </div>

    <div class="info-grid">
        <div class="info-row">
            <div class="info-label">Nama Peserta:</div>
            <div class="info-value">{{ $reportData["user"]["name"] }}</div>
        </div>
        <div class="info-row">
            <div class="info-label">Email:</div>
            <div class="info-value">{{ $reportData["user"]["email"] }}</div>
        </div>
        <div class="info-row">
            <div class="info-label">Tanggal Mulai:</div>
            <div class="info-value">{{ \Carbon\Carbon::parse($reportData["session"]["started_at"])->format('d F Y H:i:s') }}</div>
        </div>
        <div class="info-row">
            <div class="info-label">Tanggal Selesai:</div>
            <div class="info-value">{{ \Carbon\Carbon::parse($reportData["session"]["finished_at"])->format('d F Y H:i:s') }}</div>
        </div>
        <div class="info-row">
            <div class="info-label">Durasi:</div>
            <div class="info-value">{{ $reportData["session"]["duration_minutes"] }} menit</div>
        </div>
    </div>

    <div class="results-summary">
        <h3 style="margin-top: 0; color: #1e40af;">Ringkasan Hasil</h3>
        
        <div class="results-grid">
            <div class="result-item">
                <div class="result-number">{{ $reportData["results"]["percentage"] }}%</div>
                <div class="result-label">Persentase</div>
            </div>
            <div class="result-item">
                <div class="result-number">{{ $reportData["results"]["total_score"] }}/{{ $reportData["results"]["max_score"] }}</div>
                <div class="result-label">Total Skor</div>
            </div>
            <div class="result-item">
                <div class="result-number">{{ $reportData["results"]["correct_answers"] }}</div>
                <div class="result-label">Jawaban Benar</div>
            </div>
            <div class="result-item">
                <div class="result-number">{{ $reportData["results"]["wrong_answers"] }}</div>
                <div class="result-label">Jawaban Salah</div>
            </div>
            <div class="result-item">
                <div class="result-number">{{ $reportData["results"]["unanswered"] }}</div>
                <div class="result-label">Tidak Dijawab</div>
            </div>
            @if(isset($reportData["results"]["grade"]))
            <div class="result-item">
                <div class="result-number">{{ $reportData["results"]["grade"] }}</div>
                <div class="result-label">Grade</div>
            </div>
            @endif
        </div>

        <div style="text-align: center; padding: 15px; background: {{ $reportData['results']['passed'] ? '#dcfce7' : '#fef2f2' }}; border-radius: 8px;">
            <strong style="color: {{ $reportData['results']['passed'] ? '#16a34a' : '#dc2626' }};">
                {{ $reportData['results']['passed'] ? 'LULUS' : 'BELUM LULUS' }}
            </strong>
            <br>
            <small>Nilai lulus minimal: {{ $reportData["tryout"]["passing_score"] }} poin</small>
        </div>
    </div>

    <div class="subtest-section">
        <h3 style="color: #1e40af;">Analisis Per Subtest</h3>
        @foreach($reportData["subtest_analysis"] as $subtest)
        <div class="subtest-item">
            <div>
                <div class="subtest-name">{{ $subtest["name"] }}</div>
                <div style="font-size: 14px; color: #6b7280;">
                    {{ $subtest["correct_answers"] }}/{{ $subtest["total_questions"] }} benar • {{ $subtest["score"] }} poin
                </div>
            </div>
            <div class="subtest-stats">
                <div style="font-size: 18px; font-weight: bold; color: {{ $subtest['percentage'] >= 70 ? '#16a34a' : '#dc2626' }};">
                    {{ $subtest["percentage"] }}%
                </div>
            </div>
        </div>
        @endforeach
    </div>

    <div class="ranking-section">
        <h3 style="margin-top: 0; color: #92400e;">Ranking & Perbandingan</h3>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 20px; text-align: center;">
            <div>
                <div style="font-size: 24px; font-weight: bold; color: #92400e;">
                    #{{ $reportData["ranking"]["user_rank"] }}
                </div>
                <div style="font-size: 14px; color: #92400e;">Peringkat Anda</div>
            </div>
            <div>
                <div style="font-size: 24px; font-weight: bold; color: #92400e;">
                    {{ $reportData["ranking"]["total_participants"] }}
                </div>
                <div style="font-size: 14px; color: #92400e;">Total Peserta</div>
            </div>
            <div>
                <div style="font-size: 24px; font-weight: bold; color: #92400e;">
                    {{ $reportData["ranking"]["percentile"] }}%
                </div>
                <div style="font-size: 14px; color: #92400e;">Persentil</div>
            </div>
        </div>
        <div style="margin-top: 15px; text-align: center; font-size: 14px; color: #92400e;">
            Anda lebih baik dari {{ $reportData["ranking"]["percentile"] }}% peserta lainnya
        </div>
    </div>

    <div class="footer">
        <p>Laporan ini dibuat secara otomatis pada {{ $reportData["generated_at"] }}</p>
        <p><strong>TOONLINE</strong> - Platform Tryout Online Premium</p>
        <p style="margin-top: 10px; font-size: 10px; color: #9ca3af;">
            * Data dalam laporan ini menggunakan sistem koreksi real-time untuk memastikan akurasi hasil.
        </p>
    </div>
</body>
</html>

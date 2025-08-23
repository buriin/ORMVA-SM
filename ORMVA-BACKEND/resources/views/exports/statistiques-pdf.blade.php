<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $title }}</title>
    <style>
        body {
            font-family: 'DejaVu Sans', Arial, sans-serif;
            font-size: 11px;
            line-height: 1.4;
            color: #333;
            margin: 0;
            padding: 15px;
        }
        
        .header {
            text-align: center;
            border-bottom: 3px solid #4F81BD;
            padding-bottom: 15px;
            margin-bottom: 25px;
        }
        
        .header h1 {
            color: #4F81BD;
            font-size: 20px;
            margin: 0 0 8px 0;
            font-weight: bold;
        }
        
        .header .meta {
            color: #666;
            font-size: 9px;
        }
        
        .section {
            margin-bottom: 25px;
            page-break-inside: avoid;
        }
        
        .section-title {
            background-color: #4F81BD;
            color: white;
            padding: 6px 10px;
            font-size: 12px;
            font-weight: bold;
            margin-bottom: 12px;
        }
        
        .summary-grid {
            display: table;
            width: 100%;
            margin-bottom: 15px;
        }
        
        .summary-item {
            display: table-row;
            border-bottom: 1px solid #eee;
        }
        
        .summary-label, .summary-value {
            display: table-cell;
            padding: 6px 10px;
            vertical-align: middle;
        }
        
        .summary-label {
            font-weight: bold;
            background-color: #f8f9fa;
            width: 60%;
        }
        
        .summary-value {
            text-align: right;
            font-size: 12px;
            font-weight: bold;
        }
        
        .table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 15px;
        }
        
        .table th {
            background-color: #4F81BD;
            color: white;
            padding: 8px 6px;
            text-align: left;
            font-weight: bold;
            font-size: 10px;
        }
        
        .table td {
            padding: 6px;
            border-bottom: 1px solid #ddd;
            font-size: 9px;
        }
        
        .table tr:nth-child(even) {
            background-color: #f8f9fa;
        }
        
        .table .total-row {
            background-color: #e3f2fd !important;
            font-weight: bold;
        }
        
        /* Graphiques textuels */
        .chart-section {
            margin: 20px 0;
            background-color: #f9f9f9;
            padding: 15px;
            border-left: 4px solid #4F81BD;
        }
        
        .chart-title {
            font-weight: bold;
            margin-bottom: 10px;
            color: #4F81BD;
        }
        
        .bar-chart {
            margin: 10px 0;
        }
        
        .bar-item {
            margin: 5px 0;
            font-size: 10px;
        }
        
        .bar-label {
            display: inline-block;
            width: 30%;
            font-weight: bold;
        }
        
        .bar-visual {
            display: inline-block;
            width: 50%;
            height: 12px;
            margin: 0 5px;
            position: relative;
        }
        
        .bar-fill {
            height: 100%;
            background-color: #4F81BD;
            border-radius: 2px;
        }
        
        .bar-value {
            display: inline-block;
            width: 15%;
            text-align: right;
            font-weight: bold;
        }
        
        .stats-grid {
            display: table;
            width: 100%;
        }
        
        .stats-row {
            display: table-row;
        }
        
        .stats-cell {
            display: table-cell;
            width: 50%;
            padding: 0 8px;
            vertical-align: top;
        }
        
        .highlight {
            background-color: #fff3cd;
            padding: 2px 4px;
            border-radius: 3px;
            font-weight: bold;
        }
        
        .text-right {
            text-align: right;
        }
        
        .text-center {
            text-align: center;
        }
        
        .page-break {
            page-break-before: always;
        }
        
        .footer {
            position: fixed;
            bottom: 15px;
            left: 15px;
            right: 15px;
            text-align: center;
            font-size: 8px;
            color: #666;
            border-top: 1px solid #ddd;
            padding-top: 8px;
        }

        .evolution-chart {
            margin: 15px 0;
        }

        .evolution-item {
            display: table;
            width: 100%;
            margin: 3px 0;
            font-size: 9px;
        }

        .evolution-month {
            display: table-cell;
            width: 20%;
            font-weight: bold;
            vertical-align: middle;
        }

        .evolution-bar {
            display: table-cell;
            width: 60%;
            vertical-align: middle;
        }

        .evolution-fill {
            height: 8px;
            background-color: #4F81BD;
            border-radius: 2px;
        }

        .evolution-value {
            display: table-cell;
            width: 20%;
            text-align: right;
            font-weight: bold;
            vertical-align: middle;
        }
    </style>
</head>
<body>
    <!-- En-tête -->
    <div class="header">
        <h1>{{ $title }}</h1>
        <div class="meta">
            Généré le {{ $generatedAt }} par {{ $user }}<br>
            Système de Gestion de l'Élevage
        </div>
    </div>

    <!-- Résumé principal -->
    @if(isset($data['summary']))
    <div class="section">
        <div class="section-title">Résumé Exécutif</div>
        <div class="summary-grid">
            @foreach($data['summary'] as $key => $value)
            <div class="summary-item">
                <div class="summary-label">{{ formatLabel($key) }}</div>
                <div class="summary-value">
                    @if(is_numeric($value))
                        <span class="highlight">{{ number_format($value) }}</span>
                        @if(str_contains($key, 'montant') || str_contains($key, 'subventions'))
                            MAD
                        @endif
                    @else
                        {{ $value }}
                    @endif
                </div>
            </div>
            @endforeach
        </div>
    </div>
    @endif

    <!-- Graphiques selon le type de rapport -->
    @if($reportType === 'overview')
        @include('exports.partials.overview-pdf-enhanced', ['data' => $data])
    @elseif($reportType === 'eleveurs')
        @include('exports.partials.eleveurs-pdf-enhanced', ['data' => $data])
    @elseif($reportType === 'cheptel')
        @include('exports.partials.cheptel-pdf-enhanced', ['data' => $data])
    @elseif($reportType === 'cooperatives')
        @include('exports.partials.cooperatives-pdf-enhanced', ['data' => $data])
    @elseif($reportType === 'subventions')
        @include('exports.partials.subventions-pdf-enhanced', ['data' => $data])
    @endif

    <!-- Graphique général si disponible -->
    @if(isset($data['chartData']) && isset($data['chartData']['data']))
    <div class="section">
        <div class="section-title">Graphique de Répartition</div>
        <div class="chart-section">
            <div class="chart-title">
                @if($data['chartData']['type'] === 'bar')
                    Graphique en Barres
                @elseif($data['chartData']['type'] === 'pie')
                    Répartition Proportionnelle
                @else
                    Évolution dans le Temps
                @endif
            </div>
            
            @php
                $maxValue = max(array_column($data['chartData']['data'], 'value'));
            @endphp
            
            <div class="bar-chart">
                @foreach(array_slice($data['chartData']['data'], 0, 10) as $item)
                <div class="bar-item">
                    <span class="bar-label">{{ $item['label'] }}</span>
                    <span class="bar-visual">
                        <div class="bar-fill" style="width: {{ $maxValue > 0 ? ($item['value'] / $maxValue) * 100 : 0 }}%"></div>
                    </span>
                    <span class="bar-value">{{ number_format($item['value']) }}</span>
                </div>
                @endforeach
            </div>
        </div>
    </div>
    @endif

    <!-- Tableau de détails si pas trop volumineux -->
    @if(isset($data['details']) && count($data['details']) > 0 && count($data['details']) <= 50)
    <div class="section page-break">
        <div class="section-title">Détails ({{ count($data['details']) }} premiers enregistrements)</div>
        <table class="table">
            <thead>
                <tr>
                    @if($reportType === 'eleveurs')
                        <th>Nom</th>
                        <th>Province</th>
                        <th>Type élevage</th>
                        <th>Date enregistrement</th>
                    @elseif($reportType === 'cheptel')
                        <th>Espèce</th>
                        <th>Race</th>
                        <th>Nombre</th>
                        <th>Éleveur</th>
                    @elseif($reportType === 'cooperatives')
                        <th>Nom</th>
                        <th>Province</th>
                        <th>Secteur</th>
                        <th>Membres</th>
                    @elseif($reportType === 'subventions')
                        <th>Type aide</th>
                        <th>Montant</th>
                        <th>Bénéficiaire</th>
                        <th>Date</th>
                    @endif
                </tr>
            </thead>
            <tbody>
                @foreach(array_slice($data['details'], 0, 50) as $detail)
                <tr>
                    @if($reportType === 'eleveurs')
                        <td>{{ $detail[0] ?? '' }} {{ $detail[1] ?? '' }}</td>
                        <td>{{ $detail[3] ?? '' }}</td>
                        <td>{{ $detail[6] ?? '' }}</td>
                        <td>{{ $detail[5] ?? '' }}</td>
                    @elseif($reportType === 'cheptel')
                        <td>{{ $detail['espece'] ?? '' }}</td>
                        <td>{{ $detail['race'] ?? '' }}</td>
                        <td>{{ number_format($detail['nombre'] ?? 0) }}</td>
                        <td>{{ ($detail['eleveur']['nom'] ?? '') . ' ' . ($detail['eleveur']['prenom'] ?? '') }}</td>
                    @elseif($reportType === 'cooperatives')
                        <td>{{ $detail[0] ?? '' }}</td>
                        <td>{{ $detail[3] ?? '' }}</td>
                        <td>{{ $detail[2] ?? '' }}</td>
                        <td>{{ number_format($detail[5] ?? 0) }}</td>
                    @elseif($reportType === 'subventions')
                        <td>{{ $detail['type_aide'] ?? '' }}</td>
                        <td>{{ number_format($detail['montant'] ?? 0) }} MAD</td>
                        <td>{{ $detail['beneficiaire_type'] ?? '' }}</td>
                        <td>{{ $detail['date_attribution'] ?? '' }}</td>
                    @endif
                </tr>
                @endforeach
            </tbody>
        </table>
        
        @if(count($data['details']) > 50)
        <p style="text-align: center; font-style: italic; color: #666; margin-top: 10px;">
            ... et {{ count($data['details']) - 50 }} autres enregistrements (export Excel complet disponible)
        </p>
        @endif
    </div>
    @endif

    <!-- Pied de page -->
    <div class="footer">
        Rapport généré automatiquement le {{ $generatedAt }} - Système de Gestion de l'Élevage - {{ now()->year }}
    </div>

    <!-- Evolution pour vue d'ensemble -->
    @if($reportType === 'overview' && isset($data['evolution']))
    <div class="section">
        <div class="section-title">Évolution des Enregistrements (12 derniers mois)</div>
        <div class="chart-section">
            <div class="evolution-chart">
                @php
                    $maxEvol = max(array_column($data['evolution'], 'value'));
                @endphp
                @foreach($data['evolution'] as $month)
                <div class="evolution-item">
                    <div class="evolution-month">{{ $month['name'] }}</div>
                    <div class="evolution-bar">
                        <div class="evolution-fill" style="width: {{ $maxEvol > 0 ? ($month['value'] / $maxEvol) * 100 : 0 }}%"></div>
                    </div>
                    <div class="evolution-value">{{ number_format($month['value']) }}</div>
                </div>
                @endforeach
            </div>
        </div>
    </div>
    @endif
</body>
</html>

@php
function formatLabel($key) {
    $labels = [
        'total' => 'Total',
        'total_animaux' => 'Total Animaux',
        'total_montant' => 'Montant Total',
        'nouveaux_ce_mois' => 'Nouveaux ce mois',
        'especes_differentes' => 'Espèces différentes',
        'nb_subventions' => 'Nombre de subventions',
        'eleveurs' => 'Éleveurs',
        'animaux' => 'Animaux',
        'cooperatives' => 'Coopératives',
        'subventions' => 'Subventions',
    ];
    
    return $labels[$key] ?? ucfirst(str_replace('_', ' ', $key));
}
@endphp
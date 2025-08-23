<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>{{ $title ?? 'Rapport Statistiques' }}</title>
    <style>
        body { 
            font-family: Arial, sans-serif; 
            margin: 20px;
            font-size: 12px;
        }
        .header { 
            text-align: center; 
            margin-bottom: 30px;
            border-bottom: 2px solid #333;
            padding-bottom: 10px;
        }
        .summary { 
            margin: 20px 0;
            background: #f5f5f5;
            padding: 15px;
            border-radius: 5px;
        }
        .data-section {
            margin: 20px 0;
        }
        .data-section h3 {
            color: #333;
            border-bottom: 1px solid #ccc;
            padding-bottom: 5px;
        }
        table { 
            width: 100%; 
            border-collapse: collapse; 
            margin: 10px 0;
        }
        th, td { 
            border: 1px solid #ddd; 
            padding: 8px; 
            text-align: left; 
        }
        th { 
            background-color: #f2f2f2; 
            font-weight: bold;
        }
        .footer {
            margin-top: 30px;
            text-align: center;
            font-size: 10px;
            color: #666;
            border-top: 1px solid #ccc;
            padding-top: 10px;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>{{ $title ?? 'Rapport Statistiques ORMVA' }}</h1>
        <p>Généré le {{ date('d/m/Y à H:i') }}</p>
    </div>

    @if(isset($summary) && $summary)
    <div class="summary">
        <h2>Résumé</h2>
        @foreach($summary as $key => $value)
            <p><strong>{{ ucfirst(str_replace('_', ' ', $key)) }}:</strong> 
               {{ is_numeric($value) ? number_format($value) : $value }}</p>
        @endforeach
    </div>
    @endif

    @if(isset($parProvince) && count($parProvince) > 0)
    <div class="data-section">
        <h3>Répartition par Province</h3>
        <table>
            <thead>
                <tr>
                    <th>Province</th>
                    <th>Nombre</th>
                </tr>
            </thead>
            <tbody>
                @foreach($parProvince as $item)
                <tr>
                    <td>{{ $item['name'] ?? 'N/A' }}</td>
                    <td>{{ number_format($item['value'] ?? 0) }}</td>
                </tr>
                @endforeach
            </tbody>
        </table>
    </div>
    @endif

    @if(isset($parEspece) && count($parEspece) > 0)
    <div class="data-section">
        <h3>Répartition par Espèce</h3>
        <table>
            <thead>
                <tr>
                    <th>Espèce</th>
                    <th>Nombre</th>
                </tr>
            </thead>
            <tbody>
                @foreach($parEspece as $item)
                <tr>
                    <td>{{ $item['name'] ?? 'N/A' }}</td>
                    <td>{{ number_format($item['value'] ?? 0) }}</td>
                </tr>
                @endforeach
            </tbody>
        </table>
    </div>
    @endif

    @if(isset($parType) && count($parType) > 0)
    <div class="data-section">
        <h3>Répartition par Type</h3>
        <table>
            <thead>
                <tr>
                    <th>Type</th>
                    <th>Montant</th>
                    <th>Nombre</th>
                </tr>
            </thead>
            <tbody>
                @foreach($parType as $item)
                <tr>
                    <td>{{ $item['name'] ?? 'N/A' }}</td>
                    <td>{{ number_format($item['value'] ?? 0, 2) }} MAD</td>
                    <td>{{ number_format($item['count'] ?? 0) }}</td>
                </tr>
                @endforeach
            </tbody>
        </table>
    </div>
    @endif

    <div class="footer">
        <p>Rapport généré par le système ORMVA - {{ date('Y') }}</p>
    </div>
</body>
</html>
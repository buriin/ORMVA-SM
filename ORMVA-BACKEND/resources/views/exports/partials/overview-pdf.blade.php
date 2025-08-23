<!-- Évolution mensuelle -->
@if(isset($data['evolution']) && count($data['evolution']) > 0)
<div class="section">
    <div class="section-title">Évolution mensuelle des enregistrements d'éleveurs</div>
    <table class="table">
        <thead>
            <tr>
                <th>Période</th>
                <th>Nombre d'éleveurs enregistrés</th>
                <th>Évolution</th>
            </tr>
        </thead>
        <tbody>
            @php
                $previousValue = 0;
            @endphp
            @foreach($data['evolution'] as $index => $periode)
            <tr>
                <td>{{ $periode['name'] }}</td>
                <td class="text-right">{{ number_format($periode['value']) }}</td>
                <td class="text-right">
                    @if($index > 0)
                        @php
                            $evolution = $previousValue > 0 ? (($periode['value'] - $previousValue) / $previousValue) * 100 : 0;
                        @endphp
                        @if($evolution > 0)
                            <span style="color: green;">+{{ round($evolution, 1) }}%</span>
                        @elseif($evolution < 0)
                            <span style="color: red;">{{ round($evolution, 1) }}%</span>
                        @else
                            <span style="color: gray;">0%</span>
                        @endif
                    @else
                        -
                    @endif
                </td>
            </tr>
            @php
                $previousValue = $periode['value'];
            @endphp
            @endforeach
        </tbody>
    </table>
</div>
@endif

<!-- Indicateurs clés -->
<div class="section">
    <div class="section-title">Indicateurs clés du système</div>
    <div class="stats-grid">
        <div class="stats-row">
            <div class="stats-cell">
                <h4 style="color: #4F81BD; margin-bottom: 10px;">Élevage</h4>
                <div class="summary-grid">
                    <div class="summary-item">
                        <div class="summary-label">Éleveurs enregistrés</div>
                        <div class="summary-value">{{ number_format($data['summary']['eleveurs']) }}</div>
                    </div>
                    <div class="summary-item">
                        <div class="summary-label">Animaux recensés</div>
                        <div class="summary-value">{{ number_format($data['summary']['animaux']) }}</div>
                    </div>
                </div>
            </div>
            <div class="stats-cell">
                <h4 style="color: #4F81BD; margin-bottom: 10px;">Coopératives & Aides</h4>
                <div class="summary-grid">
                    <div class="summary-item">
                        <div class="summary-label">Coopératives actives</div>
                        <div class="summary-value">{{ number_format($data['summary']['cooperatives']) }}</div>
                    </div>
                    <div class="summary-item">
                        <div class="summary-label">Subventions distribuées</div>
                        <div class="summary-value">{{ number_format($data['summary']['subventions']) }} MAD</div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>

<!-- Graphique placeholder -->
<div class="section">
    <div class="section-title">Graphique d'évolution</div>
    <div class="chart-placeholder">
        <p>Graphique d'évolution des enregistrements sur 12 mois</p>
        <p style="font-size: 10px;">
            (Les graphiques interactifs sont disponibles dans l'interface web)
        </p>
    </div>
</div>
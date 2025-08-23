<!-- Statistiques par Province -->
@if(isset($data['parProvince']) && count($data['parProvince']) > 0)
<div class="section">
    <div class="section-title">Répartition par Province</div>
    <table class="table">
        <thead>
            <tr>
                <th>Province</th>
                <th>Nombre de coopératives</th>
                <th>Pourcentage</th>
            </tr>
        </thead>
        <tbody>
            @php
                $total = collect($data['parProvince'])->sum('count');
            @endphp
            @foreach($data['parProvince'] as $province)
            <tr>
                <td>{{ $province['province'] ?? 'Non défini' }}</td>
                <td class="text-right">{{ number_format($province['count']) }}</td>
                <td class="text-right">
                    {{ $total > 0 ? round(($province['count'] / $total) * 100, 1) : 0 }}%
                </td>
            </tr>
            @endforeach
            <tr style="background-color: #e3f2fd; font-weight: bold;">
                <td>TOTAL</td>
                <td class="text-right">{{ number_format($total) }}</td>
                <td class="text-right">100%</td>
            </tr>
        </tbody>
    </table>
</div>
@endif

<!-- Liste détaillée des coopératives -->
@if(isset($data['details']) && count($data['details']) > 0)
<div class="section page-break">
    <div class="section-title">Liste détaillée des coopératives</div>
    <table class="table">
        <thead>
            <tr>
                <th>Nom</th>
                <th>Type</th>
                <th>Secteur d'activité</th>
                <th>Province</th>
                <th>Date de création</th>
                <th>Nb membres</th>
            </tr>
        </thead>
        <tbody>
            @foreach(array_slice($data['details'], 0, 50) as $cooperative)
            <tr>
                <td>{{ $cooperative['nom'] ?? '' }}</td>
                <td>{{ $cooperative['type'] ?? '' }}</td>
                <td>{{ $cooperative['secteur_activite'] ?? '' }}</td>
                <td>{{ $cooperative['province'] ?? '' }}</td>
                <td>{{ \Carbon\Carbon::parse($cooperative['date_creation'])->format('d/m/Y') }}</td>
                <td class="text-right">{{ number_format($cooperative['nombre_membres'] ?? 0) }}</td>
            </tr>
            @endforeach
            @if(count($data['details']) > 50)
            <tr>
                <td colspan="6" class="text-center" style="background-color: #fff3cd; font-style: italic;">
                    ... et {{ count($data['details']) - 50 }} autres coopératives (voir export Excel pour la liste complète)
                </td>
            </tr>
            @endif
        </tbody>
    </table>
</div>
@endif